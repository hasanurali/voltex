import { useFetchBlockedUsers } from '@/features/block/hooks/useFetchBlockedUsers';
import { useUnblockUser } from '@/features/block/hooks/useUnblockUser';
import BlockedUserCard from './BlockedUserCard';
import { SidebarMessage, SlidingSidebarShell } from '@/components';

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
            <SidebarMessage isVisible={isPending}>Loading blocked users...</SidebarMessage>
            <SidebarMessage isVisible={isError} variant='error'>Unable to load blocked users</SidebarMessage>
            <SidebarMessage isVisible={!isPending && !isError && users.length === 0}>You haven't blocked anyone</SidebarMessage>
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
