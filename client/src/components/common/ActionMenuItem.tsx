import type { LucideIcon } from "lucide-react";

interface ActionMenuItemProps {
    icon: LucideIcon;
    label: string;
    onClick: () => void;
    variant?: "default" | "danger";
};

const variantClasses = {
    default: "text-secondary-800 hover:bg-sky-50 hover:text-sky-700 focus-visible:bg-sky-50",
    danger: "text-red-600 hover:bg-red-50 hover:text-red-800 focus-visible:bg-red-50"
};

const ActionMenuItem = ({ icon: Icon, label, onClick, variant = "default" }: ActionMenuItemProps) => {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex w-full cursor-pointer items-center gap-2 border-t border-secondary-100 px-3 py-2 text-left text-sm transition-colors first:border-t-0 focus-visible:outline-none ${variantClasses[variant]}`}
        >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
        </button>
    );
};

export default ActionMenuItem;