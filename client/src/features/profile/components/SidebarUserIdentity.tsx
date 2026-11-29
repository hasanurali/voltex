import type { Author } from '@/features/post';

interface SidebarUserIdentityProps {
    user: Author;
};

const SidebarUserIdentity = ({ user }: SidebarUserIdentityProps) => {
    return (
        <>
            <img
                src={user.avatar}
                alt={user.displayName}
                className='h-11 w-11 shrink-0 rounded-full object-cover'
            />

            <span className='min-w-0 flex-1'>
                <span className='block truncate text-sm font-bold text-neutral-950'>
                    {user.displayName}
                </span>
                <span className='block truncate text-xs font-medium text-secondary-400'>
                    @{user.username}
                </span>
            </span>
        </>
    )
};

export default SidebarUserIdentity;