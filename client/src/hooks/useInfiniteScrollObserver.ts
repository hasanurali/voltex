import { useEffect, useRef } from 'react';

interface InfiniteScrollOptions {
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => unknown;
};

export const useInfiniteScrollObserver = ({ hasNextPage, isFetchingNextPage, fetchNextPage }: InfiniteScrollOptions) => {

    const targetRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

        const target = targetRef.current;
        if (!target) {
            return;
        };

        const observer = new IntersectionObserver(([entry]) => {

            if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
                fetchNextPage();
            };
        }, { threshold: 0.1 });

        observer.observe(target);

        return () => {
            observer.unobserve(target);
        };
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    return targetRef;
};