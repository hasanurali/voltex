import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useModalFocus } from "@/hooks";

interface ViewerMedia {
    url: string;
    mediaType: string;
};

interface MediaViewerProps {
    media: ViewerMedia[];
    currentIndex: number | null;
    onChangeIndex: (index: number | null) => void;
};

const MediaViewer = ({ media, currentIndex, onChangeIndex }: MediaViewerProps) => {

    const isImages = media[0]?.mediaType === 'image';
    const isOpen = currentIndex !== null && isImages && !!media[currentIndex];
    const close = () => onChangeIndex(null);

    const dialogProps = useModalFocus<HTMLDivElement>(close, isOpen);

    useEffect(() => {
        if (currentIndex === null || !isImages || media.length === 0) {
            return;
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") {
                onChangeIndex((currentIndex - 1 + media.length) % media.length);
            }
            else if (e.key === "ArrowRight") {
                onChangeIndex((currentIndex + 1) % media.length);
            };
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [currentIndex, isImages, media, onChangeIndex]);

    if (currentIndex === null || !isImages || !media[currentIndex]) {
        return null;
    };

    const currentMedia = media[currentIndex];
    const isImage = currentMedia.mediaType === "image";
    const hasMultiple = media.length > 1;

    const showPrevious = () => onChangeIndex((currentIndex - 1 + media.length) % media.length);
    const showNext = () => onChangeIndex((currentIndex + 1) % media.length);

    return createPortal(
        <div
            {...dialogProps}
            role="dialog"
            aria-modal="true"
            aria-label="Post media viewer"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4 outline-none"
        >

            <div role="presentation" onClick={close} className="absolute inset-0" />

            <button
                onClick={close}
                type="button"
                aria-label="Close media viewer"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
            >
                <X aria-hidden="true" className="h-5 w-5" />
            </button>
            {
                isImage && hasMultiple && (
                    <button
                        type="button"
                        onClick={showPrevious}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6 sm:h-12 sm:w-12"
                    >
                        <ChevronLeft aria-hidden="true" className="h-6 w-6" />
                    </button>
                )
            }
            <div className="relative flex h-[min(72vh,760px)] w-[min(92vw,1100px)] items-center justify-center">
                <img src={currentMedia.url} alt={`Post media ${currentIndex + 1}`} className="max-h-full max-w-full object-contain" />
            </div>
            {
                isImage && hasMultiple && (
                    <button
                        type="button"
                        onClick={showNext}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6 sm:h-12 sm:w-12"
                    >
                        <ChevronRight aria-hidden="true" className="h-6 w-6" />
                    </button>
                )
            }
            {
                isImage && (
                    <>
                        {
                            hasMultiple && (
                                <div className="relative mt-4 flex max-w-full items-center gap-2 overflow-x-auto px-2">
                                    {
                                        media.map(({ url }, i) => (
                                            <button
                                                key={`${url}-${i}`}
                                                onClick={() => onChangeIndex(i)}
                                                type="button"
                                                aria-label={`Show image ${i + 1} of ${media.length}`}
                                                aria-current={currentIndex === i}
                                                className={`relative h-12 w-12 shrink-0 overflow-hidden rounded border-2 bg-neutral-800 sm:h-14 sm:w-14 ${currentIndex === i ? "border-white" : "border-transparent opacity-60 hover:opacity-100"}`}
                                            >
                                                <img src={url} alt="" className="h-full w-full object-cover" />
                                            </button>
                                        ))
                                    }
                                </div>
                            )
                        }
                        <p className="relative mt-2 text-xs text-white/70">{currentIndex + 1} / {media.length}</p>
                    </>
                )
            }
        </div>,
        document.body
    );
};

export default MediaViewer;