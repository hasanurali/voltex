import { useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface SlidingSidebarShellProps {
    title: string;
    subtitle?: string;
    closeLabel: string;
    isClosing?: boolean;
    onClose?: () => void;
    headerExtra?: ReactNode;
    children: ReactNode;
};

const SlidingSidebarShell = ({ title, subtitle, closeLabel, isClosing = false, onClose, headerExtra, children }: SlidingSidebarShellProps) => {

    const [isEntering, setIsEntering] = useState(true);

    useEffect(() => {

        const frame = requestAnimationFrame(() => setIsEntering(false));

        return () => {
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <aside className={`${(isClosing || isEntering) ? 'translate-x-full' : 'translate-x-0'} flex h-full w-full max-w-md flex-col overflow-hidden border-l border-neutral-200 bg-white shadow-xl transition-transform duration-300 ease-out motion-reduce:translate-x-0 motion-reduce:transition-none`}>
            <header className='border-b border-neutral-100 px-5 py-4'>
                <div className='flex items-start justify-between'>
                    <div>
                        <h2 className='text-lg font-bold text-neutral-950'>{title}</h2>
                        {subtitle && <p className='text-xs font-medium text-secondary-400'>{subtitle}</p>}
                    </div>
                    {
                        onClose && <button onClick={onClose} type='button' aria-label={closeLabel} className='cursor-pointer rounded-full p-2 text-secondary-400 transition-colors hover:bg-neutral-100 hover:text-neutral-950'>
                            <X size={18} />
                        </button>
                    }
                </div>

                {headerExtra}
            </header>

            <div className='min-h-0 flex-1 overflow-y-auto p-3'>
                {children}
            </div>
        </aside>
    );
};

export default SlidingSidebarShell;