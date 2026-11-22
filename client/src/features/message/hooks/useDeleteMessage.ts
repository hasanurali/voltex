import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMessage } from "../api/messageApi";
import { messageKeys } from "../api/messageKeys";
import type { FetchMessagesResponse } from "../types";
import { removeInfiniteQueryItem } from "@/utils";

interface MessagePages {
    pages: FetchMessagesResponse['data'][];
    pageParams: unknown[];
};

export const useDeleteMessage = (conversationId: string, isTemporary: boolean) => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteMessage,
        onMutate: async (messageId: string) => {

            if (isTemporary) {
                return;
            };

            await queryClient.cancelQueries({ queryKey: messageKeys.conversationMessages(conversationId) });

            const previousConversationMessages = queryClient.getQueriesData({ queryKey: messageKeys.conversationMessages(conversationId) });

            queryClient.setQueryData<MessagePages>(
                messageKeys.conversationMessages(conversationId),
                (oldData) => removeInfiniteQueryItem(oldData, "messages", messageId)
            );

            return {
                previousConversationMessages
            };
        },
        onError: (_err, _messageId, context) => {
            if (!isTemporary) {
                context?.previousConversationMessages?.forEach(([key, data]) => queryClient.setQueryData(key, data));
            };
        }
    });
};