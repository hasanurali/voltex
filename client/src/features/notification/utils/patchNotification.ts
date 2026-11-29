import type { QueryClient } from "@tanstack/react-query";
import { notificationKeys } from "../api/notificationKeys";
import type { Notification, NotificationsInfiniteData } from "../types";

type ReadTarget = Notification | "all";

export const patchNotification = async (queryClient: QueryClient, target: ReadTarget) => {

    await queryClient.cancelQueries({ queryKey: notificationKeys.all });
    const previous = queryClient.getQueriesData({ queryKey: notificationKeys.all });

    queryClient.setQueriesData<NotificationsInfiniteData>({ queryKey: notificationKeys.fetchNotifications() }, (oldData) => {

        if (!oldData?.pages) {
            return oldData;
        };

        return {
            ...oldData,
            pages: oldData.pages.map((page) => {

                if (target === "all") {
                    return {
                        ...page,
                        notifications: page.notifications.map((n: Notification) => (n.isRead ? n : { ...n, isRead: true })),
                        unreadCount: 0
                    };
                };

                return {
                    ...page,
                    notifications: page.notifications.map((n: Notification) => (n._id === target._id && !n.isRead ? { ...n, isRead: true } : n)),
                    unreadCount: target.isRead ?
                        page.unreadCount
                        :
                        Math.max(0, page.unreadCount - 1)
                };
            })
        };
    });

    return { previous };
};