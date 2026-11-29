import TopBar from "@/app/TopBar";
import NotificationCard from "../components/NotificationCard";
import { useFetchNotifications } from "../hooks/useFetchNotifications";
import { SentinelLoadingItem } from "@/components";
import { useMarkNotificationAsRead } from "../hooks/useMarkNotificationAsRead";
import { useInfiniteScrollObserver } from "@/hooks";
import MarkAllNotificationsButton from "../components/MarkAllNotificationsButton";

const NotificationPage = () => {

  const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isPending: isFetchNotificationPending, isError: isFetchNotificationError } = useFetchNotifications();
  const notifications = data?.flatMap(page => page.notifications) ?? [];
  const unreadCount = data?.[0].unreadCount ?? 0;

  const observerTarget = useInfiniteScrollObserver({ hasNextPage, isFetchingNextPage, fetchNextPage });

  const { mutate: markNotificationAsReadMutate } = useMarkNotificationAsRead();

  return (
    <>
      <TopBar>
        <span className="flex justify-between items-center">
          Notification
          <MarkAllNotificationsButton unreadCount={unreadCount} variant="inline" />
        </span>
      </TopBar>

      {/* Notifications container */}
      <section className="relative">
        <MarkAllNotificationsButton unreadCount={unreadCount} variant="floating" />

        {
          !isFetchNotificationPending && !isFetchNotificationError && notifications.length === 0 && (
            <p className="pt-50 text-center text-sm text-secondary-500">
              No notifications yet.
            </p>
          )
        }
        {
          notifications.map(notification => (
            <NotificationCard
              key={notification._id}
              notification={notification}
              onOpen={() => markNotificationAsReadMutate(notification)}
            />
          ))
        }
        {
          !isFetchNotificationPending && (
            <SentinelLoadingItem
              ref={observerTarget}
              hasNextPage={hasNextPage}
              hasItems={notifications.length > 0}
              isFetchingNextPage={isFetchingNextPage}
            />
          )
        }
      </section>
    </>
  )
};

export default NotificationPage;