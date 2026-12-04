import { useEffect, useMemo, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Users,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Building2,
  Bell,
  Settings,
  User,
  IndianRupee,
  Calendar,
  CalendarPlus,
  UserPlus,
  FileText,
  ChevronRight,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useSocketContext } from "../../contexts/SocketContext";
import { toast } from "sonner";
import { showNotification } from "../../utils/customToast";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);
import { companyAPI } from "../../api/companyApi";

const AdminLayout = () => {
  const { socket, connectSocket, updateDashboard, setUpdateDashboard } =
    useSocketContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [companyData, setCompanyData] = useState(null);

  const getCompanyDetails = async () => {
    try {
      const response = await axiosInstance.get("/company");
      if (response.status === 200) {
        const data = response.data?.data;
        const { company_name, logo = null } = data;
        setCompanyData({
          company_name,
          logo,
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getCompanyDetails();
  }, [updateDashboard]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin/dashboard", group: "Overview", tone: "blue" },
    { icon: Users, label: "Employees", path: "/admin/employees", group: "People", tone: "violet" },
    { icon: User, label: "User Management", path: "/admin/user", group: "People", tone: "pink" },
    { icon: Calendar, label: "Leave", path: "/admin/leave", group: "Operations", tone: "green" },
    { icon: IndianRupee, label: "Salary", path: "/admin/salary", group: "Operations", tone: "amber" },
    { icon: Settings, label: "Settings", path: "/admin/settings", group: "Configuration", tone: "slate" },
  ];

  const quickActions = [
    { icon: CalendarPlus, label: "Apply Leave", path: "/admin/leave", state: { openCreateLeave: true }, tone: "green" },
    { icon: UserPlus, label: "Add Employee", path: "/admin/employees", state: { openAddEmployee: true }, tone: "blue" },
    { icon: FileText, label: "Leave Requests", path: "/admin/leave", tone: "red" },
  ];

  const filteredMenu = menuItems.filter(
    (item) => !(item.path === "/admin/user" && user?.role === "light_admin")
  );

  // api
  useEffect(() => {
    const fetchNotification = async () => {
      try {
        const response = await companyAPI.getNotification();
        if (response.status) {
          setNotifications(response?.data || []);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };
    fetchNotification();
  }, [updateDashboard]);

  const handleReadNotification = async (id) => {
    try {
      const resp = await companyAPI.readNotification(id);
      if (resp?.status) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
      }
    } catch (error) {
      console.error("Error marking notification read:", error);
      toast.error("Could not mark notification as read");
    }
  };

  const handleMarkAllAsRead = async () => {
    const unread = notifications?.filter((n) => !n.read) || [];
    if (!unread.length) return;
    try {
      await Promise.allSettled(
        unread.map((n) => companyAPI.readNotification(n.id))
      );
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success("All notifications marked as read");
    } catch (error) {
      console.error("Error marking all notifications read:", error);
      toast.error("Could not mark all notifications as read");
    }
  };

  // handle real time notification
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      connectSocket(token);
    }
  }, [connectSocket]);

  const unreadCount = useMemo(
    () => notifications?.filter((n) => !n.read)?.length || 0,
    [notifications]
  );

  useEffect(() => {
    if (!socket) {
      return toast.error("Please refresh to connect to get real time updates");
    }
    socket.on("notify:user", ({ message }) => {
      setUpdateDashboard(Math.random());
      showNotification(message);
    });

    return () => {
      socket.off("notify:user");
    };
  }, [socket, setUpdateDashboard]);

  const currentItem = filteredMenu.find((item) =>
    location.pathname.startsWith(item.path)
  );
  const currentPage = currentItem?.label || "Dashboard";
  const currentGroup = currentItem?.group || "Overview";

  return (
    <div className="lp-sshell">
      {/* Sidebar — charcoal, grouped navigation */}
      <aside className={`lp-sshell__side ${sidebarOpen ? "is-open" : ""}`}>
        <div className="lp-sidebar">
          <div className="lp-sidebar__brand justify-between">
            <div className="flex min-w-0 items-center gap-3">
              {companyData?.logo ? (
                <img
                  src={companyData?.logo}
                  alt={companyData.name || "Company Logo"}
                  className="h-[34px] w-[34px] flex-none rounded-md object-cover"
                />
              ) : (
                <span className="lp-sidebar__logo">
                  <Building2 className="h-4 w-4" />
                </span>
              )}
              <div className="lp-sidebar__brandtext min-w-0">
                <b>{companyData?.company_name || "Admin Console"}</b>
                <small className="text-[11px] font-medium text-lp-ink-subtle">Admin Portal</small>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden h-8 w-8 text-lp-sidebar-muted hover:bg-lp-sidebar-hover hover:text-lp-sidebar-ink"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <nav className="lp-sidebar__nav">
            {["Overview", "People", "Operations", "Configuration"].map((group) => {
              const items = filteredMenu.filter((item) => item.group === group);
              if (!items.length) return null;
              return (
                <div key={group}>
                  <p className="lp-sidebar__group">{group}</p>
                  <ul>
                    {items.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname.startsWith(item.path);
                      return (
                        <li key={item.path}>
                          <button
                            onClick={() => {
                              navigate(item.path);
                              setSidebarOpen(false);
                            }}
                            aria-current={isActive ? "page" : undefined}
                            className={`lp-navitem w-full border-0 bg-transparent text-left ${
                              isActive ? "is-active" : ""
                            }`}
                          >
                            <span className={`lp-navitem__icon lp-tone--${item.tone || "blue"}`}>
                              <Icon />
                            </span>
                            <span>{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>

          <div className="lp-quick">
            <p className="lp-quick__title">Quick actions</p>
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => {
                    navigate(action.path, action.state ? { state: action.state } : undefined);
                    setSidebarOpen(false);
                  }}
                  className={`lp-quick__item lp-quick__item--${action.tone}`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>

          <div className="lp-sidebar__foot">
            <div className="lp-sidebar__user">
              <span className="lp-avatar lp-avatar--sm lp-avatar--h0">
                {user?.first_name?.[0]?.toUpperCase()}
                  {user?.last_name?.[0]?.toUpperCase()}
              </span>
              <span className="lp-sidebar__usertext">
                <b className="truncate">
                  {user?.first_name} {user?.last_name}
                </b>
                <small className="truncate">
                  {user?.role === "light_admin" ? "Light Admin" : "Administrator"}
                </small>
              </span>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="lp-sidebar__signout w-full justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </Button>
          </div>
        </div>
      </aside>

      <div className="lp-sshell__main">
        {/* Top bar — breadcrumb, date, role, notifications, user */}
        <header className="lp-sshell__head">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="lp-iconbtn rounded-full lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="lp-sshell__trail hidden sm:inline-flex">
              {currentGroup}
              <ChevronRight aria-hidden="true" />
            </span>
            <h1 className="lp-sshell__current">{currentPage}</h1>
          </div>

          <div className="lp-topbar__spacer" />

          <Popover
              open={notificationOpen}
              onOpenChange={setNotificationOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lp-iconbtn relative rounded-full text-lp-ink-muted"
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {unreadCount > 0 && (
                    <span className="lp-iconbtn__badge">{unreadCount}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-96 max-w-[calc(100vw-24px)] p-0"
                align="end"
              >
                <div className="flex items-start justify-between gap-4 px-4 pb-3 pt-4">
                  <div>
                    <p className="text-[15px] font-semibold leading-[22px] text-lp-ink">
                      Notifications
                    </p>
                    <p className="text-[13px] leading-[18px] text-lp-ink-muted">
                      Latest updates for your company
                    </p>
                  </div>
                  <Badge variant="default">{unreadCount} new</Badge>
                </div>
                <div className="max-h-80 overflow-y-auto border-y border-lp-border px-2 py-1">
                  {notifications?.length ? (
                    notifications.map((notification) => (
                      <button
                        key={notification.id}
                        onClick={() => handleReadNotification(notification.id)}
                        className="relative flex w-full items-start gap-3 rounded-md px-2 py-3 text-left transition-colors hover:bg-lp-hover"
                      >
                        <span
                          className={`flex h-8 w-8 flex-none items-center justify-center rounded-full ${
                            !notification.read
                              ? "bg-lp-primary-soft text-lp-primary-ink"
                              : "bg-lp-sunken text-lp-ink-muted"
                          }`}
                        >
                          <Bell className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm text-lp-ink ${
                              !notification.read ? "font-medium" : ""
                            }`}
                          >
                            {notification.title || "Notification"}
                          </p>
                          <p className="text-[13px] leading-[18px] text-lp-ink-subtle">
                            {notification.message}
                          </p>
                          <p className="mt-0.5 text-xs text-lp-ink-subtle">
                            {dayjs(notification?.createdAt).fromNow()}
                          </p>
                        </div>
                        {!notification.read && (
                          <span className="mt-2 h-2 w-2 flex-none rounded-full bg-lp-info" />
                        )}
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-4 text-center text-sm text-lp-ink-muted">
                      No notifications yet.
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 px-4 py-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0}
                  >
                    Mark all as read
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setNotificationOpen(false)}
                  >
                    Close
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

          <span className="lp-sshell__divider hidden sm:block" aria-hidden="true" />

          <div className="lp-topbar__user hidden cursor-default sm:inline-flex">
            <span className="lp-avatar lp-avatar--sm">
              {user?.first_name?.[0]?.toUpperCase()}
              {user?.last_name?.[0]?.toUpperCase()}
            </span>
            <span className="flex flex-col leading-[18px]">
              <span className="lp-topbar__username">
                {user?.first_name && user?.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : "Admin User"}
              </span>
              <span className="hidden text-xs text-lp-ink-subtle lg:inline">
                {user?.role === "light_admin" ? "Light Admin" : "Administrator"}
              </span>
            </span>
          </div>
        </header>

        <main className="lp-sshell__content">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="lp-sshell__scrim lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
