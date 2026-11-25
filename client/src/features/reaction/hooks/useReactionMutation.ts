import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postKeys } from "@/features/post";
import { commentKeys } from "@/features/comment/api/commentKeys";
import { restoreQuerySnapshots } from "@/utils/queryCache";
import { patchReaction } from "../utils/patchReaction";
import type { CreateReactionPayload } from "../types";

interface UseReactionMutationOptions {
    targetType: CreateReactionPayload['targetType'];
    targetId: CreateReactionPayload['targetId'];
    mutationFn: () => Promise<unknown>;
    hasReacted: boolean;
};

export const useReactionMutation = ({ targetType, targetId, mutationFn, hasReacted }: UseReactionMutationOptions) => {

    const queryClient = useQueryClient();

    const cacheKey = targetType === 'post' ?
        postKeys.all
        :
        commentKeys.all;

    return useMutation({
        mutationFn,
        onMutate: async () => {

            await queryClient.cancelQueries({ queryKey: cacheKey });

            const previousData = queryClient.getQueriesData({ queryKey: cacheKey });

            patchReaction(queryClient, targetType, targetId, hasReacted);

            return {
                previousData
            };
        },
        onError: (_err, _vars, context) => {
            restoreQuerySnapshots(queryClient, context?.previousData);
        }
    });
};