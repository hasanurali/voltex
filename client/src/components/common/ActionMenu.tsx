import type { ReactNode } from "react";
import { createPortal } from "react-dom";

interface ActionMenuProps {
    isOpen: boolean;
    onClose: () => void;
    className?: string;
    children: ReactNode;
};

const ActionMenu = ({ isOpen, onClose, className = "", children }: ActionMenuProps) => {

    if (!isOpen) {
        return null;
    };

    return (
        <>
            <div onClick={(e) => e.stopPropagation()} role="presentation" className={`absolute z-20 flex h-fit flex-col overflow-hidden rounded-md border border-secondary-100 bg-white shadow-2xl ${className}`}>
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