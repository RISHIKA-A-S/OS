export function buildNotifications(activityItems = []) {
  return (activityItems || [])
    .filter((item) => {
      const message = (item?.message || "").toLowerCase();
      return message.includes("low stock alert") || message.includes("restock queue");
    })
    .map((item) => {
      const message = item?.message || "";
      let title = "Low stock alert";
      let kind = "warning";

      if (message.includes("Restock Queue")) {
        title = "Restock queued";
        kind = "warning";
      }

      return {
        id: item?.id ?? message,
        title,
        message,
        kind,
        time: item?.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString(),
      };
    })
    .slice(0, 5);
}
