import { useInfiniteQuery, type QueryKey } from "@tanstack/react-query";

interface PaginatedResponse {
    pagination?: {
        page: number;
        hasNextPage: boolean;
    };
};

interface InfinitePaginatedQueryOptions<TPage extends PaginatedResponse, TResult> {
    queryKey: QueryKey;
    queryFn: (page: number) => Promise<TPage>;
    select: (pages: TPage[], pageParams: number[]) => TResult;
    enabled?: boolean;
};

export const useInfinitePaginatedQuery = <TPage extends PaginatedResponse, TResult>({ queryKey, queryFn, select, enabled = true }: InfinitePaginatedQueryOptions<TPage, TResult>) => {
    return useInfiniteQuery({
        queryKey,
        queryFn: ({ pageParam }) => queryFn(pageParam),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            return lastPage.pagination?.hasNextPage ?
                lastPage.pagination.page + 1
                :
                undefined;
        },
        enabled,
        select: (data) => select(data.pages, data.pageParams)
    });
};