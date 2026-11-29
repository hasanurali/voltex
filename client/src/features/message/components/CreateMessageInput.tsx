import { PlusCircle, SendHorizontal, Smile } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { fieldApiError } from '@/utils';
import { useForm } from 'react-hook-form';
import { createMessageSchema, type CreateMessageFormValues } from '../schemas/messageSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateMessage } from '../hooks/useCreateMessage';
import { uploadMediaFiles } from '@/lib';
import type { CreateMessagePayload, PayloadMedia, TemporaryMessage } from '../types';
import { useQueryClient } from '@tanstack/react-query';
import { messageKeys } from '../api/messageKeys';
import { conversationKeys } from '@/features/conversation';
import { createPortal } from 'react-dom';
import type { EmojiClickData } from 'emoji-picker-react';
import { useTypingEmitter } from '@/features/socket';
import { useCloseOnOutsideClick, useEmojiPickerPosition } from '@/hooks';
import { EmojiPickerItem } from '@/components';
import { useMessageMedia } from '../hooks/useMessageMedia';
import MessageMediaPreview from './MessageMediaPreview';

type CreateMessageInputProps = {
    createId: string;
    createIdType: 'conversation' | 'participant';
    setMessage: (key: string, val: TemporaryMessage) => void,
    setProgress: (key: string, cb: (progress: number[]) => number[]) => void,
    className?: string;
};

const maxHeight = 160;

const CreateMessageInput = ({ createId, createIdType, setMessage, setProgress, className = '' }: CreateMessageInputProps) => {

    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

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

    const { messageMediaFiles, mediaInputRef, handleMedia, removeMedia, clearAllMedia, resetMediaFiles } = useMessageMedia();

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
        resetMediaFiles();

        try {

            const medias: PayloadMedia[] = await uploadMediaFiles(teporaryMediaFiles, (i, percent) => {
                setProgress(key, (currentProgress) => {
                    return currentProgress.map((value, fileIndex) => fileIndex === i ? percent : value);
                });
            });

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

    const closeEmojiPicker = useCallback(() => setIsEmojiPickerOpen(false), []);
    useCloseOnOutsideClick(isEmojiPickerOpen, closeEmojiPicker);

    const emojiPickerPosition = useEmojiPickerPosition(isEmojiPickerOpen, emojiButtonRef);

    return (
        <div className={`mx-auto w-full min-w-0 max-w-3xl rounded-2xl border border-neutral-200 bg-white p-2 shadow-sm transition duration-200 focus-within:border-secondary-400 focus-within:ring-2 focus-within:ring-secondary-100/70 ${className}`}>

            <MessageMediaPreview
                mediaFiles={messageMediaFiles}
                onRemove={removeMedia}
                onClear={clearAllMedia}
            />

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
        </div>
    );
};

export default CreateMessageInput;