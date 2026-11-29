import { useCallback, useEffect, useRef } from "react";

export const useObjectUrlManager = () => {

    const urlsRef = useRef(new Set<string>());

    const createUrl = useCallback((file: File | Blob) => {

        const url = URL.createObjectURL(file);
        urlsRef.current.add(url);

        return url;
    }, []);

    const revokeUrl = useCallback((url: string) => {

        const urls = urlsRef.current;

        if (!urls.has(url)) {
            return;
        };

        URL.revokeObjectURL(url);
        urls.delete(url);
    }, []);

    useEffect(() => {
        const urls = urlsRef.current;

        return () => {
            urls.forEach(url => URL.revokeObjectURL(url));
            urls.clear();
        };
    }, []);

    return { createUrl, revokeUrl };
};