import { ImageWithSkeleton } from "@/components/media";
import { numberConverter, timeConverter } from "@/utils";
import { ChevronDown, ChevronUp, Heart, MessageSquare, Pencil } from "lucide-react";
import { useState } from "react";
import CommentForm from "./CommentForm";
import type { Comment } from "../types";
import { useFetchCommentReplies } from "../hooks/useFetchCommentReplies";
import Line from "./Line";
import Curve from "./Curve";
import { ContentActionMenu } from "@/components";
import { useDeleteComment } from "../hooks/useDeleteComment";
import { useNavigateToProfile, useReactionToggle } from "@/hooks";
import { useAuthStore } from "@/store";

interface CommentCardProps {
    comment: Comment;
};

const CommentCard = ({ comment }: CommentCardProps) => {

    const [isReply, setIsReply] = useState(false);
    const [areRepliesExpanded, setAreRepliesExpanded] = useState(false);
    const [isEditComment, setIsEditComment] = useState(false);

    const navigateToProfile = useNavigateToProfile();

    const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isPending: isFetchCommentPending } = useFetchCommentReplies(comment._id, 10, areRepliesExpanded);
    const replies = data ?? [];

    const handleNavigateToProfile = () => {
        navigateToProfile(comment.author.username);
    };

    const { mutate: deleteCommentMutate } = useDeleteComment(comment.post, comment.repliesCount, comment.parentComment);
    const handleDeleteComment = () => {
        deleteCommentMutate(comment._id);
    };

    const { createReactionMutate, removeReactionMutate } = useReactionToggle({ targetType: 'comment', targetId: comment._id });
    const handleReaction = () => {

        if (comment.hasReacted) {
            removeReactionMutate();
        }
        else {
            createReactionMutate();
        };
    };

    const isOwnComment = useAuthStore((state) => !!state.auth && state.auth.user._id === comment.author._id);

    return (
        <article className="relative flex gap-3 py-3">

            {/* Avatar */}
            <div className={`${comment.depth >= 1 ? 'w-8' : 'w-10'} relative flex shrink-0 flex-col items-start gap-1.75 pb-9`}>
                <button
                    onClick={handleNavigateToProfile}
                    type="button"
                    aria-label={`View ${comment.author.displayName}'s profile`}
                    className="block shrink-0 cursor-pointer rounded-full focus-ring"
                >
                    <ImageWithSkeleton
                        src={comment.author.avatar}
                        alt=""
                        className="h-full w-full rounded-full object-cover"
                        containerClassName={`${comment.depth > 0 ? 'h-8 w-8' : 'h-10 w-10'} rounded-full shrink-0`}
                    />
                </button>
                {
                    (comment.repliesCount > 0 && areRepliesExpanded) && <Line aria-hidden="true" className="mx-auto" />
                }
                {
                    comment.depth > 0 && <Curve aria-hidden="true" className={`absolute -left-8 -top-0.5 ${comment.depth > 1 && 'w-5.5! -left-7!'}`} />
                }
            </div>

            {/* Main content section */}
            <div className="min-w-0 flex-1">

                {/* Author info and content */}
                <div className="rounded-xl sm:rounded-2xl bg-white px-2 py-1.5 sm:px-4 sm:py-3 ring-1 ring-secondary-200/70 relative">
                    <div className="min-w-0 flex justify-between">
                        <div className="flex flex-wrap  items-center gap-x-2">
                            <button
                                type="button"
                                onClick={handleNavigateToProfile}
                                className="max-w-full truncate text-left text-sm font-semibold text-secondary-900 hover:underline"
                            >
                                {comment.author.displayName}
                            </button>

                            <div className="flex gap-1">
                                <span className="truncate text-xs text-secondary-500">@{comment.author.username}</span>
                                <span aria-hidden="true" className="text-xs text-secondary-400">·</span>
                                <time
                                    dateTime={comment.createdAt}
                                    title={new Date(comment.createdAt).toLocaleString()}
                                    className="text-xs text-secondary-500"
                                >
                                    {timeConverter(comment.createdAt)}
                                </time>
                            </div>
                        </div>

                        {
                            (isOwnComment && !isEditComment) && (
                                <ContentActionMenu
                                    triggerLabel="Comment options"
                                    title="Delete this comment?"
                                    description="This action can't be undone. Are you sure you want to delete this comment?"
                                    onDelete={handleDeleteComment}
                                    extraItems={[{ icon: Pencil, label: "Edit", onClick: () => setIsEditComment(true) }]}
                                />
                            )
                        }
                    </div>

                    {/* Edit form and content */}
                    <div className="mt-2">
                        {
                            isEditComment ?
                                <CommentForm commentUpdateData={{ content: comment.content, commentId: comment._id }} onClose={() => setIsEditComment(false)} />
                                :
                                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-secondary-800">
                                    {comment.content}
                                </p>
                        }
                    </div>
                </div>

                {/* Bottom action buttons */}
                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 pl-2 text-xs text-secondary-500">
                    <button
                        onClick={handleReaction}
                        type="button"
                        aria-label={`${comment.hasReacted ? "Unlike" : "Like"}`}
                        className={`inline-flex items-center gap-1.5 rounded-full transition hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 ${comment.hasReacted ? "font-medium text-rose-600" : ""} cursor-pointer`}
                    >
                        <Heart aria-hidden="true" className={`h-4 w-4 ${comment.hasReacted ? "fill-rose-500 text-rose-500" : ""}`} />
                        {numberConverter(comment.likesCount)}
                    </button>

                    <button
                        type="button"
                        aria-expanded={isReply}
                        onClick={() => setIsReply((open) => !open)}
                        className="inline-flex items-center gap-1.5 rounded-full font-medium text-secondary-600 transition hover:text-[#1D9BF0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 cursor-pointer"
                    >
                        <MessageSquare aria-hidden="true" className="h-4 w-4" />
                        {isReply ? "Cancel" : "Reply"}
                    </button>

                    {
                        comment.repliesCount > 0 && !areRepliesExpanded && (
                            <button
                                onClick={() => setAreRepliesExpanded((expanded) => !expanded)}
                                type="button"
                                aria-expanded="false"
                                className="inline-flex items-center gap-1.5 rounded-full font-medium text-primary-800 transition hover:text-primary-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 cursor-pointer"
                            >
                                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                                {`${numberConverter(comment.repliesCount)} replies`}
                            </button>
                        )
                    }
                </div>

                {/* Add Reply input */}
                {
                    isReply && (
                        <div className="mt-3">
                            <CommentForm
                                postId={comment.post}
                                parentComment={comment._id}
                                onClose={() => setIsReply(false)}
                            />
                        </div>
                    )
                }

                {/* Comment replies fetching section */}
                {
                    areRepliesExpanded && (
                        <div id={`comment-replies-${comment._id}`} className="relative mt-1">
                            {
                                isFetchCommentPending && (
                                    <p className="py-3 text-sm text-secondary-500">Loading replies...</p>
                                )
                            }
                            {
                                replies.map((reply) => (
                                    <CommentCard key={reply._id} comment={reply} />
                                ))
                            }
                            {
                                hasNextPage && (
                                    <button
                                        type="button"
                                        onClick={() => void fetchNextPage()}
                                        disabled={isFetchingNextPage}
                                        className={`my-2 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-primary-800 transition hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 disabled:cursor-wait disabled:opacity-60 ${!isFetchingNextPage && 'cursor-pointer'}`}
                                    >
                                        {isFetchingNextPage ? "Loading more replies..." : "Show more replies"}
                                    </button>
                                )
                            }
                            {
                                comment.repliesCount > 0 && (
                                    <div className="relative mt-5 flex min-h-9 items-center">
                                        <button
                                            type="button"
                                            onClick={() => setAreRepliesExpanded(false)}
                                            className="relative z-10 inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-primary-800 transition hover:text-primary-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 cursor-pointer"
                                        >
                                            Hide replies
                                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                                            <Curve className={`absolute -left-8 -top-0.5 ${comment.depth > 0 && 'w-5.5! -left-7!'}`} />
                                        </button>
                                    </div>
                                )
                            }
                        </div>
                    )}
            </div>
        </article>
    );
};

export default CommentCard;