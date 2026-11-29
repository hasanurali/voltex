import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteNotification } from "../api/notificationApi";
import { notificationKeys } from "../api/notificationKeys";
import type { Notification, NotificationsInfiniteData } from "../types";
import { removeInfiniteQueryItem } from "@/utils";
import { restoreQuerySnapshots } from "@/utils/queryCache";

export const useDeleteNotification = () => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (notification: Notification) => deleteNotification(notification._id),
        onMutate: async (notification) => {

            await queryClient.cancelQueries({ queryKey: notificationKeys.all });
            const previous = queryClient.getQueriesData({ queryKey: notificationKeys.all });

            queryClient.setQueriesData<NotificationsInfiniteData>({ queryKey: notificationKeys.fetchNotifications() }, (oldData) => {

                const updatedData = removeInfiniteQueryItem(oldData, "notifications", notification._id);

                if (!updatedData?.pages || notification.isRead) {
                    return updatedData;
                };

                return {
                    ...updatedData,
                    pages: updatedData.pages.map((page) => ({
                        ...page,
                        unreadCount: Math.max(0, page.unreadCount - 1)
                    }))
                };
            });

            return { previous };
        },
        onError: (_err, _notification, context) => {
            restoreQuerySnapshots(queryClient, context?.previous);
        }
    });
};