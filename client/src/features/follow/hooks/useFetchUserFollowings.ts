import { fetchUserFollowings } from "../api/followApi";
import { followKeys } from "../api/followKeys";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchUserFollowings = (username: string, limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: followKeys.userFollowings(username, limit),
        queryFn: (page) => fetchUserFollowings({ username, page, limit }),
        select: (pages) => pages.flatMap((page) => page.followings),
        enabled: !!username
    });
};