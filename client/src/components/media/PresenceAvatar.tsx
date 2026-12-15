import ImageWithSkeleton from "./ImageWithSkeleton";

interface PresenceAvatarProps {
    isOnline?: boolean;
    displayName: string;
    avatar?: string;
    onNavigate: (e: React.MouseEvent) => void;
};

const PresenceAvatar = ({ isOnline, displayName, avatar, onNavigate }: PresenceAvatarProps) => {
    return (
        <button
            type="button"
            onClick={onNavigate}
            aria-label={`View ${displayName}'s profile`}
            className="cursor-pointer relative rounded-full focus-ring"
        >
            <ImageWithSkeleton
                src={avatar}
                alt={displayName}
                className="h-full w-full rounded-full object-cover"
                containerClassName="h-12 w-12 shrink-0 rounded-full bg-secondary-100"
            />
            <div
                aria-hidden="true"
                className={`absolute w-3 h-3 ${isOnline ? "bg-green-400" : "bg-gray-400"} rounded-full -right-0.5 top-8 border-2 border-white`}
            />
        </button>
    );
};

export default PresenceAvatar;