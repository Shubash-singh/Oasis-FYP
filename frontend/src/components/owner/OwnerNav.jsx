import { Link, useLocation } from "react-router-dom";
import { Building2, TrendingUp, BedDouble, CalendarCheck, MessageSquare, Users } from "lucide-react";

const navItems = [
    { title: "Dashboard", icon: TrendingUp, path: "/owner" },
    { title: "Rooms", icon: BedDouble, path: "/owner/rooms" },
    { title: "Bookings", icon: CalendarCheck, path: "/owner/bookings" },
    { title: "My Hotel", icon: Building2, path: "/owner/hotel" },
    { title: "Messages", icon: MessageSquare, path: "/owner/chat" },
    { title: "Review", icon: MessageSquare, path: "/owner/review" },
    { title: "Guests", icon: Users, path: "/owner/guests" },
];

export default function OwnerNav() {
    const location = useLocation();

    const isActive = (path) => {
        if (path === "/owner") {
            return location.pathname === "/owner";
        }
        return location.pathname.startsWith(path);
    };

    return (
        <nav className="px-4 space-y-1 flex-1">
            {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${active
                            ? "text-white bg-[#C9A962]"
                            : "text-gray-700 hover:bg-gray-100"
                            }`}
                    >
                        <Icon size={20} />
                        {item.title}
                    </Link>
                );
            })}
        </nav>
    );
}
