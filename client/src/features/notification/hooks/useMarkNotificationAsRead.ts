import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markNotificationAsRead } from "../api/notificationApi";
import type { Notification } from "../types";
import { patchNotification } from "../utils/patchNotification";
import { restoreQuerySnapshots } from "@/utils/queryCache";

export const useMarkNotificationAsRead = () => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (notification: Notification) => markNotificationAsRead(notification._id),
        onMutate: (notification) => patchNotification(queryClient, notification),
        onError: (_err, _notification, context) => {
            restoreQuerySnapshots(queryClient, context?.previous);
        }
    });
};