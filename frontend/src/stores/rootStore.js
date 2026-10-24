import { makeAutoObservable } from "mobx";

class RootStore {
  token = localStorage.getItem("token");
  user = (() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  })();
  activeTab = "dashboard";
  refreshKey = 0;
  authVersion = 0;
  readNotificationIds = (() => {
    try {
      return JSON.parse(localStorage.getItem("readNotificationIds") || "[]");
    } catch {
      return [];
    }
  })();

  constructor() {
    makeAutoObservable(this);
  }

  setAuth(token, user) {
    this.token = token;
    this.user = user;
    this.activeTab = "dashboard";
    this.authVersion += 1;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    window.dispatchEvent(new CustomEvent("auth-state-change"));
  }

  bumpRefresh() {
    this.refreshKey += 1;
  }

  logout() {
    this.token = null;
    this.user = null;
    this.readNotificationIds = [];
    this.authVersion += 1;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("readNotificationIds");
    window.dispatchEvent(new CustomEvent("auth-state-change"));
  }

  setTab(tab) {
    this.activeTab = tab;
  }

  markNotificationsAsRead(notificationIds = []) {
    if (!notificationIds.length) return;
    const next = [...new Set([...this.readNotificationIds, ...notificationIds])];
    this.readNotificationIds = next;
    localStorage.setItem("readNotificationIds", JSON.stringify(next));
  }

  isNotificationRead(notificationId) {
    return this.readNotificationIds.includes(notificationId);
  }

  get isAdmin() {
    return this.user?.role === "admin";
  }
}

const rootStore = new RootStore();
export default rootStore;
