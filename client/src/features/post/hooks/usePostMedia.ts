import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { useObjectUrlManager } from '@/hooks';
import { MAX_IMAGES, MAX_VIDEO_SIZE } from '../constants';

export interface SelectedMedia {
    file?: File;
    previewUrl: string;
    mediaType: 'image' | 'video';
};

interface Media {
    url: string;
    mediaType: SelectedMedia['mediaType']
};

export const usePostMedia = (updatePostId: string | null) => {

    const [selectedMedia, setSelectedMedia] = useState<SelectedMedia[]>([]);
    const [canRemoveAllMedia, setCanRemoveAllMedia] = useState(false);

    const { createUrl, revokeUrl } = useObjectUrlManager();

    const hasExistingMedia = Boolean(updatePostId && selectedMedia.some((media) => !media.file));
    const canAddImages = !hasExistingMedia && !selectedMedia.some((media) => media.mediaType === 'video') && selectedMedia.length < MAX_IMAGES;
    const canAddVideo = !hasExistingMedia && selectedMedia.length === 0;
    const mediaToUpload = selectedMedia.filter((item): item is SelectedMedia & { file: File } => Boolean(item.file));

    const addFiles = (e: React.ChangeEvent<HTMLInputElement>, mediaType: 'image' | 'video') => {

        const files = Array.from(e.target.files ?? []);
        e.target.value = '';

        if (!files.length) {
            return;
        };

        if (hasExistingMedia) {
            toast.error('Remove all current media before adding replacements');
            return;
        };

        if (mediaType === 'video') {

            const video = files[0];

            if (selectedMedia.length) {
                toast.error('A video cannot be combined with images. Remove the current media first');
            }
            else if (video.size > MAX_VIDEO_SIZE) {
                toast.error('Videos must be 100 MB or smaller');
            }
            else {
                setSelectedMedia([{ file: video, previewUrl: createUrl(video), mediaType }]);
            };

            return;
        };

        if (selectedMedia.some((media) => media.mediaType === 'video')) {
            toast.error('Remove the selected video before adding images');
            return;
        };

        const availableSlots = MAX_IMAGES - selectedMedia.length;
        const acceptedFiles = files.slice(0, availableSlots);

        if (files.length > availableSlots) {
            toast.error(`You can add up to ${MAX_IMAGES} images to a post.`);
        };

        if (acceptedFiles.length) {

            setSelectedMedia(currentMedia => [
                ...currentMedia,
                ...acceptedFiles.map(file => ({ file, previewUrl: createUrl(file), mediaType })),
            ]);
        };
    };

    const removeMedia = (index: number) => {

        setSelectedMedia(currentMedia => {

            const removedMedia = currentMedia[index];

            if (removedMedia) {
                revokeUrl(removedMedia.previewUrl);
            };

            return currentMedia.filter((_, mediaIndex) => mediaIndex !== index);
        });
    };

    const clearMedia = () => {
        selectedMedia.forEach(({ previewUrl }) => revokeUrl(previewUrl));
        setSelectedMedia([]);
    };

    const removeAllMedia = () => {
        clearMedia();
        setCanRemoveAllMedia(false);
    };

    const loadExistingMedia = useCallback((media: Media[]) => {
        setSelectedMedia(media.map(({ url, mediaType }) => ({ previewUrl: url, mediaType })));
        setCanRemoveAllMedia(media.some(({ mediaType }) => mediaType === 'image'));
    }, []);

    return {
        selectedMedia,
        canRemoveAllMedia,
        hasExistingMedia,
        canAddImages,
        canAddVideo,
        mediaToUpload,
        addFiles,
        removeMedia,
        clearMedia,
        removeAllMedia,
        loadExistingMedia
    };
};