import { useMutation, useQueryClient } from "@tanstack/react-query"
import { unblockUser } from "../api/blockApi"
import { restoreQuerySnapshots } from "@/utils/queryCache";
import { patchBlock } from "../utils/patchBlock";

export const useUnblockUser = () => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: unblockUser,
        onMutate: async (username: string) => patchBlock({
            queryClient,
            username,
            isBlocked: false,
            updateBlockedUsers: (oldData) => oldData.filter((blockedUser) => blockedUser.username !== username)
        }),
        onError: (_err, _username, context) => {
            restoreQuerySnapshots(queryClient, context?.previousBlockedUsers);
            restoreQuerySnapshots(queryClient, context?.previousUserProfile);
        }
    });
};