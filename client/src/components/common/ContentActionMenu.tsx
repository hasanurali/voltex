import { useState } from "react";
import { createPortal } from "react-dom";
import { EllipsisVertical, Trash2, type LucideIcon } from "lucide-react";
import ActionMenu from "./ActionMenu";
import ActionMenuItem from "./ActionMenuItem";
import ConfirmDialog from "./ConfirmDialog";

interface ExtraMenuItem {
    icon: LucideIcon;
    label: string;
    onClick: () => void;
};

interface ContentActionMenuProps {
    triggerLabel: string;
    menuClassName?: string;
    title: string;
    description: string;
    onDelete: () => void;
    extraItems?: ExtraMenuItem[];
};

const ContentActionMenu = ({ triggerLabel, menuClassName = "top-3 right-3 w-36", title, description, onDelete, extraItems = [] }: ContentActionMenuProps) => {

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    return (
        <>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(true);
                }}
                type="button"
                aria-label={triggerLabel}
                aria-haspopup="true"
                className="cursor-pointer z-20"
            >
                <EllipsisVertical aria-hidden="true" color="gray" size={20} />
            </button>

            <ActionMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} className={menuClassName}>
                {
                    extraItems.map(({ icon, label, onClick }) => (
                        <ActionMenuItem
                            key={label}
                            icon={icon}
                            label={label}
                            onClick={() => {
                                setIsMenuOpen(false);
                                onClick();
                            }}
                        />
                    ))
                }
                <ActionMenuItem
                    icon={Trash2}
                    label="Delete"
                    variant="danger"
                    onClick={() => {
                        setIsMenuOpen(false);
                        setIsDialogOpen(true);
                    }}
                />
            </ActionMenu>

            {
                createPortal(
                    <ConfirmDialog
                        isOpen={isDialogOpen}
                        title={title}
                        description={description}
                        confirmLabel="Delete"
                        cancelLabel="Cancel"
                        onConfirm={() => {
                            onDelete();
                            setIsDialogOpen(false);
                        }}
                        onCancel={() => setIsDialogOpen(false)}
                    />,
                    document.body
                )
            }
        </>
    );
};

export default ContentActionMenu;