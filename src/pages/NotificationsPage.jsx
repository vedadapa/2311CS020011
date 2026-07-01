import { useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Divider,
  Pagination,
  Stack,
  Typography,
} from "@mui/material";

import { NotificationCard } from "../components/NotificationCard";
import { NotificationFilter } from "../components/NotificationFilter";
import { useNotifications } from "../hooks/useNotifications";

const PAGE_SIZE = 15;

export function NotificationsPage() {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const { notifications, total, totalPages, loading, error } = useNotifications({
    filter,
    page,
    pageSize: PAGE_SIZE,
  });

  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const hasNotifications = notifications.length > 0;

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter || "All");
    setPage(1);
  };

  const handlePageChange = (_, newPage) => {
    setPage(newPage);
  };

  return (
    <Box sx={{ maxWidth: 720, mx: "auto", px: 2, py: 4 }}>
      <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
        <Typography variant="h5" fontWeight={700}>
          Notifications
        </Typography>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
        {!loading && !error && total > 0 && (
          <Typography variant="body2" color="text.secondary">
            Showing {notifications.length} of {total} latest notifications.
          </Typography>
        )}
      </Box>

      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && !hasNotifications && (
        <Alert severity="info">No notifications are available for this filter.</Alert>
      )}

      {!loading && !error && hasNotifications && (
        <Stack spacing={2}>
          {notifications.map((notification) => (
            <NotificationCard key={notification.id} notification={notification} />
          ))}
        </Stack>
      )}

      {!loading && !error && totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Box>
  );
}
