import { useEffect, useRef, type KeyboardEvent } from "react";

export const useModalFocus = <T extends HTMLElement>(onClose: () => void, isOpen = true) => {

  const ref = useRef<T>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    };

    const previouslyFocused = document.activeElement as HTMLElement | null;
    ref.current?.focus();

    return () => {
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    }
  };

  return { ref, onKeyDown, tabIndex: -1 };
};