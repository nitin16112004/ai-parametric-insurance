import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { Bell, Sparkles } from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";

const fmt = (d) => {
  try {
    return new Date(d).toLocaleString();
  } catch {
    return "";
  }
};

export default function Topbar() {
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const boxRef = useRef(null);

  const loadNotifications = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      const res = await api.get("/api/notifications/my");
      const notifications = res?.data?.data?.notifications || [];
      const unreadCount =
        res?.data?.data?.unreadCount ??
        notifications.filter((n) => !n.read).length;

      setItems(notifications);
      setUnread(unreadCount);
    } catch (e) {
      console.error("Notification load error:", e?.response?.data || e.message);
      if (!silent) toast.error("Failed to load notifications");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications(true);
    const t = setInterval(() => loadNotifications(true), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnread((u) => Math.max(0, u - 1));
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/api/notifications/read-all");
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnread(0);
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  const unreadItems = useMemo(() => items.filter((n) => !n.read), [items]);

  return (
    <div className="glass soft rounded-2xl p-4 flex items-center justify-between relative">
      <div>
        <p className="text-xs uppercase tracking-wider text-slate-400">
          AI Parametric Insurance
        </p>
        <p className="font-semibold flex items-center gap-2">
          <Sparkles size={16} className="text-violet-300" />
          {user?.name || user?.email || "User"}
        </p>
      </div>

      <div className="flex items-center gap-3" ref={boxRef}>
        <button
          onClick={() => {
            setOpen((v) => !v);
            if (!open) loadNotifications(true);
          }}
          className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
          title="Notifications"
        >
          <Bell size={16} />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 top-12 w-[360px] max-h-[420px] overflow-auto rounded-2xl border border-white/10 bg-slate-900/95 backdrop-blur p-3 z-50 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold">Notifications</h4>
              <button
                onClick={markAllRead}
                className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20"
              >
                Mark all read
              </button>
            </div>

            {loading ? (
              <p className="text-sm text-slate-400 py-4">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-slate-400 py-4">No notifications</p>
            ) : (
              <div className="space-y-2">
                {items.map((n) => (
                  <button
                    key={n._id}
                    onClick={() => !n.read && markRead(n._id)}
                    className={`w-full text-left p-3 rounded-xl border ${
                      n.read
                        ? "bg-white/5 border-white/10 opacity-80"
                        : "bg-indigo-500/10 border-indigo-400/40"
                    }`}
                  >
                    <p className="font-medium text-sm">{n.title}</p>
                    <p className="text-xs text-slate-300 mt-1">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-2">
                      {fmt(n.createdAt)}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {unreadItems.length > 0 && (
              <p className="text-[11px] text-slate-400 mt-3">
                {unreadItems.length} unread notification(s)
              </p>
            )}
          </div>
        )}

        <Badge score={user?.trustScore ?? 50} />
        <Button className="bg-white/10 hover:bg-white/20" onClick={logout}>
          Logout
        </Button>
      </div>
    </div>
  );
}