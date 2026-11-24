import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markAllNotificationsAsRead } from "../api/notificationApi";
import { patchNotification } from "../utils/patchNotification";
import { restoreQuerySnapshots } from "@/utils/queryCache";

export const useMarkAllNotificationsAsRead = () => {

    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: markAllNotificationsAsRead,
        onMutate: () => patchNotification(queryClient, "all"),
        onError: (_err, _notification, context) => {
            restoreQuerySnapshots(queryClient, context?.previous);
        }
    });
};