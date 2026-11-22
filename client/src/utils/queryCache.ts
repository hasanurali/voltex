import type { QueryClient, QueryKey } from "@tanstack/react-query";

interface WithId {
    _id: string;
};

export const removeInfiniteQueryItem = <TKey extends string, TData extends { pages: Record<TKey, WithId[]>[] }>(oldData: TData | undefined, listKey: TKey, itemId: string): TData | undefined => {

    if (!oldData?.pages) {
        return oldData;
    };

    return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
            ...page,
            [listKey]: page[listKey].filter((item) => item._id !== itemId)
        }))
    } as TData;
};

export const restoreQuerySnapshots = (queryClient: QueryClient, snapshots: [QueryKey, unknown][] | undefined) => {
    snapshots?.forEach(([key, data]) => queryClient.setQueryData(key, data));
};