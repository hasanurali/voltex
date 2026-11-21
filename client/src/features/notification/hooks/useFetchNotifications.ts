import { notificationKeys } from "../api/notificationKeys";
import { fetchNotifications } from "../api/notificationApi";
import { useInfinitePaginatedQuery } from "@/hooks";

export const useFetchNotifications = (limit: number = 10) => {
    return useInfinitePaginatedQuery({
        queryKey: notificationKeys.fetchNotifications(limit),
        queryFn: (page) => fetchNotifications({ page, limit }),
        select: (pages) => pages.flatMap((page) => page)
    });
};