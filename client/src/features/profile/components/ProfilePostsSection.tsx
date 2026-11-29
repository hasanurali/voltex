import { useState } from 'react';
import { SentinelLoadingItem } from '@/components';
import { useInfiniteScrollObserver } from '@/hooks';
import { PostCard, useFetchUserPost } from '@/features/post';

interface ProfilePostsSectionProps {
    username?: string;
};

const ProfilePostsSection = ({ username }: ProfilePostsSectionProps) => {

    const [section, setSection] = useState<0 | 1>(0);

    const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useFetchUserPost(username as string);
    const currentToggleItems = (
        section ?
            data?.filter(post => post.media.length)
            :
            data?.filter(post => !post.media.length)
    ) ?? [];

    const observerTarget = useInfiniteScrollObserver({ hasNextPage, isFetchingNextPage, fetchNextPage });

    return (
        <section>
            <div className='relative flex w-full border-b border-tertiary-200 pt-5 font-medium'>
                <span
                    aria-hidden='true'
                    className={`absolute bottom-0 left-0 h-0.75 w-2/4 bg-primary-950 transition-transform duration-300 ease-in-out motion-reduce:transition-none ${section ? 'translate-x-full' : 'translate-x-0'}`}
                />
                <button type='button' onClick={() => setSection(0)} className='flex-1 py-3 text-center cursor-pointer'>
                    Posts
                </button>
                <button type='button' onClick={() => setSection(1)} className='flex-1 py-3 text-center cursor-pointer'>
                    Media
                </button>
            </div>

            <div className='@container max-w-215 min-h-0 min-w-0 w-full bg-secondary-50 flex flex-col overflow-hidden overflow-y-auto'>
                {currentToggleItems.map(post => <PostCard key={post._id} post={post} />)}

                <SentinelLoadingItem
                    ref={observerTarget}
                    hasNextPage={hasNextPage}
                    hasItems={currentToggleItems.length > 0}
                    isFetchingNextPage={isFetchingNextPage}
                />
            </div>
        </section>
    );
};

export default ProfilePostsSection;