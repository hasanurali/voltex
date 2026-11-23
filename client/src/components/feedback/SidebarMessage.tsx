interface SidebarMessageProps {
    isVisible: boolean;
    children: React.ReactNode;
    variant?: 'default' | 'error';
};

const SidebarMessage = ({ isVisible, children, variant = 'default' }: SidebarMessageProps) => {

    if (!isVisible) {
        return null;
    };

    return (
        <p className={`px-3 py-8 text-center text-sm ${variant === 'error' ? 'text-danger' : 'text-secondary-400'}`}>
            {children}
        </p>
    )
};

export default SidebarMessage;