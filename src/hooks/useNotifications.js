import { useEffect, useState } from "react";
import { fetchNotifications } from "../api/notifications";

export function useNotifications({ filter, page, pageSize }) {
  const [notifications, setNotifications] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadNotifications = async () => {
      setLoading(true);
      setError("");

      try {
        const type = filter && filter !== "All" ? filter : undefined;
        const data = await fetchNotifications({ type, page, limit: pageSize });

        if (isMounted) {
          setNotifications(data.notifications);
          setTotal(data.total ?? data.notifications.length);
          setTotalPages(data.totalPages ?? 1);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load notifications right now.");
          setNotifications([]);
          setTotal(0);
          setTotalPages(1);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      isMounted = false;
    };
  }, [filter, page, pageSize]);

  return { notifications, total, totalPages, loading, error };
}
