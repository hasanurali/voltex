import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Video, X } from 'lucide-react';
import { MediaViewer } from '@/components/media';
import { MAX_MESSAGE_IMAGES_LENGTH } from '../constants';
import type { MessageMediaFile } from '../hooks/useMessageMedia';

interface MessageMediaPreviewProps {
    mediaFiles: MessageMediaFile[];
    onRemove: (index: number) => void;
    onClear: () => void;
};

const getVisibleImageCount = (containerWidth: number) => {

    if (containerWidth === 0 || containerWidth > 540) {
        return MAX_MESSAGE_IMAGES_LENGTH;
    };

    if (containerWidth > 430) {
        return MAX_MESSAGE_IMAGES_LENGTH - 1;
    };

    if (containerWidth > 320) {
        return MAX_MESSAGE_IMAGES_LENGTH - 2;
    };

    return MAX_MESSAGE_IMAGES_LENGTH - 3;
};

const MessageMediaPreview = ({ mediaFiles, onRemove, onClear }: MessageMediaPreviewProps) => {

    const [currentMediaIndex, setCurrentMediaIndex] = useState<number | null>(null);
    const [containerWidth, setContainerWidth] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

        const container = containerRef.current;
        if (!container) {
            return;
        };

        const observer = new ResizeObserver(([entry]) => {
            if (entry) {
                requestAnimationFrame(() => {
                    setContainerWidth(entry.contentRect.width);
                });
            };
        });

        observer.observe(container);

        return () => {
            observer.unobserve(container);
        };
    }, [mediaFiles.length]);

    const isImages = mediaFiles[0]?.mediaType === 'image';

    const viewerMedia = useMemo(() => {
        return isImages ? mediaFiles.map(({ previewUrl, mediaType }) => ({ url: previewUrl, mediaType })) : [];
    }, [isImages, mediaFiles]);

    const visibleImageCount = getVisibleImageCount(containerWidth);
    const hiddenImageCount = Math.max(0, mediaFiles.length - visibleImageCount);
    const visibleMediaFiles = isImages ? mediaFiles.slice(0, visibleImageCount) : mediaFiles;

    return (
        <>
            {
                mediaFiles.length > 0 && (
                    <div className='w-full h-35 pt-1 flex flex-col gap-2'>
                        <p className='flex justify-between text-sm font-medium text-secondary-400'>
                            <span className='flex items-center gap-1'>
                                {
                                    isImages ?
                                        <Image size={20} className='pr-1' />
                                        :
                                        <Video size={20} className='pr-1' />
                                }
                                {`${mediaFiles.length} ${mediaFiles[0].mediaType} attached`}
                            </span>
                            <button
                                onClick={onClear}
                                type='button'
                                className='flex items-center gap-1 cursor-pointer'
                            >
                                <X size={20} />
                                Remove
                            </button>
                        </p>

                        <div ref={containerRef} className='flex w-full min-w-0 gap-3 overflow-hidden'>
                            {
                                visibleMediaFiles.map(({ previewUrl, mediaType }, i) => (
                                    <div onClick={() => setCurrentMediaIndex(i)} key={`${previewUrl}-${i}`} className='relative overflow-hidden cursor-zoom-in'>
                                        {
                                            mediaType === 'image' ?
                                                <img src={previewUrl} className='w-25 h-25 object-cover rounded-sm' />
                                                :
                                                <video src={previewUrl} controls className='w-50 h-25 object-cover rounded-sm' />
                                        }
                                        {
                                            mediaType === 'image' && hiddenImageCount > 0 && i === visibleImageCount - 1 && (
                                                <div aria-hidden='true' className='absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-semibold text-white'>
                                                    +{hiddenImageCount}
                                                </div>
                                            )
                                        }
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRemove(i);
                                            }}
                                            type='button'
                                            className='absolute right-1 top-1 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-md ring-1 ring-black/10 transition hover:bg-red-600 hover:text-white'
                                        >
                                            <X className='h-4 w-4' />
                                        </button>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                )}

            <MediaViewer
                media={viewerMedia}
                currentIndex={currentMediaIndex}
                onChangeIndex={setCurrentMediaIndex}
            />
        </>
    );
};

export default MessageMediaPreview;