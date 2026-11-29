import { fetchUserFollowers } from "../api/followApi";
import { followKeys } from "../api/followKeys";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchUserFollowers = (username: string, limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: followKeys.userFollowers(username, limit),
        queryFn: (page) => fetchUserFollowers({ username, page, limit }),
        select: (pages) => pages.flatMap((page) => page.followers),
        enabled: !!username
    });
};