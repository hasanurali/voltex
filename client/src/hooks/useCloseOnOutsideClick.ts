import { useEffect } from 'react';

export const useCloseOnOutsideClick = (isOpen: boolean, onClose: () => void) => {

    useEffect(() => {

        if (!isOpen) {
            return;
        };

        window.addEventListener('click', onClose);

        return () => {
            window.removeEventListener('click', onClose);
        };
    }, [isOpen, onClose]);
};