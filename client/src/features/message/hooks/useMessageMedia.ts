import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { validateImageFile } from '@/utils';
import { useObjectUrlManager } from '@/hooks';
import { MAX_MESSAGE_IMAGE_SIZE, MAX_MESSAGE_IMAGES_LENGTH, MAX_MESSAGE_VIDEO_SIZE } from '../constants';

export interface MessageMediaFile {
    file: File;
    previewUrl: string;
    mediaType: 'image' | 'video';
};

export const useMessageMedia = () => {

    const [messageMediaFiles, setMessageMediaFiles] = useState<MessageMediaFile[]>([]);
    const mediaInputRef = useRef<HTMLInputElement>(null);

    const { createUrl, revokeUrl } = useObjectUrlManager();

    const handleMedia = () => {

        const input = mediaInputRef.current;
        if (!input || !input.files) {
            return;
        };

        const files = Array.from(input?.files ?? []);

        if (!files.length) {
            return;
        };

        const mediaType = files.every(file => file.type.includes('image')) ? 'image' : 'video';

        if (mediaType === 'video') {

            const video = files[0];

            if (messageMediaFiles.length) {
                toast.error('A video cannot be combined with images. Remove the current media first');
            }
            else if (video.size > MAX_MESSAGE_VIDEO_SIZE) {
                toast.error(`Videos must be ${MAX_MESSAGE_VIDEO_SIZE / 1024 / 1024} MB or smaller`);
            }
            else {
                setMessageMediaFiles([{ file: video, previewUrl: createUrl(video), mediaType }]);
            };

            input.value = '';

            return;
        };

        if (messageMediaFiles.some(media => media.mediaType === 'video')) {
            toast.error('Remove the selected video before adding images');
            input.value = '';
            return;
        };

        const availableSlots = MAX_MESSAGE_IMAGES_LENGTH - messageMediaFiles.length;
        const acceptedFiles = files.slice(0, availableSlots);

        if (files.length > availableSlots) {
            toast.error(`You can add up to ${MAX_MESSAGE_IMAGES_LENGTH} images to a message`);
        };

        let hasShownError = false;
        const validFiles = acceptedFiles.filter(file => {
            const errorMsg = validateImageFile(file, MAX_MESSAGE_IMAGE_SIZE);
            if (errorMsg) {
                if (!hasShownError) {
                    toast.error(errorMsg);
                    hasShownError = true;
                };

                return false;
            };

            return true;
        });

        if (validFiles.length) {

            setMessageMediaFiles([
                ...messageMediaFiles,
                ...validFiles.map(file => ({ file, previewUrl: createUrl(file), mediaType } as MessageMediaFile))
            ]);
        };

        input.value = '';
    };

    const removeMedia = (idx: number) => {
        setMessageMediaFiles(currentMessageMedia => {

            const removedMedia = currentMessageMedia[idx];

            if (removedMedia) {
                revokeUrl(removedMedia.previewUrl);
            };

            return currentMessageMedia.filter((_, i) => i !== idx);
        });
    };

    const clearAllMedia = () => {
        messageMediaFiles.forEach(({ previewUrl }) => revokeUrl(previewUrl));
        setMessageMediaFiles([]);
        if (mediaInputRef.current) {
            mediaInputRef.current.value = '';
        };
    };

    const resetMediaFiles = () => setMessageMediaFiles([]);

    useEffect(() => {
        const mediaInput = mediaInputRef.current;

        return () => {
            if (mediaInput) {
                mediaInput.value = '';
            };
        };
    }, []);

    return { messageMediaFiles, mediaInputRef, handleMedia, removeMedia, clearAllMedia, resetMediaFiles };
};