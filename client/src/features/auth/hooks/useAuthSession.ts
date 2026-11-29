import { useEffect } from "react";
import { getSessionItem, setSessionItem } from "@/utils";

export const useAuthSession = <T extends Record<string, unknown>>(storageKey: string, debouncedValues: T, onRestore: (savedValues: T) => void) => {

    useEffect(() => {
        const hasValues = Object.values(debouncedValues).some(Boolean);
        if (hasValues) {
            setSessionItem<T>(storageKey, debouncedValues);
        };
    }, [storageKey, debouncedValues]);

    useEffect(() => {
        const savedValue = getSessionItem<T>(storageKey);
        if (savedValue) {
            onRestore(savedValue);
        };
    }, [storageKey, onRestore]);
};