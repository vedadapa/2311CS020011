import { Card, CardContent, Chip, Stack, Typography } from "@mui/material";

const formatTimestamp = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }

  return date.toLocaleString();
};

export function NotificationCard({ notification }) {
  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} mb={1}>
          <Chip label={notification.type || "General"} color="primary" size="small" />
          <Typography variant="body2" color="text.secondary">
            {formatTimestamp(notification.timestamp)}
          </Typography>
        </Stack>
        <Typography variant="body1">{notification.message}</Typography>
      </CardContent>
    </Card>
  );
}
