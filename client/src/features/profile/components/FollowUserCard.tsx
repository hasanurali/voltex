import { ChevronRight } from 'lucide-react';
import type { FollowUserItem } from '@/features/follow';
import SidebarUserIdentity from './SidebarUserIdentity';
import { Link } from 'react-router-dom';

interface FollowUserCardProps {
    user: FollowUserItem;
    onFollowSection: (state: 'followers' | 'following' | null) => void;
};

const FollowUserCard = ({ user, onFollowSection }: FollowUserCardProps) => {
    return (
        <Link
            to={`/profile/${user.username}`}
            onClick={() => onFollowSection(null)}
            className='group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-secondary-50'
        >
            <SidebarUserIdentity user={user} />

            <ChevronRight
                aria-hidden='true'
                size={24}
                strokeWidth={2.5}
                className='shrink-0 text-neutral-500 transition-transform group-hover:translate-x-1 group-hover:text-neutral-950'
            />
        </Link>
    )
};

export default FollowUserCard;