import { useEffect, useState, type RefObject } from 'react';

interface EmojiPickerPosition {
    top: number;
    left: number;
    width: number;
};

const PICKER_HEIGHT = 340;
const PICKER_MAX_WIDTH = 350;
const SCREEN_MARGIN = 12;

export const useEmojiPickerPosition = (isOpen: boolean, buttonRef: RefObject<HTMLElement | null>) => {

    const [position, setPosition] = useState<EmojiPickerPosition | null>(null);

    useEffect(() => {

        if (!isOpen) {
            return;
        };

        const updatePosition = () => {

            const button = buttonRef.current;
            if (!button) {
                return;
            };

            const rect = button.getBoundingClientRect();
            const width = Math.min(PICKER_MAX_WIDTH, Math.max(0, window.innerWidth - SCREEN_MARGIN * 2));
            const left = Math.max(SCREEN_MARGIN, Math.min(rect.left, window.innerWidth - width - SCREEN_MARGIN));
            const belowTop = rect.bottom + 8;
            const top = belowTop + PICKER_HEIGHT <= window.innerHeight - SCREEN_MARGIN ?
                belowTop
                :
                Math.max(SCREEN_MARGIN, rect.top - PICKER_HEIGHT - 8);

            setPosition({ top, left, width });
        };

        updatePosition();
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        return () => {
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [isOpen, buttonRef]);

    return isOpen ? position : null;
};