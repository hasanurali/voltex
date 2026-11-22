import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePost } from "../api/postApi";
import { postKeys } from "../api/postKeys";
import type { FetchHomeFeedResponse, FetchUserPostResponse } from "../types";
import { removeInfiniteQueryItem } from "@/utils";

interface InfiniteFeedData {
    pages: FetchHomeFeedResponse['data'][];
    pageParams: unknown[];
};

interface UserPostData {
    pages: FetchUserPostResponse['data'][];
    pageParams: unknown[];
};

export const useDeletePost = (username: string) => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deletePost,
        onMutate: async (postId) => {

            await queryClient.cancelQueries({ queryKey: postKeys.homeFeed() });

            const previousFeed = queryClient.getQueryData(postKeys.homeFeed());
            const previousUserPosts = queryClient.getQueryData(postKeys.userPost(username));

            queryClient.setQueryData<InfiniteFeedData>(
                postKeys.homeFeed(),
                (oldData) => removeInfiniteQueryItem(oldData, "posts", postId)
            );

            queryClient.setQueryData<UserPostData>(
                postKeys.userPost(username),
                (oldData) => removeInfiniteQueryItem(oldData, "posts", postId)
            );

            return {
                previousFeed,
                previousUserPosts
            };
        },
        onError: (_err, _postId, context) => {

            if (context?.previousFeed) {
                queryClient.setQueryData(postKeys.homeFeed(), context.previousFeed);
            };

            if (context?.previousUserPosts) {
                queryClient.setQueryData(postKeys.userPost(username), context.previousUserPosts);
            };
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: postKeys.homeFeed() });
            queryClient.invalidateQueries({ queryKey: postKeys.userPost(username) });
        },
    });
};