import { useId } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileTopBar from './MobileTopBar';
import MobileBottomBar from './MobileBottomBar';
import PostRightSidebar from './RightSidebar';
import { usePostStore } from '@/store';
import { PostCreateSection } from '@/features/post';
import { X } from 'lucide-react';
import { useSocket } from '@/features/socket';
import { useModalFocus } from '@/hooks';

const AppLayout = () => {

    useSocket();

    const isCreatePostModelOpen = usePostStore((state) => state.isCreatePostModelOpen);
    const setIsCreatePostModelOpen = usePostStore((state) => state.setIsCreatePostModelOpen);
    const updatePostId = usePostStore((state) => state.updatePostId);
    const resetPostUpdateData = usePostStore((state) => state.resetPostUpdateData);

    const handleCloseForm = () => {
        setIsCreatePostModelOpen(false);
        if (updatePostId) {
            resetPostUpdateData();
        };
    };

    const postFormTitleId = useId();
    const postFormDialogProps = useModalFocus<HTMLDivElement>(handleCloseForm, isCreatePostModelOpen);

    return (
        <>
            {
                isCreatePostModelOpen && (
                    <div
                        onMouseDown={(e) => e.target === e.currentTarget && handleCloseForm()}
                        role='presentation'
                        className='fixed inset-0 z-50 flex justify-center overflow-y-auto bg-black/30 px-2 sm:px-4 py-10'
                    >
                        <div
                            {...postFormDialogProps}
                            role='dialog'
                            aria-modal='true'
                            aria-labelledby={postFormTitleId}
                            className='h-fit w-full max-w-215 overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-black/10 outline-none'
                        >
                            <div className='flex items-center justify-between border-b border-gray-100 px-3 sm:px-5 py-2 sm:py-3'>
                                <h2 id={postFormTitleId} className='text-base font-semibold text-gray-900'>
                                    {
                                        updatePostId ?
                                            'Update post'
                                            :
                                            'Create post'
                                    }
                                </h2>
                                <button
                                    type='button'
                                    onClick={handleCloseForm}
                                    aria-label='Close post form'
                                    className='inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-700 cursor-pointer'
                                >
                                    <X aria-hidden="true" className='h-5 w-5' />
                                </button>
                            </div>
                            <PostCreateSection
                                isModelOpen={isCreatePostModelOpen}
                                setIsModelOpen={setIsCreatePostModelOpen}
                                updatePostId={updatePostId}
                            />
                        </div>
                    </div>
                )
            }
            <div className="flex min-h-screen md:h-screen md:overflow-hidden">
                <Sidebar />

                <div className="flex flex-col flex-1 min-w-0 md:min-h-0">
                    <MobileTopBar />

                    <div className="flex flex-1 min-h-0 overflow-hidden">
                        <main className="min-w-0 w-full max-w-215 pb-[56.8px] md:overflow-y-auto md:pb-0">
                            <Outlet />
                        </main>

                        <PostRightSidebar />
                    </div>

                    <MobileBottomBar />
                </div>
            </div>
        </>
    );
};

export default AppLayout;