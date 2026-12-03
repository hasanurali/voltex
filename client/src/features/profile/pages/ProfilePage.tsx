import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { useAuthStore } from '@/store';
import { useUserProfile } from '../hooks/useUserProfile';
import { ROUTES } from '@/app/routes';
import { getApiErrorMessage } from '@/utils';
import TopBar from '@/app/TopBar';
import ProfileEditForm from '../components/ProfileEditForm';
import ProfileImageSection from '../components/ProfileImageSection';
import UserInfo from '../components/UserInfo';
import FollowUserSidebar from '../components/FollowUserSidebar';
import BlockedUserSidebar from '../components/BlockedUserSidebar';
import ProfilePostsSection from '../components/ProfilePostsSection';
import ProfileActions from '../components/ProfileActions';
import { useModalFocus } from '@/hooks';

const ProfilePage = () => {

    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
    const [followSection, setFollowSection] = useState<'followers' | 'following' | null>(null);
    const [isFollowSidebarClosing, setIsFollowSidebarClosing] = useState(false);
    const [isBlockedUsersOpen, setIsBlockedUsersOpen] = useState(false);
    const [isBlockedUsersSidebarClosing, setIsBlockedUsersSidebarClosing] = useState(false);

    const navigate = useNavigate();

    const timeoutRef = useRef<number | null>(null);

    const params = useParams();
    const routeUsername = params.username as string;

    const auth = useAuthStore((state) => state.auth);
    const isOwnProfile = routeUsername === auth?.user.username;

    const { data: viewedProfile, isPending: isUserProfilePending, error: userProfileError } = useUserProfile(routeUsername);

    useEffect(() => {

        if (isAxiosError(userProfileError) && userProfileError.response?.status !== 401) {
            navigate(ROUTES.home);
            toast.error(getApiErrorMessage(userProfileError));
        };
    }, [userProfileError, navigate]);

    const clearTimeout = () => {
        if (timeoutRef.current) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        };
    };

    const closeFollowSidebar = () => {

        clearTimeout();

        setIsFollowSidebarClosing(true);

        timeoutRef.current = window.setTimeout(() => {

            setFollowSection(null);
            setIsFollowSidebarClosing(false);
        }, 300);
    };

    const closeBlockedUsersSidebar = () => {

        clearTimeout();

        setIsBlockedUsersSidebarClosing(true);

        timeoutRef.current = window.setTimeout(() => {

            setIsBlockedUsersOpen(false);
            setIsBlockedUsersSidebarClosing(false);
        }, 300);
    };

    const openBlockedUsersSidebar = () => {
        setFollowSection(null);
        setIsBlockedUsersSidebarClosing(false);
        setIsBlockedUsersOpen(true);
    };

    useEffect(() => {
        return () => {
            clearTimeout();
        };
    }, []);

    const followDialog = useModalFocus<HTMLDivElement>(closeFollowSidebar, !!(followSection && viewedProfile));
    const blockedDialog = useModalFocus<HTMLDivElement>(closeBlockedUsersSidebar, isBlockedUsersOpen);

    return (
        <>
            <TopBar>
                Profile
            </TopBar>

            {
                (followSection && viewedProfile) && (
                    <div
                        {...followDialog}
                        onMouseDown={(e) => (e.target === e.currentTarget) && closeFollowSidebar()}
                        role='presentation'
                        className='fixed inset-0 z-40 flex items-stretch justify-end bg-black/40 outline-none'
                    >
                        <FollowUserSidebar
                            username={viewedProfile.user.username}
                            relationship={followSection}
                            count={followSection === 'followers' ? viewedProfile.user.followersCount : viewedProfile.user.followingCount}
                            isClosing={isFollowSidebarClosing}
                            onClose={closeFollowSidebar}
                            onRelationshipChange={setFollowSection}
                            onFollowSection={setFollowSection}
                        />
                    </div>
                )
            }
            {
                isBlockedUsersOpen && (
                    <div
                        {...blockedDialog}
                        onMouseDown={(e) => (e.target === e.currentTarget) && closeBlockedUsersSidebar()}
                        role='presentation'
                        className='fixed inset-0 z-40 flex items-stretch justify-end bg-black/40 outline-none'>
                        <BlockedUserSidebar
                            isClosing={isBlockedUsersSidebarClosing}
                            onClose={closeBlockedUsersSidebar}
                        />
                    </div>
                )
            }
            {
                (isEditProfileOpen && viewedProfile) && (
                    <ProfileEditForm profile={viewedProfile} onClose={() => setIsEditProfileOpen(false)} />
                )
            }

            <div className='@container'>

                {/* Background image and avatar section */}
                <ProfileImageSection isOwnProfile={isOwnProfile} viewedProfile={viewedProfile} isLoading={isUserProfilePending} />

                {/* User information section*/}
                <section className='p-3 sm:p-4 md:p-6 lg:p-8 flex flex-col gap-5'>
                    <ProfileActions
                        viewedProfile={viewedProfile}
                        isOwnProfile={isOwnProfile}
                        isLoading={isUserProfilePending}
                        onEditProfile={() => setIsEditProfileOpen(true)}
                        onOpenBlockedUsers={openBlockedUsersSidebar}
                    />
                    <UserInfo
                        viewedProfile={viewedProfile}
                        isLoading={isUserProfilePending}
                        onFollowingClick={() => setFollowSection('following')}
                        onFollowersClick={() => setFollowSection('followers')}
                    />
                </section>

                <ProfilePostsSection username={viewedProfile?.user.username} />
            </div>
        </>
    );
};

export default ProfilePage;