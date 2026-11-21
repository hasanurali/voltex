import { fetchCommentReplies } from "../api/commentApi";
import { commentKeys } from "../api/commentKeys";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchCommentReplies = (commentId: string, limit: number = 10, enabled: boolean = true) => {
    return useInfinitePaginatedQuery({
        queryKey: commentKeys.commentReplies(commentId, limit),
        queryFn: (page) => fetchCommentReplies({ commentId, page, limit }),
        select: (pages) => pages.flatMap((page) => page.commentReplies),
        enabled: !!commentId && enabled
    });
};