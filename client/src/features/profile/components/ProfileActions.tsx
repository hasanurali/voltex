import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Ellipsis, MessageCircle } from 'lucide-react';
import { Button, ConfirmDialog } from '@/components';
import { useAuthStore } from '@/store';
import { useFollowToggle, useModalFocus } from '@/hooks';
import { useBlockUser } from '@/features/block/hooks/useBlockUser';
import { useUnblockUser } from '@/features/block/hooks/useUnblockUser';
import { useUnfollowUser } from '@/features/follow';
import IconsSkeleton from './IconsSkeleton';
import ProfileOptionsMenuItems from './ProfileOptionsMenuItems';
import type { ProfileResponse } from '../types';

interface ProfileActionsProps {
    viewedProfile?: ProfileResponse['data'];
    isOwnProfile: boolean;
    isLoading: boolean;
    onEditProfile: () => void;
    onOpenBlockedUsers: () => void;
};

const ProfileActions = ({ viewedProfile, isOwnProfile, isLoading, onEditProfile, onOpenBlockedUsers }: ProfileActionsProps) => {

    const [isMouseLeave, setisMouseLeave] = useState<boolean | null>(null);
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
    const [isMoreOptionsMenuOpen, setIsMoreOptionsMenuOpen] = useState(false);
    const [isBlockUnblockUserModelOpen, setIsBlockUnblockUserModelOpen] = useState(false);

    const navigate = useNavigate();
    const auth = useAuthStore((state) => state.auth);

    const isBlockedUser = !!viewedProfile?.isBlocked;
    const isBlockedByUser = !!viewedProfile?.isBlockedByUser;
    const isFollowing = viewedProfile?.isFollowing;
    const username = viewedProfile?.user.username;

    const { handleFollowUser, handleUnFollowUser } = useFollowToggle(auth?.user.username as string, username as string);

    useEffect(() => {
        if (isFollowing !== undefined) {
            setisMouseLeave(ml => ml === null ? isFollowing : ml);
        };
    }, [isFollowing]);

    useEffect(() => {
        if (viewedProfile?.isFollowing && viewedProfile.isBlockedByUser) {
            handleUnFollowUser();
        };
    }, [viewedProfile?.isFollowing, viewedProfile?.isBlockedByUser, handleUnFollowUser]);

    const handleProfileClick = () => {

        if (isBlockedByUser) {
            toast.error('Unable to follow this user');
            return;
        };

        if (!isFollowing) {
            setisMouseLeave(false);
        };

        if (!isOwnProfile && isFollowing) {
            setIsConfirmDialogOpen(true);
            return;
        };

        if (isOwnProfile) {
            onEditProfile();
        } else {
            handleFollowUser();
        };
    };

    const handleMessage = () => {
        if (viewedProfile) {
            const { user, profile } = viewedProfile;
            navigate(`/conversations/${user._id}`,
                {
                    state: {
                        displayName: user.displayName,
                        username: user.username,
                        avatar: profile.avatar
                    }
                }
            );
        };
    };

    const viewedUserInfo = viewedProfile && {
        _id: viewedProfile?.user._id,
        displayName: viewedProfile?.user.displayName,
        username: viewedProfile?.user.username,
        avatar: viewedProfile?.profile.avatar
    };

    const { mutate: blockUserMutate } = useBlockUser(viewedUserInfo);
    const { mutate: unblockUserMutate } = useUnblockUser();
    const { mutateAsync: unfollowUserMutateAsync } = useUnfollowUser(auth?.user.username ?? '');

    const handleBlockUser = async () => {
        try {
            if (viewedProfile?.isFollowing) {
                await unfollowUserMutateAsync(viewedProfile.user.username ?? '');
            };

            blockUserMutate(viewedProfile?.user.username ?? '');
        } catch {
            // the unfollow mutation shows its own error and the block is not sent
        };
    };

    const handleUnblockUser = () => {
        unblockUserMutate(viewedProfile?.user.username ?? '');
    };

    const handleCopyProfileLink = async () => {

        if (!username) {
            return;
        };

        try {

            const profileUrl = `${window.location.origin}/profile/${username}`;
            await navigator.clipboard.writeText(profileUrl);

            toast.success("Profile link copied");

        } catch {
            toast.error("Failed to copy link");
        };
    };

    const closeMoreOptionsMenu = () => setIsMoreOptionsMenuOpen(false);

    const handleOpenBlockedUsers = () => {
        closeMoreOptionsMenu();
        onOpenBlockedUsers();
    };

    const menuItemProps = {
        isOwnProfile,
        isBlockedUser,
        username,
        onCopyLink: handleCopyProfileLink,
        onBlockToggle: () => setIsBlockUnblockUserModelOpen(true),
        onOpenBlockedUsers: handleOpenBlockedUsers,
        onClose: closeMoreOptionsMenu,
    };

    const desktopMenuProps = useModalFocus<HTMLDivElement>(closeMoreOptionsMenu, isMoreOptionsMenuOpen);
    const mobileDialogProps = useModalFocus<HTMLDivElement>(closeMoreOptionsMenu, isMoreOptionsMenuOpen);
    const moreOptionsTitleId = useId();

    return (
        <>
            <div className='flex justify-end gap-2 h-9'>
                {
                    isLoading ?
                        <IconsSkeleton isOwnProfile={isOwnProfile} />
                        :
                        <>
                            <div className='relative'>
                                <Button
                                    onClick={() => setIsMoreOptionsMenuOpen(true)}
                                    type='button'
                                    size='md'
                                    variant='outline'
                                    aria-label='More options'
                                    aria-expanded={isMoreOptionsMenuOpen}
                                    className='w-9 h-9 shrink-0 rounded-full! px-0! py-0! cursor-pointer'
                                >
                                    <Ellipsis className='w-4.5 h-4.5 shrink-0' aria-hidden='true' />
                                </Button>

                                {
                                    isMoreOptionsMenuOpen && (
                                        <>
                                            <div
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    closeMoreOptionsMenu();
                                                }}
                                                aria-hidden="true"
                                                className="fixed z-10 inset-0 hidden bg-transparent sm:block"
                                            />

                                            {/* More options menu for desktop */}
                                            <div
                                                {...desktopMenuProps}
                                                role='group'
                                                aria-label='More options'
                                                className={`absolute z-20 -top-1 right-0 hidden sm:flex ${isOwnProfile ? 'w-48' : 'w-56'} h-fit overflow-hidden rounded-md border border-secondary-100 bg-white shadow-2xl flex-col outline-none`}>
                                                <ProfileOptionsMenuItems variant="dropdown" {...menuItemProps} />
                                            </div>

                                            {/* Bottom more options popup menu for mobile*/}
                                            <div
                                                onMouseDown={(e) => e.target === e.currentTarget && closeMoreOptionsMenu()}
                                                role="presentation"
                                                className="fixed inset-0 z-50 flex items-end bg-black/40 backdrop-blur-sm sm:hidden"
                                            >
                                                <div
                                                    {...mobileDialogProps}
                                                    role="dialog"
                                                    aria-modal="true"
                                                    aria-labelledby={moreOptionsTitleId}
                                                    className="w-full rounded-t-xl bg-white px-3 pb-3 pt-2 outline-none"
                                                >
                                                    <div aria-hidden="true" className="mx-auto mb-3 h-1 w-8 rounded-full bg-secondary-300" />
                                                    <h2 id={moreOptionsTitleId} className="px-0.5 text-sm font-semibold text-secondary-900">
                                                        More options
                                                    </h2>
                                                    <p className="px-0.5 text-xs text-secondary-500">
                                                        @{username}
                                                    </p>

                                                    <div className="mt-2 flex flex-col">
                                                        <ProfileOptionsMenuItems variant="drawer" {...menuItemProps} />
                                                    </div>

                                                    <button
                                                        onClick={closeMoreOptionsMenu}
                                                        type="button"
                                                        className="mt-2 flex min-h-11 w-full items-center justify-center rounded-xl bg-secondary-200 text-sm font-semibold text-secondary-900 transition-colors hover:bg-secondary-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-950"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                            </div>

                            {
                                (!isOwnProfile && !isBlockedUser && !isBlockedByUser) && (
                                    <Button
                                        onClick={handleMessage}
                                        type='button'
                                        size='md'
                                        variant='outline'
                                        aria-label={`Message @${username}`}
                                        className='w-9 h-9 shrink-0 rounded-full! px-0! py-0! cursor-pointer'
                                    >
                                        <MessageCircle className='w-4.5 h-4.5 shrink-0' aria-hidden='true' />
                                    </Button>
                                )
                            }

                            <Button
                                onClick={() => isBlockedUser ? setIsBlockUnblockUserModelOpen(true) : handleProfileClick()}
                                onMouseLeave={() => !isBlockedUser && setisMouseLeave(true)}
                                size='md'
                                variant={isFollowing ? 'outline' : 'primary'}
                                className={`${isBlockedUser ? 'group' : (isFollowing && isMouseLeave) && 'group'} ${isBlockedUser ? 'text-white bg-danger! hover:bg-danger!' : ''} w-fit h-9 sm:h-full rounded-full! cursor-pointer sm:px-5 ${(isFollowing && isMouseLeave && !isBlockedUser) && 'hover:bg-red-100 hover:border-red-300!'} focus-ring`}
                            >
                                <span className='group-hover:hidden'>
                                    {
                                        isBlockedUser ?
                                            'Blocked'
                                            :
                                            isOwnProfile ?
                                                'Edit profile'
                                                :
                                                isFollowing ?
                                                    'Following'
                                                    :
                                                    'Follow'
                                    }
                                </span>

                                <span className={`hidden group-hover:inline ${isBlockedUser ? 'text-white' : 'text-danger'}`}>{isBlockedUser ? 'Unblock' : 'Unfollow'}</span>
                            </Button>

                            <ConfirmDialog
                                isOpen={isConfirmDialogOpen}
                                title={`Unfollow @${username}?`}
                                description="You'll stop seeing their posts in your feed. You can still visit their profile and follow them again anytime."
                                confirmLabel='Unfollow'
                                onConfirm={() => {
                                    handleUnFollowUser();
                                    setIsConfirmDialogOpen(false);
                                }}
                                onCancel={() => setIsConfirmDialogOpen(false)}
                            />
                        </>
                }
            </div>

            {/* Block / unblock confirmation */}
            <ConfirmDialog
                isOpen={isBlockUnblockUserModelOpen}
                title={`${isBlockedUser ? 'Unblock' : 'Block'} @${username}?`}
                description={isBlockedUser ?
                    `You and ${username} will now be able to follow and message each other again.`
                    :
                    `They will be able to see your public posts, but you and ${username} will not be able to follow or message each other.`
                }
                confirmLabel={`${isBlockedUser ? 'Unblock' : 'Block'}`}
                cancelLabel="Cancel"
                onConfirm={() => {
                    if (isBlockedUser) {
                        handleUnblockUser();
                    } else {
                        handleBlockUser();
                    };

                    setIsBlockUnblockUserModelOpen(false);
                }}
                onCancel={() => setIsBlockUnblockUserModelOpen(false)}
            />
        </>
    );
};

export default ProfileActions;