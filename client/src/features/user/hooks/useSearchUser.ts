import { userKeys } from "../api/userKeys";
import { searchUser } from "../api/userApi";
import { useInfinitePaginatedQuery } from '@/hooks';

export const useSearchUser = (search: string, limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: userKeys.searchUser(search, limit),
        queryFn: (page) => searchUser({ search, page, limit }),
        select: (pages) => pages.flatMap((page) => page.users),
        enabled: search.trim().length > 0
    });
};