import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

interface ActionMenuProps {
    isOpen: boolean;
    onClose: () => void;
    className?: string;
    children: ReactNode;
};

const ActionMenu = ({ isOpen, onClose, className = "", children }: ActionMenuProps) => {

    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

        if (!isOpen) {
            return;
        };

        const previouslyFocused = document.activeElement as HTMLElement | null;
        menuRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

        return () => {
            previouslyFocused?.focus();
        };
    }, [isOpen]);

    const handleKeyDown = (e: KeyboardEvent) => {

        if (e.key === "Escape") {
            e.stopPropagation();
            onClose();
            return;
        };

        if (e.key !== "Tab") {
            return;
        };

        const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
        if (items.length === 0) {
            return;
        };

        const first = items[0];
        const last = items[items.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        };
    };

    if (!isOpen) {
        return null;
    };

    return (
        <>
            <div
                ref={menuRef}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                role="presentation"
                className={`absolute z-20 flex h-fit flex-col overflow-hidden rounded-md border border-secondary-100 bg-white shadow-2xl ${className}`}
            >
                {children}
            </div>

            {
                createPortal(
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                        }}
                        aria-hidden="true"
                        className="fixed inset-0 z-10 bg-transparent"
                    />,
                    document.body
                )
            }
        </>
    );
};

export default ActionMenu;