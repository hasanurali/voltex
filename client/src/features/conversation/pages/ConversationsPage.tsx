import TopBar from "@/app/TopBar";
import ConversationCard from "../components/ConversationCard";
import { useFetchConversations } from "../hooks/useFetchConversations";
import { SentinelLoadingItem } from "@/components";
import { useSubscribeToUsers } from "@/features/socket";
import { useInfiniteScrollObserver } from "@/hooks";

const ConversationsPage = () => {

    const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isPending: isFetchConversationsPending, isError: isFetchConversationsError } = useFetchConversations();
    const conversations = data ?? [];

    const observerTarget = useInfiniteScrollObserver({ hasNextPage, isFetchingNextPage, fetchNextPage });

    const outherUserIds = conversations.map((conversation) => conversation.participant._id);
    useSubscribeToUsers(outherUserIds);

    return (
        <>
            <TopBar>
                Conversation
            </TopBar>

            <section>
                {
                    !isFetchConversationsPending && !isFetchConversationsError && conversations.length === 0 && (
                        <p className="pt-50 text-center text-sm text-secondary-500">
                            No conversations yet.
                        </p>
                    )
                }

                {
                    conversations.map((conversation) => (
                        <ConversationCard key={conversation._id} conversation={conversation} />
                    ))
                }

                {
                    !isFetchConversationsPending && <SentinelLoadingItem
                        ref={observerTarget}
                        hasNextPage={hasNextPage}
                        hasItems={conversations.length > 0}
                        isFetchingNextPage={isFetchingNextPage}
                    />
                }
            </section>
        </>
    )
}

export default ConversationsPage;