import { useEffect, useRef, type KeyboardEvent } from "react";

export const useModalFocus = <T extends HTMLElement>(onClose: () => void, isOpen = true) => {

  const ref = useRef<T>(null);

  useEffect(() => {

    if (!isOpen) {
      return;
    };

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const inerted: HTMLElement[] = [];
    let node: HTMLElement | null = ref.current;

    while (node && node !== document.body) {

      const parent: HTMLElement | null = node.parentElement;
      if (!parent) {
        break;
      };

      for (const sibling of Array.from(parent.children)) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.hasAttribute("inert")) {
          sibling.setAttribute("inert", "");
          inerted.push(sibling);
        };
      };

      node = parent;
    };

    ref.current?.focus();

    return () => {
      inerted.forEach((elm) => elm.removeAttribute("inert"));
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    };
  };

  return { ref, onKeyDown, tabIndex: -1 };
};