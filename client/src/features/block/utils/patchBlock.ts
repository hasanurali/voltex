import type { QueryClient } from "@tanstack/react-query";
import { blockKeys } from "../api/blockKeys";
import type { Author } from "@/features/post";
import { profileKeys } from "@/features/profile";
import type { ProfileResponse } from "@/features/profile/types";

interface PatchBlockOptions {
    queryClient: QueryClient;
    username: string;
    isBlocked: boolean;
    updateBlockedUsers: (oldData: Author[]) => Author[];
};

export const patchBlock = async ({ queryClient, username, isBlocked, updateBlockedUsers }: PatchBlockOptions) => {

    const blockedUsersKey = blockKeys.fetchBlockedUsers();
    const profileKey = profileKeys.detail(username);

    await queryClient.cancelQueries({ queryKey: blockedUsersKey });
    await queryClient.cancelQueries({ queryKey: profileKey });

    const previousBlockedUsers = queryClient.getQueriesData({ queryKey: blockedUsersKey });
    const previousUserProfile = queryClient.getQueriesData({ queryKey: profileKey });

    queryClient.setQueryData<Author[]>(
        blockedUsersKey,
        (oldData) => oldData && updateBlockedUsers(oldData)
    );

    queryClient.setQueryData<ProfileResponse['data']>(
        profileKey,
        (oldData) => oldData && { ...oldData, isBlocked }
    );

    return { previousBlockedUsers, previousUserProfile };
};