import { Trash2, X } from 'lucide-react';
import type { SelectedMedia } from '../hooks/usePostMedia';

interface PostMediaPreviewProps {
    selectedMedia: SelectedMedia[];
    showRemoveAll: boolean;
    canRemoveEach: boolean;
    isBusy: boolean;
    onRemove: (index: number) => void;
    onRemoveAll: () => void;
};

const PostMediaPreview = ({ selectedMedia, showRemoveAll, canRemoveEach, isBusy, onRemove, onRemoveAll }: PostMediaPreviewProps) => {

    if (selectedMedia.length === 0) {
        return null;
    };

    return (
        <div className="mt-3">
            {showRemoveAll && (
                <div className="mb-2 flex min-w-0 flex-nowrap items-center justify-between gap-1">
                    <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-gray-500 sm:text-xs">Attached media</span>
                    <button
                        type="button"
                        onClick={onRemoveAll}
                        disabled={isBusy}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:gap-1.5 sm:px-2.5 sm:text-xs cursor-pointer"
                    >
                        <Trash2 aria-hidden="true" className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        Remove all media
                    </button>
                </div>
            )}

            <div className={selectedMedia[0].mediaType === 'image' ? 'grid grid-cols-3 gap-2 sm:grid-cols-5' : 'flex w-full'}>
                {selectedMedia.map(({ file, previewUrl, mediaType }, index) => (
                    <div
                        key={file ? `${file.name}-${file.lastModified}-${index}` : previewUrl}
                        className={mediaType === 'image' ?
                            'relative aspect-square w-full max-w-28 overflow-hidden rounded-md border border-gray-200 bg-gray-100'
                            :
                            'relative w-full max-w-md overflow-hidden rounded-xl border border-gray-200 bg-black shadow-sm'}
                    >
                        {
                            mediaType === 'image' ?
                                <img src={previewUrl} alt={file?.name ?? 'Post image'} className="h-full w-full object-contain" />
                                :
                                // a11y: user-uploaded video, no caption file exists
                                // eslint-disable-next-line jsx-a11y/media-has-caption
                                <video src={previewUrl} controls className="block aspect-video w-full bg-black object-contain" />
                        }

                        {canRemoveEach && (
                            <button
                                type="button"
                                onClick={() => onRemove(index)}
                                aria-label={`Remove ${file?.name ?? 'media'}`}
                                title="Remove media"
                                className="absolute right-2 top-2 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-md ring-1 ring-black/10 transition hover:bg-red-600 hover:text-white sm:h-8 sm:w-8"
                            >
                                <X aria-hidden="true" className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PostMediaPreview;