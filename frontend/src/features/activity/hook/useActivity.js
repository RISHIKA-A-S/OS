import { useEffect, useState } from "react";
import { listActivitiesService } from "../service/activityService";
import rootStore from "../../../stores/rootStore";

export function useActivity(active) {
  const [items, setItems] = useState([]);
  const refreshKey = rootStore.refreshKey;

  useEffect(() => {
    if (!active) return;
    listActivitiesService().then(setItems).catch(() => setItems([]));
  }, [active, refreshKey]);
  return items;
}
