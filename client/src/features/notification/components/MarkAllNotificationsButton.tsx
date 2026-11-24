import { CheckCheck } from "lucide-react";
import { Button } from "@/components";
import { useMarkAllNotificationsAsRead } from "../hooks/useMarkAllNotificationsAsRead";

interface MarkAllNotificationsButtonProps {
    unreadCount: number;
    variant: "inline" | "floating";
};

const MarkAllNotificationsButton = ({ unreadCount, variant }: MarkAllNotificationsButtonProps) => {

    const { mutate: markAllNotificationsAsReadMutate } = useMarkAllNotificationsAsRead();

    if (unreadCount <= 0) {
        return null;
    };

    if (variant === "floating") {
        return (
            <Button
                onClick={() => markAllNotificationsAsReadMutate()}
                size="sm"
                variant="primary"
                type="button"
                className="fixed bottom-20 right-4 z-10 md:hidden shrink-0 rounded-full! px-3 py-2 text-sm font-semibold text-primary-950 hover:bg-primary-100"
            >
                <CheckCheck size={16} aria-hidden="true" />
                Mark all as read
            </Button>
        );
    };

    return (
        <Button
            onClick={() => markAllNotificationsAsReadMutate()}
            variant="ghost"
            type="button"
            className="text-xs text-secondary-600 flex items-center gap-2 p-3 rounded-full! cursor-pointer hover:bg-secondary-100"
        >
            <CheckCheck size={14} aria-hidden="true" />
            Mark all as read
        </Button>
    );
};

export default MarkAllNotificationsButton;