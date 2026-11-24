import { Ban, Link, UsersRound } from "lucide-react";

interface ProfileOptionsMenuItemsProps {
    variant: "dropdown" | "drawer";
    isOwnProfile: boolean;
    isBlockedUser: boolean;
    username?: string;
    onCopyLink: () => void;
    onBlockToggle: () => void;
    onOpenBlockedUsers: () => void;
    onClose: () => void;
};

const STYLES = {
    dropdown: {
        base: "flex items-center gap-3 px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none cursor-pointer",
        neutral: "text-secondary-900 hover:bg-secondary-50 focus-visible:bg-secondary-50",
        danger: "text-red-600 hover:bg-red-50 hover:text-red-800 focus-visible:bg-red-50",
    },
    drawer: {
        base: "flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors focus-visible:outline-none",
        neutral: "text-secondary-900 hover:bg-secondary-50 focus-visible:bg-secondary-50",
        danger: "text-red-600 hover:bg-red-50 focus-visible:bg-red-50",
    }
} as const;

const ProfileOptionsMenuItems = ({ variant, isOwnProfile, isBlockedUser, username, onCopyLink, onBlockToggle, onOpenBlockedUsers, onClose }: ProfileOptionsMenuItemsProps) => {

    const style = STYLES[variant];

    return (
        <>
            <button
                onClick={() => {
                    onCopyLink();
                    onClose();
                }}
                type="button"
                className={`${style.base} ${style.neutral}`}
            >
                <Link size={16} aria-hidden="true" />
                <span>Copy profile link</span>
            </button>
            {
                !isOwnProfile && (
                    <button
                        onClick={() => {
                            onClose();
                            onBlockToggle();
                        }}
                        type="button"
                        className={`${style.base} ${style.danger}`}
                    >
                        <Ban size={16} aria-hidden="true" className={variant === "dropdown" ? "pb-0.5" : ""} />
                        <span>{`${isBlockedUser ? "Unblock" : "Block"} @${username}`}</span>
                    </button>
                )
            }
            {
                isOwnProfile && (
                    <button
                        onClick={() => {
                            onClose();
                            onOpenBlockedUsers();
                        }}
                        type="button"
                        className={`${style.base} ${style.neutral}`}
                    >
                        <UsersRound size={16} aria-hidden="true" />
                        <span>Blocked users</span>
                    </button>
                )
            }
        </>
    );
};

export default ProfileOptionsMenuItems;