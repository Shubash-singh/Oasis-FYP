import { BedDouble, CalendarDays, Users, TrendingUp, User, LogOut, Building2 } from "lucide-react";

export function AdminSidebar({ activePage = "dashboard" }) {
  const handleLogout = () => {
    console.log("Logging out...");
    window.location.href = "/auth";
  };

  const navItems = [
    { id: "dashboard", href: "/dashboard", icon: TrendingUp, label: "Dashboard" },
    { id: "rooms", href: "/admin/rooms", icon: BedDouble, label: "Rooms" },
    { id: "bookings", href: "/admin/booking", icon: CalendarDays, label: "Bookings" },
    { id: "guests", href: "/admin/guests", icon: Users, label: "Guests" },
    { id: "hotel-owners", href: "/admin/hotel-owners", icon: Building2, label: "Hotel Owners" },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Oasis <span className="text-[#C9A962]">Gateways</span>
        </h1>
      </div>

      <nav className="px-4 space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <a
              key={item.id}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${isActive
                  ? "text-white bg-[#C9A962]"
                  : "text-gray-700 hover:bg-gray-100"
                }`}
            >
              <Icon size={20} />
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Admin Info Box */}
      <div className="p-4 border-t border-gray-200">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
              <User size={20} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">Admin User</p>
              <p className="text-xs text-gray-500">admin@oasisgateways.com</p>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}