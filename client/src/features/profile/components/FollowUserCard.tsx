import { ChevronRight } from 'lucide-react';
import type { FollowUserItem } from '@/features/follow';
import { useNavigateToProfile } from '@/hooks';
import SidebarUserIdentity from './SidebarUserIdentity';

interface FollowUserCardProps {
    user: FollowUserItem;
    onFollowSection: (state: 'followers' | 'following' | null) => void;
};

const FollowUserCard = ({ user, onFollowSection }: FollowUserCardProps) => {

    const navigateToProfile = useNavigateToProfile();

    return (
        <div onClick={() => {
            onFollowSection(null);
            navigateToProfile(user.username)
        }}
            className='group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-secondary-50 cursor-pointer'
        >
            <SidebarUserIdentity user={user} />
            
            <ChevronRight
                aria-hidden='true'
                size={24}
                strokeWidth={2.5}
                className='shrink-0 text-neutral-500 transition-transform group-hover:translate-x-1 group-hover:text-neutral-950'
            />
        </div>
    )
};

export default FollowUserCard;