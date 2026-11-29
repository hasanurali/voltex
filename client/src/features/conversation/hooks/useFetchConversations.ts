import { conversationKeys } from "../api/conversationKeys";
import { fetchConversations } from "../api/conversationApi";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchConversations = (limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: conversationKeys.conversations(limit),
        queryFn: (page) => fetchConversations({ page, limit }),
        select: (pages) => pages.flatMap((page) => page.conversations)
    });
};