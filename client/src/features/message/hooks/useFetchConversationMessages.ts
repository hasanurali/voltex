import { fetchConversationMessages } from "../api/messageApi";
import { messageKeys } from "../api/messageKeys";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchConversationMessages = (conversationId: string, limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: messageKeys.conversationMessages(conversationId, limit),
        queryFn: (page) => fetchConversationMessages({ conversationId, page, limit }),
        select: (pages, pageParams) => ({
            data: pages.slice().reverse().flatMap((page) => page.messages),
            cursorLength: pageParams.length
        }),
        enabled: !!conversationId
    });
};