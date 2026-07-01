const getAuthHeaders = () => {
  const token =
    import.meta.env.VITE_NOTIFICATION_ACCESS_TOKEN ||
    import.meta.env.VITE_ACCESS_TOKEN ||
    import.meta.env.VITE_TOKEN ||
    "";

  return token ? { Authorization: `Bearer ${token}` } : {};
};

const normalizeNotifications = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && Array.isArray(payload.notifications)) {
    return payload.notifications;
  }

  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }

  if (payload && Array.isArray(payload.items)) {
    return payload.items;
  }

  return [];
};

const getTimestampValue = (value) => {
  const parsed = new Date(value ?? "");
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
};

export async function fetchNotifications({ type, page, limit } = {}) {
  const endpoint = import.meta.env.VITE_NOTIFICATION_API_URL || "/api/notifications";
  const query = new URLSearchParams();

  if (type) {
    query.set("type", type);
  }

  if (page) {
    query.set("page", String(page));
  }

  if (limit) {
    query.set("limit", String(limit));
  }

  query.set("sort", "desc");
  const url = query.toString() ? `${endpoint}?${query.toString()}` : endpoint;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...getAuthHeaders(),
    },
  });

  if (!response.ok) {
    throw new Error(`Unable to fetch notifications (${response.status})`);
  }

  const payload = await response.json().catch(() => null);
  const notifications = normalizeNotifications(payload);
  const normalized = notifications
    .map((item) => ({
      id: item.id ?? item.notificationId ?? `${item.message ?? "notification"}-${item.timestamp ?? ""}`,
      type: item.type ?? item.notificationType ?? item.category ?? "General",
      message: item.message ?? item.body ?? item.description ?? "You have a new notification.",
      timestamp: item.timestamp ?? item.createdAt ?? item.created_at ?? new Date().toISOString(),
      read: Boolean(item.read ?? item.isRead ?? false),
    }))
    .sort((a, b) => getTimestampValue(b.timestamp) - getTimestampValue(a.timestamp));

  const total = Number(
    payload?.total ?? payload?.count ?? payload?.totalCount ?? payload?.total_records ?? normalized.length,
  );
  const currentPage = Number(
    payload?.page ?? payload?.currentPage ?? payload?.pageNumber ?? page ?? 1,
  );
  const pageSize = Number(
    payload?.limit ?? payload?.pageSize ?? payload?.perPage ?? limit ?? normalized.length,
  );
  const totalPages = Number(
    payload?.totalPages ?? (pageSize ? Math.max(1, Math.ceil(total / pageSize)) : 1),
  );

  return {
    notifications: normalized,
    total,
    page: currentPage,
    totalPages,
  };
}
