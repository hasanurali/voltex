import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { type EmojiClickData } from 'emoji-picker-react';
import { CircleAlert, Globe2, Image as ImageIcon, LoaderCircle, Smile, UsersRound, Video } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore, usePostStore } from '@/store';
import { EditorContent, useEditor } from '@tiptap/react';
import starterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { createPostSchema, type CreatePostFormValues } from '../schemas/postSchema';
import type { CreatePostPayload, MediaPayloadItem } from '../types';
import { useCreatePost } from '../hooks/useCreatePost';
import { useUpdatePost } from '../hooks/useUpdatePost';
import { fieldApiError, filterDirtyInputs } from '@/utils';
import { usePostDetails } from '../hooks/usePostDetails';
import { ImageWithSkeleton } from '@/components/media';
import { useCloseOnOutsideClick, useEmojiPickerPosition } from '@/hooks';
import { EmojiPickerItem } from '@/components';
import { uploadMediaFiles } from '@/lib';
import { usePostMedia } from '../hooks/usePostMedia';
import PostMediaPreview from './PostMediaPreview';
import PostUploadProgress from './PostUploadProgress';
import { HashtagHighlight, preventEditorDragDrop } from '../utils/postEditorExtensions';
import { parsePostContent } from '../utils/parsePostContent';

interface PostCreateSectionProps {
    isModelOpen?: boolean;
    setIsModelOpen?: (isModelOpen: boolean) => void;
    updatePostId?: string | null;
    className?: string
};

const PostCreateSection = ({ isModelOpen = false, setIsModelOpen, updatePostId = null, className = '' }: PostCreateSectionProps) => {

    const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgressByFile, setUploadProgressByFile] = useState<number[]>([]);

    const auth = useAuthStore((state) => state.auth);
    const resetPostUpdateData = usePostStore((state) => state.resetPostUpdateData);

    const imageInputRef = useRef<HTMLInputElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);
    const emojiButtonRef = useRef<HTMLButtonElement>(null);

    const { mutateAsync: createPost, isPending: isCreatePending } = useCreatePost();
    const { mutateAsync: updatePost, isPending: isUpdatePending } = useUpdatePost();

    const { handleSubmit, setValue, reset, watch, setError, setValues, formState: { errors } } = useForm<CreatePostFormValues>({
        resolver: zodResolver(createPostSchema),
        defaultValues: {
            content: '',
            media: [],
            visibility: 'public'
        }
    });

    const contentLength = watch('content')?.length ?? 0;
    const visibility = watch('visibility') ?? 'public';

    const { data: updatePostData, isPending: isPostDetailsPending } = usePostDetails(updatePostId ?? "");
    const isFetchingDetails = Boolean(updatePostId && isPostDetailsPending);

    const editor = useEditor({
        extensions: [
            starterKit,
            HashtagHighlight,
            Placeholder.configure({ placeholder: 'What’s happening?', emptyNodeClass: 'post-composer-empty' }),
            Image.configure({ inline: false })
        ],
        editorProps: {
            handleDOMEvents: {
                dragover: preventEditorDragDrop,
                drop: preventEditorDragDrop,
            },
            handleDrop: (view, event) => {
                preventEditorDragDrop(view, event);
            },
            attributes: {
                class: `post-composer-editor ${isModelOpen ? 'min-h-24 sm:min-h-28' : 'min-h-11'} max-h-[50vh] w-full min-w-0 overflow-y-auto border-0 outline-none focus:border-0 focus:outline-none focus:ring-0 [&_img]:my-2 [&_img]:max-h-48 [&_img]:max-w-full [&_img]:rounded-lg`,
                style: 'max-height: 50vh; overflow-y: auto;',
            },
        },
        onUpdate: ({ editor: updatedEditor }) => {
            setValue('content', updatedEditor.getText(), {
                shouldDirty: true,
                shouldValidate: true
            });
        }
    });

    const addEmoji = (emojiData: EmojiClickData) => {
        editor?.chain().focus().insertContent(emojiData.emoji).run();
        setIsEmojiPickerOpen(false);
    };

    const closeEmojiPicker = useCallback(() => setIsEmojiPickerOpen(false), []);
    useCloseOnOutsideClick(isEmojiPickerOpen, closeEmojiPicker);

    const emojiPickerPosition = useEmojiPickerPosition(isEmojiPickerOpen, emojiButtonRef);

    const preventDragDrop = (e: React.DragEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer) {
            e.dataTransfer.dropEffect = 'none';
        };
    };

    const {
        selectedMedia, canRemoveAllMedia, hasExistingMedia, canAddImages, canAddVideo, mediaToUpload,
        addFiles, removeMedia, clearMedia, removeAllMedia, loadExistingMedia
    } = usePostMedia(updatePostId);

    const handleRemoveAllMedia = () => {
        removeAllMedia();
        setValue('media', [], { shouldDirty: true, shouldValidate: true });
    };

    const onSubmit = async (values: CreatePostFormValues) => {

        const { content, hashtags } = parsePostContent(values.content);

        if (!content && selectedMedia.length === 0) {
            toast.error('Write something or add media before posting');
            return;
        };

        setIsUploading(true);
        setUploadProgressByFile(mediaToUpload.map(() => 0));

        try {

            const medias: MediaPayloadItem[] = await uploadMediaFiles(mediaToUpload, (i, percent) => {
                setUploadProgressByFile(progress => {
                    return progress.map((value, fileIndex) => fileIndex === i ? percent : value);
                });
            });

            const payload: CreatePostPayload = {
                ...(content && { content }),
                ...(hashtags.length && { hashtags }),
                visibility: values.visibility ?? 'public',
                ...(medias.length && {
                    media: medias.map(item => ({ ...item, url: item.url.replace('/upload/', '/upload/f_auto,q_auto,vc_h264,w_1280/') }))
                })
            };

            if (updatePostId) {

                const updatePayload: CreatePostPayload = {
                    ...payload,
                    content,
                    hashtags,
                    ...(!medias.length && updatePostData?.media.length && selectedMedia.length === 0 && { media: [] })
                };

                const { media, hashtags: payloadHashtags, ...postContent } = updatePayload;

                const isSameContent = Boolean(updatePostData && !Object.keys(filterDirtyInputs(updatePostData, postContent)).length);
                const isSameHashtags = Boolean(
                    (updatePostData?.hashtags ?? []).length === (payloadHashtags ?? []).length
                    &&
                    !payloadHashtags?.filter((hashtag, i) => (
                        updatePostData?.hashtags
                        &&
                        updatePostData?.hashtags[i] !== hashtag
                    )).length
                );

                if (isSameContent && isSameHashtags && !media) {
                    clearMedia();
                    reset({ content: '', media: [], visibility: 'public' });
                    editor?.commands.clearContent();
                    resetPostUpdateData();
                    return;
                };

                await updatePost({ postId: updatePostId, data: updatePayload });
            } else {
                await createPost(payload);
            };

            clearMedia();
            reset({ content: '', media: [], visibility: 'public' });
            editor?.commands.clearContent();

            if (updatePostId) {
                resetPostUpdateData();
            } else if (setIsModelOpen) {
                setIsModelOpen(false);
            };

            toast.success(updatePostId ? 'Your post has been updated' : 'Your post is live');
        }
        catch (error) {
            fieldApiError(error, setError);
            toast.error(updatePostId ? 'Could not update your post. Please try again' : 'Could not publish your post. Please try again');
        }
        finally {
            setIsUploading(false);
            setUploadProgressByFile([]);
        };
    };

    useEffect(() => {

        if (updatePostId && updatePostData) {

            const { content, media, hashtags, visibility } = updatePostData;

            loadExistingMedia(media);

            const hashtagsAtEnd = (hashtags ?? [])
                .map((hashtag) => hashtag.trim())
                .filter(Boolean)
                .map((hashtag) => hashtag.startsWith('#') ? hashtag : `#${hashtag}`)
                .join(' ');

            const editorContent = [content?.trim(), hashtagsAtEnd].filter(Boolean).join('\n\n');

            setValues({
                content: editorContent,
                media,
                hashtags,
                visibility
            });

            if (editor) {
                editor.commands.setContent({
                    type: 'doc',
                    content: editorContent.split('\n').map((line) => (
                        line ?
                            { type: 'paragraph', content: [{ type: 'text', text: line }] }
                            :
                            { type: 'paragraph' }
                    )),
                }, { emitUpdate: false });
            };
        };
    }, [editor, updatePostId, updatePostData, setValues, loadExistingMedia]);

    if (!editor) {
        return null;
    };

    const isPending = isCreatePending || isUpdatePending;
    const isBusy = isPending || isUploading;
    const isMediaUploading = isUploading && !isPending && selectedMedia.length > 0;

    return (
        <>
            <form
                onSubmit={handleSubmit(onSubmit)}
                onDragOver={preventDragDrop}
                onDrop={preventDragDrop}
                className={`w-full max-w-215 border-b border-gray-200 bg-white p-3 sm:px-5 sm:py-4 font-sans ${className}`}
            >
                <div className="flex min-w-0 gap-3">
                    <ImageWithSkeleton
                        src={auth?.profile.avatar}
                        alt={auth?.user.displayName ?? 'Profile avatar'}
                        containerClassName="h-11 w-11 rounded-full shrink-0"
                        className="h-full w-full object-cover rounded-full"
                    />

                    {/* Editor */}
                    {
                        isFetchingDetails ?
                            <span className="text-sm font-medium text-neutral-400 animate-pulse py-3 pb-20 select-none">
                                Getting your post ready for editing...
                            </span>
                            :
                            <div className="min-w-0 flex-1">
                                <EditorContent editor={editor} />
                                {errors.content?.message && <p className="mt-2 text-sm text-red-600">{errors.content.message}</p>}

                                <PostMediaPreview
                                    selectedMedia={selectedMedia}
                                    showRemoveAll={Boolean(updatePostId && canRemoveAllMedia)}
                                    canRemoveEach={!canRemoveAllMedia}
                                    isBusy={isBusy}
                                    onRemove={removeMedia}
                                    onRemoveAll={handleRemoveAllMedia}
                                />
                            </div>
                    }
                </div>

                {/* Set visibility button */}
                <div className={`mt-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-sky-50 px-2.5 text-sky-700 focus-within:ring-2 focus-within:ring-sky-200 sm:ml-14 ${isBusy ? 'opacity-60' : ''}`}>
                    {
                        visibility === 'public' ?
                            <Globe2 aria-hidden="true" className="pointer-events-none h-4 w-4" />
                            :
                            <UsersRound aria-hidden="true" className="pointer-events-none h-4 w-4" />
                    }
                    <select
                        aria-label="Post audience"
                        value={visibility}
                        disabled={isBusy || isFetchingDetails}
                        onChange={(event) => setValue('visibility', event.currentTarget.value as 'public' | 'followers', { shouldDirty: true, shouldValidate: true })}
                        className="h-full cursor-pointer bg-transparent text-sm font-semibold outline-none disabled:cursor-not-allowed"
                    >
                        <option value="public">Public</option>
                        <option value="followers">Followers</option>
                    </select>
                </div>

                <div className="mt-3 border-t border-gray-100 sm:ml-14" />

                {/* Action buttons section */}
                <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2 sm:ml-14">
                    <div className="flex min-w-0 flex-wrap items-center gap-1">
                        <input ref={imageInputRef} type="file" accept="image/*" multiple disabled={hasExistingMedia || isBusy} className="hidden" onChange={(event) => addFiles(event, 'image')} />
                        <input ref={videoInputRef} type="file" accept="video/*" disabled={hasExistingMedia || isBusy} className="hidden" onChange={(event) => addFiles(event, 'video')} />
                        <button
                            type="button"
                            onClick={() => imageInputRef.current?.click()}
                            disabled={!canAddImages || isBusy || isFetchingDetails}
                            aria-label="Add images"
                            className="rounded-full p-2 text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                            <ImageIcon aria-hidden="true" className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => videoInputRef.current?.click()}
                            disabled={!canAddVideo || isBusy || isFetchingDetails}
                            aria-label="Add video"
                            className="rounded-full p-2 text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                            <Video aria-hidden="true" className="h-5 w-5" />
                        </button>
                        <div>
                            <button
                                ref={emojiButtonRef}
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsEmojiPickerOpen((isOpen) => !isOpen)
                                }}
                                disabled={isBusy || isFetchingDetails}
                                aria-label="Add emoji"
                                className="rounded-full p-2 text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                            >
                                <Smile aria-hidden="true" className="h-5 w-5" />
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
                    </div>

                    <div className="ml-auto flex items-center gap-3">
                        <span className="text-xs tabular-nums text-gray-500" aria-label={`${contentLength} of 2000 characters`}>
                            {contentLength}/2000
                        </span>
                        <button
                            type="submit"
                            disabled={isBusy || isFetchingDetails}
                            className="inline-flex items-center gap-2 rounded-full bg-[#0f1419] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#272c30] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-ring"
                        >
                            {isBusy && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
                            {isPending ?
                                (updatePostData ? 'Updating…' : 'Posting…')
                                :
                                isUploading ?
                                    'Uploading…'
                                    :
                                    (updatePostData ? 'Update' : 'Post')
                            }
                        </button>
                    </div>
                </div>

                {
                    hasExistingMedia && (
                        <div className="mt-3 flex w-full min-w-0 items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800 sm:ml-14 sm:w-auto">
                            <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
                            <p className="min-w-0 flex-1 wrap-break-word text-left">
                                Remove all current media before adding replacements. Adding new media replaces all media on this post.
                            </p>
                        </div>
                    )
                }

                {/* Upload progress bar */}
                {isMediaUploading && (
                    <PostUploadProgress
                        files={mediaToUpload.map(({ file }) => file)}
                        progressByFile={uploadProgressByFile}
                    />
                )}
            </form>
        </>
    );
};

export default PostCreateSection;