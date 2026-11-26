import { useEffect, useRef } from 'react';
import type { Message, TemporaryMessage } from '@/features/message/types';

interface UseConversationMessageScrollOptions {
    messages: Message[];
    temporaryMessages: Map<string, TemporaryMessage>;
    cursorLength?: number;
};

export const useConversationMessageScroll = ({ messages, temporaryMessages, cursorLength }: UseConversationMessageScrollOptions) => {

    const containerRef = useRef<HTMLDivElement>(null);
    const messageListLastItemRef = useRef<HTMLDivElement>(null);
    const firstMessageRef = useRef<HTMLDivElement>(null);
    const previousCursorLength = useRef(0);
    const previousMessagesLength = useRef(0);
    const isCompleteInitialRender = useRef(false);

    const messagesLength = messages.length + temporaryMessages.size;

    useEffect(() => {

        if (messagesLength === previousMessagesLength.current - 1) {
            return;
        };

        const container = containerRef.current;
        const firstMessage = firstMessageRef.current;
        const lastItem = messageListLastItemRef.current;
        const currentCursorLength = cursorLength ?? 0;

        if (previousCursorLength.current > 0 && currentCursorLength !== previousCursorLength.current && container && firstMessage && isCompleteInitialRender.current) {

            previousCursorLength.current = currentCursorLength;

            const containerRect = container.getBoundingClientRect();
            const firstMessageRect = firstMessage.getBoundingClientRect();
            const targetScrollTop = (firstMessageRect.top - containerRect.top) + container.scrollTop;

            container.scrollTo({
                top: targetScrollTop,
                behavior: 'auto'
            });

            return;
        };

        if (lastItem && isCompleteInitialRender.current) {
            lastItem.scrollIntoView({
                behavior: 'smooth'
            });

            return;
        };

        if (container && messages.length > 0) {
            isCompleteInitialRender.current = true;
            previousCursorLength.current = currentCursorLength;

            container.scrollTo({
                top: container.scrollHeight,
                behavior: 'auto'
            });
        };
    }, [messages, temporaryMessages, cursorLength, messagesLength]);

    const setPreviousMessagesLength = () => {
        previousMessagesLength.current = messagesLength;
    };

    return {
        containerRef,
        firstMessageRef,
        messageListLastItemRef,
        setPreviousMessagesLength
    };
};