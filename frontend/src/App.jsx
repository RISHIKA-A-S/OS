import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, RefreshCw,
  Clock, Shield, LogOut, Store, Bell,
} from "lucide-react";
import rootStore from "./stores/rootStore";
import AuthPanel from "./features/auth/ui/AuthPanel";
import DashboardPanel from "./features/dashboard/ui/DashboardPanel";
import ProductsPanel from "./features/products/ui/ProductsPanel";
import OrdersPanel from "./features/orders/ui/OrdersPanel";
import RestockPanel from "./features/restock/ui/RestockPanel";
import ActivityPanel from "./features/activity/ui/ActivityPanel";
import AdminPanel from "./features/admin/ui/AdminPanel";
import { useActivity } from "./features/activity/hook/useActivity";
import { buildNotifications } from "./utils/notificationUtils";
import "./index.css";

const BASE_NAV = [
  { key: "dashboard", icon: <LayoutDashboard size={16} />, label: "Dashboard" },
  { key: "products",  icon: <Package        size={16} />, label: "Products"  },
  { key: "orders",    icon: <ShoppingCart   size={16} />, label: "Orders"    },
  { key: "restock",   icon: <RefreshCw      size={16} />, label: "Restock Queue" },
  { key: "activity",  icon: <Clock          size={16} />, label: "Activity Log"  },
];

const ADMIN_NAV = { key: "admin", icon: <Shield size={16} />, label: "User Management" };

function App() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [authVersion, setAuthVersion] = useState(rootStore.authVersion);
  const isAuthenticated = Boolean(rootStore.token);

  useEffect(() => {
    const handleAuthChange = () => setAuthVersion(rootStore.authVersion);
    window.addEventListener("auth-state-change", handleAuthChange);
    return () => window.removeEventListener("auth-state-change", handleAuthChange);
  }, []);

  const user    = rootStore.user;
  const email   = user?.email || "";
  const name    = user?.name  || email;
  const initials = name.slice(0, 2).toUpperCase();
  const role    = user?.role || "manager";
  const isAdmin = rootStore.isAdmin;
  const activityItems = useActivity(isAuthenticated);
  const notifications = buildNotifications(activityItems);
  const unreadNotifications = notifications.filter((item) => !rootStore.isNotificationRead(item.id));

  if (!isAuthenticated) return <AuthPanel key={authVersion} />;

  const handleNotificationToggle = () => {
    const nextOpen = !showNotifications;
    setShowNotifications(nextOpen);
    if (nextOpen && notifications.length) {
      rootStore.markNotificationsAsRead(notifications.map((item) => item.id));
    }
  };

  const nav = isAdmin ? [...BASE_NAV, ADMIN_NAV] : BASE_NAV;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Store size={20} /> <span>Inventory OS</span>
        </div>
        <nav className="sidebar-nav">
          {nav.map(({ key, icon, label }) => (
            <button
              key={key}
              className={`nav-item${rootStore.activeTab === key ? " active" : ""}`}
              onClick={() => rootStore.setTab(key)}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-badge">
            <div className="avatar">{initials}</div>
            <div className="user-info">
              <div className="user-email" style={{ fontWeight: 500 }}>{user?.name || email}</div>
              <div style={{ fontSize: 11, color: "var(--gray-400)" }}>{email}</div>
              <span className={`role-badge ${role}`}>{role}</span>
            </div>
          </div>
          <button className="btn btn-secondary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={() => rootStore.logout()}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <div className="topbar-kicker">Operations overview</div>
            <h1 className="topbar-title">Smart Inventory</h1>
          </div>

          <div className="notification-wrap">
            <button
              type="button"
              className="notification-button"
              onClick={handleNotificationToggle}
              aria-label="Toggle notifications"
            >
              <Bell size={18} />
              {unreadNotifications.length > 0 && <span className="notification-count">{unreadNotifications.length}</span>}
            </button>

            {showNotifications && (
              <div className="notification-panel">
                <div className="notification-header">
                  <strong>Notifications</strong>
                  <span>{notifications.length} recent</span>
                </div>

                {notifications.length === 0 ? (
                  <div className="notification-empty">No new alerts</div>
                ) : (
                  notifications.map((item) => (
                    <div key={item.id} className={`notification-item ${item.kind}`}>
                      <div className="notification-item__dot" />
                      <div className="notification-copy">
                        <div className="notification-title">{item.title}</div>
                        <div className="notification-message">{item.message}</div>
                        <div className="notification-time">
                          {new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <DashboardPanel active={rootStore.activeTab === "dashboard"} />
        <ProductsPanel  active={rootStore.activeTab === "products"} />
        <OrdersPanel    active={rootStore.activeTab === "orders"} />
        <RestockPanel   active={rootStore.activeTab === "restock"} />
        <ActivityPanel  active={rootStore.activeTab === "activity"} />
        {isAdmin && <AdminPanel active={rootStore.activeTab === "admin"} />}
      </main>
    </div>
  );
}

export default observer(App);
