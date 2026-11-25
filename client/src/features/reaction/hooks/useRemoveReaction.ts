import { removeReaction } from "../api/reactionApi"
import type { RemoveReactionPayload } from "../types";
import { useReactionMutation } from "./useReactionMutation";

export const useRemoveReaction = ({ targetType, targetId }: RemoveReactionPayload) => {
    return useReactionMutation({
        targetId,
        targetType,
        mutationFn: () => removeReaction({ targetType, targetId }),
        hasReacted: false
    });
};