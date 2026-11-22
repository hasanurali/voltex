import { useFetchBlockedUsers } from '@/features/block/hooks/useFetchBlockedUsers';
import { useUnblockUser } from '@/features/block/hooks/useUnblockUser';
import BlockedUserCard from './BlockedUserCard';
import { SlidingSidebarShell } from '@/components';

interface BlockedUserSidebarProps {
    isClosing?: boolean;
    onClose?: () => void;
};

const BlockedUserSidebar = ({ isClosing = false, onClose }: BlockedUserSidebarProps) => {

    const { data: users = [], isPending, isError } = useFetchBlockedUsers();

    const { mutate: unblockUserMutate } = useUnblockUser();

    return (
        <SlidingSidebarShell
            title='Blocked users'
            subtitle={(!isPending && !isError) ? `${users.length.toLocaleString()} blocked ${users.length === 1 ? 'user' : 'users'}` : undefined}
            closeLabel='Close blocked users'
            isClosing={isClosing}
            onClose={onClose}
        >
            {
                isPending && <p className='px-3 py-8 text-center text-sm text-secondary-400'>Loading blocked users...</p>
            }
            {
                isError && <p className='px-3 py-8 text-center text-sm text-danger'>Unable to load blocked users.</p>
            }
            {
                (!isPending && !isError && users.length === 0) && <p className='px-3 py-8 text-center text-sm text-secondary-400'>You haven't blocked anyone.</p>
            }
            {
                (!isPending && !isError) && users.map(user => (
                    <BlockedUserCard
                        key={user._id}
                        user={user}
                        onClose={onClose}
                        onUnblock={unblockUserMutate}
                    />
                ))
            }
        </SlidingSidebarShell>
    );
};

export default BlockedUserSidebar;
