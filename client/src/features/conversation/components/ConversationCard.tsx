import { Link } from "react-router-dom";
import { PresenceAvatar } from "@/components/media";
import { timeConverter } from "@/utils";
import type { Conversation } from "../types";
import { usePresenceStore } from "@/store";
import { useNavigateToProfile } from "@/hooks";

interface ConversationCardProps {
  conversation: Conversation;
};

const ConversationCard = ({ conversation }: ConversationCardProps) => {

  const navigateToProfile = useNavigateToProfile();

  const { _id, participant, lastMessage, unreadMessages } = conversation;

  const handleNavigateToProfile = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    navigateToProfile(participant.username);
  };

  const isOnline = usePresenceStore((state) => state.userStatuses[participant._id]);

  return (
    <article className="border-b border-secondary-200 transition-colors hover:bg-secondary-50 focus-within:bg-secondary-50">
      <Link to={`/conversations/${_id}`} className="flex w-full items-center gap-3 px-4 py-3 focus:outline-none">
        <PresenceAvatar
          isOnline={isOnline}
          displayName={participant.displayName}
          avatar={participant.avatar}
          onNavigate={handleNavigateToProfile}
        />

        {/* Main info container */}
        <div className="min-w-0 flex-1">

          {/* name and time */}
          <div className="flex items-center justify-between gap-3">
            <h2 className="truncate text-sm font-semibold text-secondary-950">
              {participant.displayName}
            </h2>
            <time dateTime={lastMessage.createdAt} className="shrink-0 text-xs text-secondary-500">
              {timeConverter(lastMessage.createdAt)}
            </time>
          </div>

          {/* last message content and unread message count */}
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="truncate text-sm text-secondary-600">{lastMessage.content}</p>
            {unreadMessages > 0 && (
              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary-800 px-1.5 text-xs font-semibold text-white">
                {unreadMessages <= 99 ? unreadMessages : '99+'}
                <span className="sr-only"> unread messages</span>
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
};

export default ConversationCard;
