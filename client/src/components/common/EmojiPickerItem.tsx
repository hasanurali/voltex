import EmojiPicker, { type EmojiClickData } from 'emoji-picker-react';

interface EmojiPickerItemProps {
    onAddEmoji: (emojiData: EmojiClickData) => void;
    width: number
    top: number,
    left: number;
};

const EmojiPickerItem = ({ onAddEmoji, width, top, left }: EmojiPickerItemProps) => {
    return (
        <div
            onClick={(e) => e.stopPropagation()}
            style={{
                position: 'fixed',
                top: top,
                left: left,
                width: width,
                zIndex: 1000,
            }}
            role='presentation'
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_18px_40px_rgba(15,23,42,0.18)] ring-1 ring-black/5"
        >
            <EmojiPicker
                onEmojiClick={onAddEmoji}
                width={width}
                height={340}
                searchPlaceHolder="Search emoji"
                previewConfig={{ showPreview: false }}
            />
        </div>
    )
};

export default EmojiPickerItem;