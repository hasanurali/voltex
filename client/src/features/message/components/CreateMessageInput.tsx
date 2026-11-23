import { Image, PlusCircle, SendHorizontal, Smile, Video, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { MAX_MESSAGE_IMAGE_SIZE, MAX_MESSAGE_IMAGES_LENGTH, MAX_MESSAGE_VIDEO_SIZE } from '../constants';
import { fieldApiError, validateImageFile } from '@/utils';
import { useForm } from 'react-hook-form';
import { createMessageSchema, type CreateMessageFormValues } from '../schemas/messageSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateMessage } from '../hooks/useCreateMessage';
import { uploadToCloudinary } from '@/lib';
import type { CreateMessagePayload, PayloadMedia, TemporaryMessage } from '../types';
import { useQueryClient } from '@tanstack/react-query';
import { messageKeys } from '../api/messageKeys';
import { conversationKeys } from '@/features/conversation';
import { createPortal } from 'react-dom';
import type { EmojiClickData } from 'emoji-picker-react';
import { useTypingEmitter } from '@/features/socket';
import { useCloseOnOutsideClick, useEmojiPickerPosition } from '@/hooks';
import { EmojiPickerItem } from '@/components';
import { MediaViewer } from '@/components/media';

type CreateMessageInputProps = {
    createId: string;
    createIdType: 'conversation' | 'participant';
    setMessage: (key: string, val: TemporaryMessage) => void,
    setProgress: (key: string, cb: (progress: number[]) => number[]) => void,
    className?: string;
};

interface MessageMediaFile {
    file: File;
    previewUrl: string;
    mediaType: 'image' | 'video';
};

const maxHeight = 160;

const CreateMessageInput = ({ createId, createIdType, setMessage, setProgress, className = '' }: CreateMessageInputProps) => {

    const [messageMediaFiles, setMessageMediaFiles] = useState<MessageMediaFile[]>([]);
    const [currentMediaIndex, setCurrentMediaIndex] = useState<number | null>(null);
    const [mediaContainerWidth, setMediaContainerWidth] = useState(0);
    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

    const mediaInputRef = useRef<HTMLInputElement>(null);
    const messageMediaPreviewUrlsRef = useRef(new Set<string>());
    const mediaContainerRef = useRef<HTMLDivElement>(null);
    const emojiButtonRef = useRef<HTMLButtonElement>(null);
    const messageInputRef = useRef<HTMLTextAreaElement>(null);

    const { register, handleSubmit, reset, setError, setValue, getValues, formState: { errors } } = useForm<CreateMessageFormValues>({
        resolver: zodResolver(createMessageSchema)
    });

    const contentField = register('content');

    const resizeMessageInput = () => {
        const textArea = messageInputRef.current;
        if (!textArea) {
            return;
        };

        textArea.style.height = 'auto';
        const contentHeight = textArea.scrollHeight;

        textArea.style.height = `${Math.min(maxHeight, contentHeight)}px`;
        textArea.style.overflowY = contentHeight > maxHeight ? 'auto' : 'hidden';
    };

    const createPreviewUrl = (file: File) => {

        const previewUrl = URL.createObjectURL(file);

        messageMediaPreviewUrlsRef.current.add(previewUrl);

        return previewUrl;
    };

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
                setMessageMediaFiles([{ file: video, previewUrl: createPreviewUrl(video), mediaType }]);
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
            const errorMsg = validateImageFile(file, MAX_MESSAGE_IMAGE_SIZE)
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
                ...validFiles.map(file => ({ file, previewUrl: createPreviewUrl(file), mediaType } as MessageMediaFile))
            ]);
        };

        input.value = '';
    };

    const revokePreviewUrl = (previewUrl: string) => {

        if (!messageMediaPreviewUrlsRef.current.has(previewUrl)) {
            return;
        };

        URL.revokeObjectURL(previewUrl);
        messageMediaPreviewUrlsRef.current.delete(previewUrl);
    };

    const removeMedia = (idx: number) => {
        setMessageMediaFiles(currentMessageMedia => {

            const removedMedia = currentMessageMedia[idx];

            if (removedMedia) {
                revokePreviewUrl(removedMedia.previewUrl);
            };

            return currentMessageMedia.filter((_, i) => i !== idx);
        });
    };

    const clearAllMedia = () => {
        messageMediaFiles.forEach(({ previewUrl }) => revokePreviewUrl(previewUrl));
        setMessageMediaFiles([]);
        if (mediaInputRef.current) {
            mediaInputRef.current.value = '';
        };
    };

    const addEmoji = (emojiData: EmojiClickData) => {
        setValue('content', getValues('content') + emojiData.emoji);
        resizeMessageInput();
        setIsEmojiPickerOpen(false);
    };

    const { mutateAsync: createMessageMutateAsync, isPending: isCreateMessagePending } = useCreateMessage();
    const { startTyping, stopTyping } = useTypingEmitter(createIdType === 'conversation' ? createId : '');
    const queryClient = useQueryClient();

    const onSubmit = async ({ content }: CreateMessageFormValues) => {

        if (!content && !messageMediaFiles.length) {
            return;
        };

        stopTyping();

        const key = `${crypto.randomUUID()}`;

        setMessage(key, {
            _id: key,
            media: messageMediaFiles.map(({ previewUrl, mediaType }) => ({
                url: previewUrl,
                mediaType
            })),
            content: content ?? '',
            createdAt: new Date().toISOString(),
            progress: new Array(messageMediaFiles.length).fill(0),
            isTemporary: true
        });

        const teporaryMediaFiles = [...messageMediaFiles];
        reset();
        resizeMessageInput();
        setMessageMediaFiles([]);

        try {

            const medias: PayloadMedia[] = await Promise.all(

                teporaryMediaFiles.map(async ({ file, mediaType }, i) => {

                    const upload = await uploadToCloudinary(file, {
                        resourceType: mediaType,
                        onProgress: (percent) => {

                            setProgress(key, (currentProgress) =>
                                currentProgress.map((value, fileIndex) => fileIndex === i ? percent : value)
                            );
                        }
                    });

                    setProgress(key, (currentProgress) =>
                        currentProgress.map((value, fileIndex) => fileIndex === i ? 100 : value)
                    );

                    return {
                        mediaType,
                        ...upload
                    };
                }));

            let createMessagePayload: CreateMessagePayload;

            if (createIdType === 'conversation') {
                createMessagePayload = {
                    conversation: createId,
                    content,
                    media: medias
                };
            } else {
                createMessagePayload = {
                    participant: createId,
                    content,
                    media: medias
                };
            };

            await createMessageMutateAsync(createMessagePayload, {
                onSuccess: (data) => {

                    queryClient.setQueryData(messageKeys.conversationMessages(data.conversation), () => {

                        queryClient.invalidateQueries({ queryKey: conversationKeys.conversations() });

                        if (!data.media.length) {
                            setMessage(key, data);
                            return;
                        };

                        if (data.media[0].mediaType === 'video') {

                            const video: HTMLVideoElement = document.createElement('video');
                            video.src = data.media[0].url;
                            video.preload = 'auto';

                            video.onloadeddata = () => {
                                setMessage(key, data);
                            };

                            video.onerror = () => {
                                setMessage(key, data);
                            };
                        }
                        else {

                            const img: HTMLImageElement = document.createElement('img');
                            img.src = data.media[0].url;

                            img.onload = () => {
                                setMessage(key, data);
                            };

                            img.onerror = () => {
                                setMessage(key, data);
                            };
                        };
                    });
                }
            });
        } catch (error) {
            fieldApiError(error, setError);
            toast.error('Could not send your message. Please try again');
        };
    };

    useEffect(() => {

        const errMessage = errors.content?.message || errors.media?.message;

        if (errMessage) {
            toast.error(errMessage);
        };
    }, [errors.content, errors.media]);

    useEffect(() => {

        const mediaContainer = mediaContainerRef.current;
        if (!mediaContainer) {
            return;
        };

        const observer = new ResizeObserver(([entry]) => {
            if (entry) {
                requestAnimationFrame(() => {
                    setMediaContainerWidth(entry.contentRect.width);
                });
            };
        });

        observer.observe(mediaContainer);

        return () => {
            if (mediaContainer) {
                observer.unobserve(mediaContainer);
            };
        };
    }, [messageMediaFiles.length]);

    useEffect(() => {
        const messageMediaPreviewUrls = messageMediaPreviewUrlsRef.current;
        const mediaInput = mediaInputRef.current;

        return () => {
            [...messageMediaPreviewUrls].forEach(url => URL.revokeObjectURL(url));
            if (mediaInput) {
                mediaInput.value = '';
            };
        };
    }, []);

    const closeEmojiPicker = useCallback(() => setIsEmojiPickerOpen(false), []);
    useCloseOnOutsideClick(isEmojiPickerOpen, closeEmojiPicker);

    const emojiPickerPosition = useEmojiPickerPosition(isEmojiPickerOpen, emojiButtonRef);

    const messageMedia = messageMediaFiles[0]?.mediaType === 'image' ? messageMediaFiles : [];
    const viewerMedia = useMemo(() => {
        return messageMedia.map(({ previewUrl, mediaType }) => ({ url: previewUrl, mediaType }));
    }, [messageMedia]);

    const visibleImageCount = mediaContainerWidth === 0 || mediaContainerWidth > 540 ?
        MAX_MESSAGE_IMAGES_LENGTH
        :
        mediaContainerWidth > 430 ?
            MAX_MESSAGE_IMAGES_LENGTH - 1
            :
            mediaContainerWidth > 320 ?
                MAX_MESSAGE_IMAGES_LENGTH - 2
                :
                MAX_MESSAGE_IMAGES_LENGTH - 3;
    const hiddenImageCount = Math.max(0, messageMediaFiles.length - visibleImageCount);
    const visibleMediaFiles = messageMediaFiles[0]?.mediaType === 'image' ?
        messageMediaFiles.slice(0, visibleImageCount)
        :
        messageMediaFiles;

    return (
        <div className={`mx-auto w-full min-w-0 max-w-3xl rounded-2xl border border-neutral-200 bg-white p-2 shadow-sm transition duration-200 focus-within:border-secondary-400 focus-within:ring-2 focus-within:ring-secondary-100/70 ${className}`}>

            {/* Media display container */}
            {
                messageMediaFiles.length > 0 && (
                    <div className='w-full h-35 pt-1 flex flex-col gap-2'>
                        <p className='flex justify-between text-sm font-medium text-secondary-400'>
                            <span className='flex items-center gap-1'>
                                {
                                    messageMediaFiles[0].mediaType === 'video' ?
                                        <Video size={20} className='pr-1' />
                                        :
                                        <Image size={20} className='pr-1' />
                                }
                                {`${messageMediaFiles.length} ${messageMediaFiles[0].mediaType} attached`}
                            </span>
                            <button
                                onClick={clearAllMedia}
                                type='button'
                                className='flex items-center gap-1 cursor-pointer'
                            >
                                <X size={20} />
                                Remove
                            </button>
                        </p>

                        <div ref={mediaContainerRef} className='flex w-full min-w-0 gap-3 overflow-hidden'>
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
                                                <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-semibold text-white">
                                                    +{hiddenImageCount}
                                                </div>
                                            )
                                        }
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeMedia(i);
                                            }}
                                            type="button"
                                            className="absolute right-1 top-1 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/95 text-gray-800 shadow-md ring-1 ring-black/10 transition hover:bg-red-600 hover:text-white"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                )
            }

            {/* Message input form */}
            <form onSubmit={handleSubmit(onSubmit)} className={`flex w-full min-w-0 items-end gap-1.5 ${messageMediaFiles.length ? 'border-t' : ''} border-neutral-200 sm:gap-2.5 sm:p-2.5`}>
                <input
                    ref={mediaInputRef}
                    onChange={handleMedia}
                    type="file"
                    multiple
                    className="hidden"
                />
                <button
                    onClick={() => mediaInputRef.current?.click()}
                    type="button"
                    aria-label="Add attachment"
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-secondary-500 transition-colors hover:bg-neutral-100 hover:text-secondary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <PlusCircle size={20} strokeWidth={1.8} />
                </button>
                <textarea
                    {...contentField}
                    ref={(element) => {
                        contentField.ref(element);
                        messageInputRef.current = element;
                    }}
                    onChange={(e) => {
                        void contentField.onChange(e);
                        resizeMessageInput();

                        if (e.target.value.trim()) {
                            startTyping();
                        }
                        else {
                            stopTyping();
                        };
                    }}
                    rows={1}
                    placeholder="Message"
                    className="max-h-38 min-h-10 min-w-0 flex-1 resize-none overflow-y-hidden bg-transparent px-1 py-2 text-base leading-5 text-secondary-900 outline-none placeholder:leading-6 placeholder:text-neutral-400 disabled:opacity-60 sm:text-sm"
                />
                <div>
                    <button
                        ref={emojiButtonRef}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsEmojiPickerOpen((isOpen) => !isOpen)
                        }}
                        disabled={isCreateMessagePending}
                        type="button"
                        aria-label="Add emoji"
                        title="Add emoji"
                        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-secondary-500 transition-colors hover:bg-neutral-100 hover:text-secondary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Smile size={20} strokeWidth={1.8} />
                    </button>
                    {
                        (isEmojiPickerOpen && emojiPickerPosition) && createPortal(
                            <EmojiPickerItem
                                onAddEmoji={addEmoji}
                                width={emojiPickerPosition.width}
                                top={emojiPickerPosition.top}
                                left={emojiPickerPosition.left}
                            />
                            , document.body)
                    }
                </div>
                <button
                    type="submit"
                    aria-label="Send message"
                    className="flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary-950 px-3 text-sm font-semibold text-white transition-colors hover:bg-secondary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
                >
                    <span className="hidden min-[360px]:inline">Send</span>
                    <SendHorizontal size={17} strokeWidth={2} />
                </button>
            </form>

            {/* Full-screen image section */}
            <MediaViewer
                media={viewerMedia}
                currentIndex={currentMediaIndex}
                onChangeIndex={setCurrentMediaIndex}
            />
        </div>
    );
};

export default CreateMessageInput;