import { useMutation, useQueryClient } from "@tanstack/react-query"
import { blockUser } from "../api/blockApi"
import type { Author } from "@/features/post";
import { restoreQuerySnapshots } from "@/utils/queryCache";
import { patchBlock } from "../utils/patchBlock";

export const useBlockUser = (viewedUserInfo: Author | undefined) => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: blockUser,
        onMutate: async (username: string) => {

            if (!viewedUserInfo) {
                return;
            };

            return patchBlock({
                queryClient,
                username,
                isBlocked: true,
                updateBlockedUsers: (oldData) => [...oldData, viewedUserInfo]
            });
        },
        onError: (_err, _username, context) => {
            if (viewedUserInfo) {
                restoreQuerySnapshots(queryClient, context?.previousBlockedUsers);
                restoreQuerySnapshots(queryClient, context?.previousUserProfile);
            };
        }
    });
};