import { createReaction } from "../api/reactionApi"
import type { CreateReactionPayload } from "../types";
import { useReactionMutation } from "./useReactionMutation";

export const useCreateReaction = ({ targetType, targetId }: CreateReactionPayload) => {
    return useReactionMutation({
        targetId,
        targetType,
        mutationFn: () => createReaction({ targetType, targetId }),
        hasReacted: true
    });
};