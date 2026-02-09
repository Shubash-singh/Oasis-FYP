import { useState, useRef, useEffect } from "react";
import { Bell, X, Check, Clock, AlertCircle, Info } from "lucide-react";

export function NotificationDropdown({
  notifications: propNotifications,
  onMarkAsRead,
  onMarkAllRead,
  onDelete
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Mock notifications data (fallback)
  const [internalNotifications, setInternalNotifications] = useState([
    {
      id: 1,
      type: "booking",
      title: "New Booking",
      message: "John Doe booked Room 101 for 5 nights",
      time: "5 minutes ago",
      read: false,
      icon: "check",
    },
    {
      id: 2,
      type: "checkin",
      title: "Pending Check-in",
      message: "Jane Smith is scheduled to check in today at 2:00 PM",
      time: "1 hour ago",
      read: false,
      icon: "clock",
    },
    {
      id: 3,
      type: "alert",
      title: "Maintenance Alert",
      message: "Room 305 requires maintenance attention",
      time: "2 hours ago",
      read: true,
      icon: "alert",
    },
    {
      id: 4,
      type: "info",
      title: "Revenue Update",
      message: "Daily revenue target achieved - $5,200",
      time: "3 hours ago",
      read: true,
      icon: "info",
    },
  ]);

  // Use props if available, otherwise internal state
  const notifications = propNotifications || internalNotifications;

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = (id) => {
    if (onMarkAsRead) {
      onMarkAsRead(id);
    } else {
      setInternalNotifications(internalNotifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ));
    }
  };

  const handleMarkAllAsRead = () => {
    if (onMarkAllRead) {
      onMarkAllRead();
    } else {
      setInternalNotifications(internalNotifications.map(n => ({ ...n, read: true })));
    }
  };

  const handleDelete = (id) => {
    if (onDelete) {
      onDelete(id);
    } else {
      setInternalNotifications(internalNotifications.filter(n => n.id !== id));
    }
  };

  const getIcon = (iconType) => {
    switch (iconType) {
      case "check":
        return <Check size={16} className="text-green-600" />;
      case "clock":
        return <Clock size={16} className="text-blue-600" />;
      case "alert":
        return <AlertCircle size={16} className="text-red-600" />;
      case "info":
        return <Info size={16} className="text-indigo-600" />;
      default:
        return <Bell size={16} className="text-gray-600" />;
    }
  };

  const getIconBg = (iconType) => {
    switch (iconType) {
      case "check":
        return "bg-green-50";
      case "clock":
        return "bg-blue-50";
      case "alert":
        return "bg-red-50";
      case "info":
        return "bg-indigo-50";
      default:
        return "bg-gray-50";
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Bell size={20} className="text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-semibold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-xs text-gray-500 mt-0.5">{unreadCount} unread</p>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs font-medium text-[#C9A962] hover:text-[#B89952] transition-colors"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <Bell size={32} className="text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">No notifications</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${!notification.read ? "bg-blue-50/30" : ""
                    }`}
                >
                  <div className="flex gap-3">
                    {/* Icon */}
                    <div className={`p-2 rounded-lg ${getIconBg(notification.icon)} flex-shrink-0 h-fit`}>
                      {getIcon(notification.icon)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h4 className={`text-sm font-semibold ${!notification.read ? "text-gray-900" : "text-gray-700"
                            }`}>
                            {notification.title}
                            {!notification.read && (
                              <span className="ml-2 w-2 h-2 bg-blue-600 rounded-full inline-block"></span>
                            )}
                          </h4>
                          <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-1.5">
                            {notification.time}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-1 flex-shrink-0">
                          {!notification.read && (
                            <button
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="p-1 hover:bg-gray-200 rounded transition-colors"
                              title="Mark as read"
                            >
                              <Check size={14} className="text-gray-600" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(notification.id)}
                            className="p-1 hover:bg-gray-200 rounded transition-colors"
                            title="Delete"
                          >
                            <X size={14} className="text-gray-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-200 text-center">
              <button className="text-sm font-medium text-[#C9A962] hover:text-[#B89952] transition-colors">
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}