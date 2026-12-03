import { useFetchUserFollowers, useFetchUserFollowings } from '@/features/follow';
import type { FollowUserItem } from '@/features/follow/types';
import FollowUserCard from './FollowUserCard';
import { SentinelLoadingItem, SidebarMessage, SlidingSidebarShell } from '@/components';
import { useInfiniteScrollObserver } from '@/hooks';

interface FollowUserSidebarProps {
    username: string;
    relationship: 'followers' | 'following';
    count?: number;
    isClosing?: boolean;
    onClose?: () => void;
    onRelationshipChange: (relationship: 'followers' | 'following') => void;
    onFollowSection: (state: 'followers' | 'following' | null) => void;
};

const FollowUserSidebar = ({ username, relationship, count, isClosing = false, onClose, onRelationshipChange, onFollowSection }: FollowUserSidebarProps) => {

    const followersQuery = useFetchUserFollowers(username);
    const followingQuery = useFetchUserFollowings(username);

    const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading, isError } = relationship === 'followers' ? followersQuery : followingQuery;
    const users: FollowUserItem[] = data ?? [];
    const relationshipLabel = relationship === 'followers' ? 'Followers' : 'Following';

    const observerTarget = useInfiniteScrollObserver({ hasNextPage, isFetchingNextPage, fetchNextPage });

    return (
        <SlidingSidebarShell
            title={relationshipLabel}
            subtitle={count !== undefined ? `${count.toLocaleString()} ${relationshipLabel.toLowerCase()}` : undefined}
            closeLabel='Close followers'
            isClosing={isClosing}
            onClose={onClose}
            headerExtra={
                <div role='group' className='mt-3 grid grid-cols-2 rounded-lg bg-neutral-100 p-0.5'>
                    {(['followers', 'following'] as const).map(option => (
                        <button
                            onClick={() => onRelationshipChange(option)} key={option} className={`${relationship === option ? 'bg-white text-neutral-950 shadow-sm' : 'text-secondary-400 hover:text-neutral-950'} rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer`}
                            type='button'
                            aria-pressed={relationship === option}
                        >
                            {option === 'followers' ? 'Followers' : 'Following'}
                        </button>
                    ))}
                </div>
            }
        >
            <SidebarMessage isVisible={isLoading}>
                Loading {relationshipLabel.toLowerCase()}...
            </SidebarMessage>
            <SidebarMessage isVisible={isError} variant='error'>
                Unable to load {relationshipLabel.toLowerCase()}
            </SidebarMessage>
            <SidebarMessage isVisible={!isLoading && !isError && users.length === 0}>
                No {relationshipLabel.toLowerCase()} yet
            </SidebarMessage>
            {
                (!isLoading && !isError) && users.map(user => (
                    <FollowUserCard key={user._id} user={user} onFollowSection={onFollowSection} />
                ))
            }

            <SentinelLoadingItem
                ref={observerTarget}
                isFetchingNextPage={isFetchingNextPage}
                hasNextPage={hasNextPage}
                hasItems={users.length > 0}
            />
        </SlidingSidebarShell>
    );
};

export default FollowUserSidebar;