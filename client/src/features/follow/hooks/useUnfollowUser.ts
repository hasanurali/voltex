import { useFollowMutation } from "./useFollowMutation";
import { unfollowUser } from "../api/followApi";

export const useUnfollowUser = (currentUsername: string) => {
    return useFollowMutation({
        currentUsername,
        isFollowing: false,
        mutationFn: unfollowUser
    });
};