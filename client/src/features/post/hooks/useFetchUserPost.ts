import { fetchUserPost } from "../api/postApi";
import { postKeys } from "../api/postKeys";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchUserPost = (username: string, limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: postKeys.userPost(username, limit),
        queryFn: (page) => fetchUserPost({ username, page, limit }),
        select: (pages) => pages.flatMap((page) => page.posts),
        enabled: !!username
    });
};