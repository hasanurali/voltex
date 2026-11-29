import type { Author } from '@/features/post';
import { useNavigateToProfile } from '@/hooks';
import SidebarUserIdentity from './SidebarUserIdentity';

interface BlockedUserCardProps {
    user: Author;
    onClose?: () => void;
    onUnblock: (username: string) => void;
};

const BlockedUserCard = ({ user, onClose, onUnblock }: BlockedUserCardProps) => {

    const navigateToProfile = useNavigateToProfile();

    return (
        <div className='flex items-center gap-2 rounded-xl p-3 transition-colors hover:bg-secondary-50'>
            <button
                type='button'
                onClick={() => {
                    onClose?.();
                    navigateToProfile(user.username);
                }}
                className='group flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left'
            >
                <SidebarUserIdentity user={user} />
            </button>

            <button
                type='button'
                onClick={() => onUnblock(user.username)}
                aria-label={`Unblock @${user.username}`}
                className='shrink-0 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger'
            >
                Unblock
            </button>
        </div>
    );
};

export default BlockedUserCard;
