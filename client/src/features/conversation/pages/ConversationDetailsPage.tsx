import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import TopBar from "@/app/TopBar";
import { useAuthStore, usePresenceStore } from "@/store";
import { PresenceAvatar } from "@/components/media";
import { useFetchConversationDetails } from "../hooks/useFetchConversationDetails";
import { SentinelLoadingItem, Spinner } from "@/components";
import { CreateMessageInput, MessageCard, TemporaryMessageCard, useFetchConversationMessages } from "@/features/message";
import type { Message, TemporaryMessage } from "@/features/message/types";
import { messageKeys } from "@/features/message/api/messageKeys";
import { useQueryClient } from "@tanstack/react-query";
import { useMarkAllConversationMessagesAsRead } from "../hooks/useMarkAllConversationMessagesAsRead";
import { toast } from "sonner";
import UserInfoSkeleton from "../components/UserInfoSkeleton";
import { useConversationRoom, useMessagesRead, useSubscribeToUsers, useTypingIndicator } from "@/features/socket";
import { useInfiniteScrollObserver, useNavigateToProfile } from "@/hooks";
import { useConversationMessageScroll } from "../hooks/useConversationMessageScroll";

interface UserInfo {
    displayName: string;
    username: string;
    avatar: string;
};

const ConversationDetailsPage = () => {

    const { id } = useParams<{ id: string }>();

    const [temporaryMessages, setTemporaryMessages] = useState(new Map<string, TemporaryMessage>());
    const [isListFocused, setIsListFocused] = useState(false);

    const auth = useAuthStore((state) => state.auth);

    const queryClient = useQueryClient();

    const location = useLocation();

    const navigate = useNavigate();
    const navigateToProfile = useNavigateToProfile();

    const { data: conversationDetails, isPending: isFetchConversationPending, isError } = useFetchConversationDetails(id ?? '');
    const conversationId = conversationDetails?._id;

    useConversationRoom(conversationDetails?._id);

    const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isPending: isFetchMessagePending, isError: isFetchMessageError } = useFetchConversationMessages(conversationDetails?._id ?? '');
    const messages = useMemo(() => data?.data ?? [], [data?.data]);

    const observerTarget = useInfiniteScrollObserver({ hasNextPage, isFetchingNextPage, fetchNextPage });

    const { mutate: markAllConversationMessagesAsReadMutate } = useMarkAllConversationMessagesAsRead();

    const { containerRef, firstMessageRef, messageListLastItemRef, setPreviousMessagesLength } = useConversationMessageScroll({ messages, temporaryMessages, cursorLength: data?.cursorLength });

    useEffect(() => {
        return () => {
            queryClient.invalidateQueries({ queryKey: messageKeys.conversationMessages(conversationId ?? '') })
        };
    }, [conversationId, queryClient]);

    useEffect(() => {
        if (conversationId) {
            markAllConversationMessagesAsReadMutate(conversationId);
        };
    }, [conversationId, markAllConversationMessagesAsReadMutate]);

    const messagedUser = conversationDetails?.participants.filter(participant => participant._id !== auth?.user._id)[0];
    const userInfo: UserInfo | null = location.state;
    const otherUser = messagedUser ?? userInfo;

    const handleNavigateToProfile = (e: React.MouseEvent) => {
        e.stopPropagation();

        const username = otherUser?.username;
        if (username) {
            navigateToProfile(username);
        };
    };

    const otherUserId = messagedUser?._id;
    useSubscribeToUsers(otherUserId ? [otherUserId] : []);

    const isOnline = usePresenceStore((state) => otherUserId ? state.userStatuses[otherUserId] : undefined);
    const isTyping = useTypingIndicator(otherUserId);

    useMessagesRead(conversationId, async () => {

        if (!conversationId) {
            return;
        };

        try {
            await queryClient.invalidateQueries({ queryKey: messageKeys.conversationMessages(conversationId) }, {
                throwOnError: true
            });
        } catch {
            return;
        };

        setTemporaryMessages((tm) => {

            const newMap = new Map(tm);

            for (const [key, message] of newMap) {
                if (!message.isTemporary) {
                    newMap.delete(key);
                };
            };

            return newMap;
        });
    });

    const latestId = [...(messages ?? []), ...[...temporaryMessages.values()].filter((message) => !message.isTemporary)].at(-1)?._id;

    const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {

        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') {
            return;
        };

        const target = e.target as HTMLElement;
        if (!target.matches('[data-message-card]')) {
            return;
        };

        const cards = Array.from(containerRef.current?.querySelectorAll<HTMLElement>('[data-message-card]') ?? []);
        const next = cards[cards.indexOf(target) + (e.key === 'ArrowUp' ? -1 : 1)];
        if (!next) {
            return;
        };

        e.preventDefault();
        next.focus();
    };

    if (isError && !userInfo) {
        toast.error('Conversation not found or unavailable')
        navigate('/conversations');
        return;
    };

    return (
        <>
            <TopBar>
                <span className="flex gap-3">
                    <PresenceAvatar
                        isOnline={isOnline}
                        displayName={otherUser?.displayName ?? ''}
                        avatar={otherUser?.avatar}
                        onNavigate={handleNavigateToProfile}
                    />
                    {
                        (isFetchConversationPending && !userInfo) ?
                            <UserInfoSkeleton />
                            :
                            <span className="flex flex-col">
                                <button onClick={handleNavigateToProfile} className="text-[18px] font-medium cursor-pointer">{otherUser?.displayName}</button>
                                <span className="text-sm text-secondary-500">{isTyping ? 'typing...' : isOnline ? 'online' : 'offline'}</span>
                            </span>
                    }
                </span>
            </TopBar>

            <section className="flex flex-col justify-between gap-1 min-h-0 h-[calc(100vh-109.6px)] md:h-[calc(100vh-64.8px)] px-2 md:px-5 pb-2 md:pb-5 overflow-hidden">
                {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- arrow keys bubble up from the focusable message cards */}
                <div
                    ref={containerRef}
                    role="log"
                    aria-label="Messages. Use the up and down arrow keys to move between messages"
                    aria-live="off"
                    onFocus={() => setIsListFocused(true)}
                    onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                            setIsListFocused(false);
                        };
                    }}
                    onKeyDown={handleListKeyDown}
                    className="flex flex-col gap-3 h-full overflow-y-scroll pt-2"
                >
                    {
                        (isFetchMessagePending && conversationDetails) && <Spinner size="md" className="m-auto" />
                    }
                    {
                        !isFetchMessagePending && !isFetchMessageError && messages.length === 0 && (
                            <p className="pt-50 text-center text-sm text-secondary-500">
                                No messages yet.
                            </p>
                        )
                    }
                    {
                        !isFetchMessagePending && (
                            <SentinelLoadingItem
                                ref={observerTarget}
                                hasNextPage={hasNextPage}
                                hasItems={messages.length > 0}
                                isFetchingNextPage={isFetchingNextPage}
                            />
                        )
                    }
                    {
                        messages?.map((message, i) => <MessageCard
                            key={message._id}
                            message={message}
                            isLatest={message._id === latestId}
                            isListFocused={isListFocused}
                            isOwnMessage={message.sender._id !== messagedUser?._id}
                            setPreviousMessagesLength={setPreviousMessagesLength}
                            ref={i === 9 ? firstMessageRef : undefined}
                        />
                        )
                    }
                    {
                        [...temporaryMessages.values()].map(message => {

                            if (message.isTemporary) {
                                return <TemporaryMessageCard
                                    key={message._id}
                                    temporaryMessage={message}
                                    isOwnMessage={true}
                                />
                            };

                            return <MessageCard
                                key={message._id}
                                message={message as Message}
                                isLatest={message._id === latestId}
                                isListFocused={isListFocused}
                                isOwnMessage={true}
                                setPreviousMessagesLength={setPreviousMessagesLength}
                                deleteMessage={(messageId: string) => setTemporaryMessages(tm => {

                                    const newMap = new Map(tm);

                                    for (const [key, message] of newMap.entries()) {
                                        if (message._id === messageId) {
                                            newMap.delete(key);
                                            break;
                                        };
                                    }

                                    return newMap;
                                })}
                            />
                        })
                    }
                    <div ref={messageListLastItemRef} />
                </div>

                <CreateMessageInput
                    createId={(conversationDetails?._id || id) as string}
                    createIdType={conversationDetails?._id ? "conversation" : "participant"}
                    setMessage={(key: string, val: TemporaryMessage) => setTemporaryMessages(tm => {

                        const newMap = new Map(tm);
                        newMap.set(key, val);

                        return newMap;
                    })}
                    setProgress={(key: string, cb: (progress: number[]) => number[]) => setTemporaryMessages(tm => {

                        const target = tm.get(key);
                        if (!target) {
                            return tm;
                        };

                        const newMap = new Map(tm);
                        const updatedMessage = { ...target };

                        updatedMessage.progress = cb([...updatedMessage.progress as number[]]);
                        newMap.set(key, updatedMessage);

                        return newMap;
                    })}
                />
            </section>
        </>
    )
}

export default ConversationDetailsPage;