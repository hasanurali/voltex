import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "@/features/profile/api/profileKeys";
import { userKeys } from "@/features/user/api/userKeys";
import { followKeys } from "../api/followKeys";
import { patchFollow, rollbackFollow } from "../utils/patchFollow";

interface UseFollowMutationOptions {
    currentUsername: string;
    isFollowing: boolean;
    mutationFn: (username: string) => Promise<unknown>;
};

export const useFollowMutation = ({ currentUsername, isFollowing, mutationFn }: UseFollowMutationOptions) => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn,
        onMutate: (username) => {
            return patchFollow(queryClient, currentUsername, username, isFollowing);
        },
        onError: (_error, _username, context) => {
            rollbackFollow(queryClient, context);
        },
        onSuccess: (_data, username) => {
            queryClient.invalidateQueries({ queryKey: profileKeys.detail(username) });
            queryClient.invalidateQueries({ queryKey: profileKeys.detail(currentUsername) });
            queryClient.invalidateQueries({ queryKey: userKeys.all });
            queryClient.invalidateQueries({ queryKey: followKeys.all });
        }
    });
};