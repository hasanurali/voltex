import { useFollowMutation } from "./useFollowMutation";
import { followUser } from "../api/followApi";

export const useFollowUser = (currentUsername: string) => {
    return useFollowMutation({
        currentUsername,
        isFollowing: true,
        mutationFn: followUser
    });
};