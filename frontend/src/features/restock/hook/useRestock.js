import { useEffect, useState } from "react";
import { listRestockService, removeRestockService } from "../service/restockService";
import { restockProductService } from "../../products/service/productService";
import rootStore from "../../../stores/rootStore";

export function useRestock(active) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const refresh = async () => setItems(await listRestockService());

  const refreshKey = rootStore.refreshKey;

  useEffect(() => {
    if (active) refresh().catch(() => {});
  }, [active, refreshKey]);

  const remove = async (id) => {
    await removeRestockService(id);
    rootStore.bumpRefresh();
    await refresh();
  };

  const restock = async (productId, quantity) => {
    setError("");
    try {
      await restockProductService(productId, quantity);
      rootStore.bumpRefresh();
      await refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Restock failed");
    }
  };

  return { items, remove, restock, error };
}
