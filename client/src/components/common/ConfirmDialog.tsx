import { useId } from 'react';
import Button from './Button';
import { useModalFocus } from '@/hooks';


interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
};


const ConfirmDialog = ({ isOpen, title, description, confirmLabel, cancelLabel = 'Cancel', onConfirm, onCancel }: ConfirmDialogProps) => {

    const titleId = useId();
    const descriptionId = useId();
    const dialogProps = useModalFocus<HTMLDivElement>(onCancel, isOpen);

    if (!isOpen) {
        return null;
    };

    return (
        <div
            onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
            onClick={(e) => e.stopPropagation()}
            role='presentation'
            className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4'
        >
            <div
                {...dialogProps}
                role='dialog'
                aria-modal='true'
                className='w-full max-w-90 rounded-2xl bg-white p-6 shadow-xl outline-none'
            >

                <h2 id={titleId} className='text-xl font-bold text-neutral-950'>{title}</h2>
                <p id={descriptionId} className='mt-3 text-base leading-6 text-secondary-400'>{description}</p>

                <div className='mt-6 flex flex-col gap-3'>
                    <Button
                        onClick={(e) => {
                            e.stopPropagation();
                            onConfirm();
                        }}
                        type='button'
                        className='h-12 w-full rounded-full! cursor-pointer bg-primary-950 text-white hover:bg-primary-800 focus-ring'
                    >
                        {confirmLabel}
                    </Button>

                    <Button
                        onClick={(e) => {
                            e.stopPropagation();
                            onCancel();
                        }}
                        type='button'
                        variant='outline'
                        className='h-12 w-full rounded-full! cursor-pointer border-border bg-white hover:bg-neutral-50 focus-ring'
                    >
                        {cancelLabel}
                    </Button>
                </div>

            </div>
        </div >
    );
};

export default ConfirmDialog;