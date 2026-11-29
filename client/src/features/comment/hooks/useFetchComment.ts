import { fetchComment } from "../api/commentApi";
import { commentKeys } from "../api/commentKeys";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchComment = (postId: string, limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: commentKeys.comments(postId, limit),
        queryFn: (page) => fetchComment({ postId, page, limit }),
        select: (pages) => pages.flatMap((page) => page.comments),
        enabled: !!postId
    });
};