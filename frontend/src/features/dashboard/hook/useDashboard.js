import { useEffect, useState } from "react";
import { getDashboardService } from "../service/dashboardService";
import rootStore from "../../../stores/rootStore";

export function useDashboard(enabled) {
  const [data, setData] = useState(null);
  const refreshKey = rootStore.refreshKey;

  useEffect(() => {
    if (!enabled) return;
    getDashboardService().then(setData).catch(() => setData(null));
  }, [enabled, refreshKey]);

  return data;
}
