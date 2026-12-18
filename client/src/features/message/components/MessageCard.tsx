import React, { useCallback, useRef, useState } from "react";
import { CheckCheck, ChevronDown, Trash2 } from "lucide-react";
import { ImageWithSkeleton, MediaViewer } from "@/components/media";
import type { Message } from "../types";
import { timeConverter } from "@/utils";
import { ActionMenu, ActionMenuItem, ConfirmDialog } from "@/components";
import { useDeleteMessage } from "../hooks/useDeleteMessage";

interface MessageCardProps {
    message: Message;
    isLatest: boolean;
    isListFocused: boolean;
    isOwnMessage: boolean;
    setPreviousMessagesLength: () => void;
    deleteMessage?: (messageId: string) => void;
    ref?: React.Ref<HTMLDivElement>;
};

const MessageCard = ({ message, isLatest, isListFocused, isOwnMessage, setPreviousMessagesLength, deleteMessage, ref }: MessageCardProps) => {

    const [currentMediaIndex, setCurrentMediaIndex] = useState<number | null>(null);
    const [isDeleteMenuOpen, setIsDeleteMenuOpen] = useState(false);
    const [isDeleteMessageModelOpen, setIsDeleteMessageModelOpen] = useState(false);
    const [isActive, setIsActive] = useState(false);

    const timerRef = useRef<number | null>(null);

    const { _id, content, conversation, media = [], createdAt, isSeen } = message;

    const previewMedia = media[0];
    const additionalMediaCount = media.length - 1;
    const messageMedia = media[0]?.mediaType === 'image' ? media : [];

    const { mutate: deleteMessageMutate } = useDeleteMessage(conversation, !!deleteMessage);
    const handleDeleteMessage = () => {

        setPreviousMessagesLength();

        if (deleteMessage) {
            deleteMessage(_id);
        };

        deleteMessageMutate(_id);
    };

    const handleTouchStart = useCallback((e: React.TouchEvent) => {

        if (!isOwnMessage) {
            return;
        };

        const timer = timerRef.current;
        if (timer) {
            clearTimeout(timer);
        };

        timerRef.current = setTimeout(() => {

            const targetElement = e.target as HTMLElement;
            const selection = window.getSelection();

            const hasSelectedText = selection && selection.toString().trim().length > 0;

            if (!targetElement.closest('p') || !hasSelectedText) {
                setIsDeleteMenuOpen(true);
            };
        }, 800);
    }, [isOwnMessage]);

    const handleTouchEnd = useCallback(() => {
        if (timerRef.current && isOwnMessage) {
            clearTimeout(timerRef.current);
        };
    }, [isOwnMessage]);

    return (
        <>
            <div ref={ref} className={`flex w-full max-w-full ${isOwnMessage ? 'justify-end' : 'justify-start'} px-1`}>
                <div className={`flex min-w-0 max-w-[min(430px,calc(100%-44px))] flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                    <div
                        tabIndex={isActive || (isLatest && !isListFocused) ? 0 : -1}
                        role="group"
                        data-message-card
                        onFocus={() => setIsActive(true)}
                        onBlur={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                                setIsActive(false);
                            };
                        }}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                        onTouchMove={handleTouchEnd}
                        className={`${(isOwnMessage && !isDeleteMenuOpen) ? 'group' : ''} min-w-24 rounded-2xl px-1.5 pt-1.5 pb-1 shadow-sm ${isOwnMessage ? 'rounded-br-sm border border-blue-200 bg-blue-100' : 'rounded-bl-sm border border-neutral-200 bg-neutral-100'} focus-ring focus:outline-offset-0!`}
                    >

                        {/* Media Attachments */}
                        {
                            previewMedia && (
                                <div className={`relative aspect-square w-60 max-w-full overflow-hidden rounded-xl bg-neutral-200`}>
                                    {previewMedia.mediaType === 'image' ? (
                                        <button
                                            tabIndex={isActive ? 0 : -1}
                                            onClick={() => setCurrentMediaIndex(0)}
                                            type="button"
                                            aria-label={
                                                additionalMediaCount > 0 ?
                                                    `Open message attachments, ${additionalMediaCount} more`
                                                    :
                                                    'Open message attachment'
                                            }
                                            className="group/media relative block h-full w-full cursor-zoom-in"
                                        >
                                            <ImageWithSkeleton
                                                src={previewMedia.url}
                                                alt="Message attachment"
                                                className="h-full w-full object-cover"
                                                containerClassName="h-full w-full"
                                            />
                                            {additionalMediaCount > 0 && (
                                                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-2xl font-semibold text-white">
                                                    +{additionalMediaCount}
                                                </span>
                                            )}

                                            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl opacity-0 ring-3 ring-inset ring-black group-focus-visible/media:opacity-100" />
                                        </button>
                                    ) : (
                                        // a11y: user-uploaded video, no caption file exists
                                        // eslint-disable-next-line jsx-a11y/media-has-caption
                                        <video
                                            tabIndex={isActive ? 0 : -1}
                                            src={previewMedia.url}
                                            aria-label="Message video attachment"
                                            controls
                                            className="h-full w-full object-cover focus:outline-none"
                                        />
                                    )}
                                </div>
                            )
                        }

                        {/* Content, Time and seened info */}
                        <div className={`flex items-end gap-3 ${previewMedia ? 'px-2 pt-2 pb-1' : 'px-2 pt-1.5 pb-1'}`}>
                            <p className={`min-w-0 flex-1 wrap-anywhere whitespace-pre-wrap text-sm leading-5 ${isOwnMessage ? 'text-blue-950' : 'text-secondary-900'}`}>
                                {content}
                            </p>
                            <time
                                dateTime={createdAt}
                                className="ml-auto flex shrink-0 items-center gap-1 self-end whitespace-nowrap text-[11px] leading-4 text-secondary-500 relative"
                            >
                                {timeConverter(createdAt)}
                                <span className={`hidden ${isOwnMessage ? 'inline' : ''} w-4 h-4`}>
                                    <button
                                        onClick={() => setIsDeleteMenuOpen(true)}
                                        type="button"
                                        aria-label="delete dropdown menu"
                                        className="hidden group-hover:block group-focus-within:block cursor-pointer focus-ring"
                                    >
                                        <ChevronDown aria-hidden="true" className="h-4 w-4" />
                                    </button>
                                    {isOwnMessage && (
                                        <>
                                            {isSeen
                                                ? <CheckCheck aria-label="Seen" className="h-3.5 w-3.5 text-sky-500 group-hover:hidden group-focus-within:hidden" />
                                                : <CheckCheck aria-label="Sent" className="h-3.5 w-3.5 group-hover:hidden group-focus-within:hidden" />}
                                        </>
                                    )}
                                </span>

                                {/* Delete message menu */}
                                <ActionMenu isOpen={isOwnMessage && isDeleteMenuOpen} onClose={() => setIsDeleteMenuOpen(false)} className="-top-5 right-0 w-30">
                                    <ActionMenuItem
                                        icon={Trash2}
                                        label="Delete"
                                        variant="danger"
                                        onClick={() => {
                                            setIsDeleteMenuOpen(false);
                                            setIsDeleteMessageModelOpen(true);
                                        }}
                                    />
                                </ActionMenu>
                            </time>
                        </div>
                    </div>
                </div>

                {/* Full-screen image section */}
                <MediaViewer
                    media={messageMedia}
                    currentIndex={currentMediaIndex}
                    onChangeIndex={setCurrentMediaIndex}
                />
            </div>

            {/* Confirm message delete model */}
            <ConfirmDialog
                isOpen={isDeleteMessageModelOpen}
                title="Delete this message?"
                description="This action can't be undone. Are you sure you want to delete this message?"
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={() => {
                    handleDeleteMessage();
                    setIsDeleteMessageModelOpen(false);
                }}
                onCancel={() => setIsDeleteMessageModelOpen(false)}
            />
        </>
    )
};

export default MessageCard;