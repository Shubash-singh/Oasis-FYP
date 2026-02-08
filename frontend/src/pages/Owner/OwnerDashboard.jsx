
import { useEffect, useState } from "react";
import { Building2, DoorOpen, CalendarCheck, DollarSign, Clock, AlertCircle, User, LogOut, TrendingUp, BedDouble, Hotel } from "lucide-react";
import { format } from "date-fns";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";
import { useNavigate } from "react-router-dom";

export default function OwnerDashboard() {
    const [stats, setStats] = useState({
        totalRooms: 0,
        totalBookings: 0,
        pendingBookings: 0,
        totalRevenue: 0,
        hotelStatus: "pending",
        hasHotel: false,
        hotelName: "",
        hotelLocation: "",
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const router = useNavigate();

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock data - hotel exists and is approved
        const mockStats = {
            totalRooms: 45,
            totalBookings: 128,
            pendingBookings: 8,
            totalRevenue: 89600,
            hotelStatus: "approved", // Options: "pending", "approved", "rejected"
            hasHotel: true,
            hotelName: "Grand Plaza Hotel",
            hotelLocation: "New York, NY",
        };

        const mockBookings = [
            {
                id: "booking-1",
                room_number: "101",
                room_type: "Standard",
                check_in: "2025-02-10",
                check_out: "2025-02-15",
                total_amount: 750,
                status: "confirmed",
                guest_name: "John Smith",
            },
            {
                id: "booking-2",
                room_number: "205",
                room_type: "Deluxe",
                check_in: "2025-02-12",
                check_out: "2025-02-16",
                total_amount: 1200,
                status: "pending",
                guest_name: "Sarah Johnson",
            },
            {
                id: "booking-3",
                room_number: "310",
                room_type: "Suite",
                check_in: "2025-02-08",
                check_out: "2025-02-11",
                total_amount: 1500,
                status: "checked_in",
                guest_name: "Michael Chen",
            },
            {
                id: "booking-4",
                room_number: "102",
                room_type: "Standard",
                check_in: "2025-02-15",
                check_out: "2025-02-18",
                total_amount: 600,
                status: "confirmed",
                guest_name: "Emma Davis",
            },
            {
                id: "booking-5",
                room_number: "405",
                room_type: "Presidential",
                check_in: "2025-02-20",
                check_out: "2025-02-25",
                total_amount: 3500,
                status: "pending",
                guest_name: "Robert Williams",
            },
        ];

        setStats(mockStats);
        setRecentBookings(mockBookings);
        setIsLoading(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "confirmed":
                return "bg-blue-50 text-blue-700 border-blue-200";
            case "pending":
                return "bg-yellow-50 text-yellow-700 border-yellow-200";
            case "checked_in":
                return "bg-green-50 text-green-700 border-green-200";
            case "checked_out":
                return "bg-gray-50 text-gray-700 border-gray-200";
            case "cancelled":
                return "bg-red-50 text-red-700 border-red-200";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200";
        }
    };

    const getHotelStatusBadge = (status) => {
        switch (status) {
            case "approved":
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200">
                        Approved
                    </span>
                );
            case "rejected":
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-50 text-red-700 border border-red-200">
                        Rejected
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
                        Pending Verification
                    </span>
                );
        }
    };

    const handleLogout = () => {
        console.log("Logging out...");
        window.location.href = "/auth";
    };

    // If no hotel registered
    if (!isLoading && !stats.hasHotel) {
        return (
            <div className="flex h-screen bg-gray-50">
                {/* Sidebar */}
                <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                    <div className="p-6">
                        <h1 className="text-2xl font-bold text-gray-800">Oasis <span className="text-[#C9A962]">Gateways</span></h1>
                        <p className="text-xs text-gray-500 mt-1">Hotel Owner Portal</p>
                    </div>

                    <nav className="px-4 space-y-1 flex-1">
                        <a href="/owner/dashboard" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-[#C9A962] rounded-lg">
                            <TrendingUp size={20} />
                            Dashboard
                        </a>
                        <a href="/owner/hotel" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
                            <Building2 size={20} />
                            My Hotel
                        </a>
                        <a href="/owner/rooms" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
                            <BedDouble size={20} />
                            Rooms
                        </a>
                        <a href="/owner/bookings" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
                            <CalendarCheck size={20} />
                            Bookings
                        </a>
                    </nav>

                    <div className="p-4 border-t border-gray-200">
                        <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-900">Hotel Owner</p>
                                    <p className="text-xs text-gray-500">owner@hotel.com</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                            >
                                <LogOut size={14} />
                                Logout
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Content - No Hotel State */}
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center max-w-md">
                        <Building2 className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Hotel Registered</h2>
                        <p className="text-gray-500 mb-6">
                            You haven't registered a hotel yet. Create your hotel profile to start managing rooms and bookings.
                        </p>
                        <button className="px-6 py-3 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium">
                            Register Your Hotel
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-gray-800">Oasis <span className="text-[#C9A962]">Gateways</span></h1>
                    <p className="text-xs text-gray-500 mt-1">Hotel Owner Portal</p>
                </div>

                <nav className="px-4 space-y-1 flex-1">
                    <a href="/owner/dashboard" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-[#C9A962] rounded-lg">
                        <TrendingUp size={20} />
                        Dashboard
                    </a>
                    <a href="/owner/hotel" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
                        <Building2 size={20} />
                        My Hotel
                    </a>
                    <a href="/owner/rooms" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
                        <BedDouble size={20} />
                        Rooms
                    </a>
                    <a href="/owner/bookings" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
                        <CalendarCheck size={20} />
                        Bookings
                    </a>
                </nav>

                <div className="p-4 border-t border-gray-200">
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
                                <User size={20} className="text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-gray-900">Hotel Owner</p>
                                <p className="text-xs text-gray-500">owner@hotel.com</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                        >
                            <LogOut size={14} />
                            Logout
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-800">Dashboard</h2>
                            <p className="text-sm text-gray-500 mt-1">Welcome back! Here's an overview of your hotel.</p>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Hotel className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{stats.hotelName}</p>
                                    <p className="text-xs text-gray-500">{stats.hotelLocation}</p>
                                </div>
                            </div>
                            <NotificationDropdown />
                            <button className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 rounded-lg" onClick={router("/owner/profile")}>
                                <div className="w-8 h-8 bg-[#C9A962] rounded-full flex items-center justify-center">
                                    <User size={16} className="text-white" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Owner</span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-y-auto p-8">
                    {isLoading ? (
                        <div className="text-center py-12">
                            <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-gray-500 mt-4">Loading dashboard...</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Hotel Status Banner */}
                            <div className="flex items-center justify-between bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-purple-50 rounded-lg">
                                        <Building2 className="h-6 w-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Hotel Verification Status</p>
                                        <p className="text-lg font-semibold text-gray-900 mt-1">{stats.hotelName}</p>
                                    </div>
                                </div>
                                {getHotelStatusBadge(stats.hotelStatus)}
                            </div>

                            {/* Verification Warning for Pending */}
                            {stats.hotelStatus === "pending" && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                                    <div className="flex items-start gap-4">
                                        <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-1" />
                                        <div>
                                            <p className="font-semibold text-yellow-800">Verification Pending</p>
                                            <p className="text-sm text-yellow-700 mt-1">
                                                Your hotel is awaiting admin verification. Some features may be limited until your application is approved.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Stats Grid */}
                            <div className="grid grid-cols-4 gap-6">
                                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Total Rooms</p>
                                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalRooms}</p>
                                        </div>
                                        <div className="p-3 bg-indigo-50 rounded-lg">
                                            <DoorOpen className="text-indigo-600" size={24} />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalBookings}</p>
                                        </div>
                                        <div className="p-3 bg-blue-50 rounded-lg">
                                            <CalendarCheck className="text-blue-600" size={24} />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Pending Bookings</p>
                                            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingBookings}</p>
                                        </div>
                                        <div className="p-3 bg-yellow-50 rounded-lg">
                                            <Clock className="text-yellow-600" size={24} />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                                            <p className="text-3xl font-bold text-gray-900 mt-2">
                                                ${stats.totalRevenue.toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="p-3 bg-green-50 rounded-lg">
                                            <DollarSign className="text-green-600" size={24} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Bookings */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                                <div className="px-6 py-5 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-900">Recent Bookings</h3>
                                </div>

                                <div className="p-6">
                                    {recentBookings.length === 0 ? (
                                        <div className="text-center py-12">
                                            <CalendarCheck className="mx-auto h-12 w-12 text-gray-300" />
                                            <p className="text-gray-500 mt-4">No bookings yet.</p>
                                        </div>
                                    ) : (
                                        <div className="overflow-hidden">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b border-gray-200">
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Guest</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Room</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Check-in</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Check-out</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {recentBookings.map((booking) => (
                                                        <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                            <td className="py-4 px-4">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                                                        <User size={14} className="text-gray-600" />
                                                                    </div>
                                                                    <span className="text-sm font-medium text-gray-900">{booking.guest_name}</span>
                                                                </div>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <p className="text-sm font-medium text-gray-900">Room {booking.room_number}</p>
                                                                <p className="text-xs text-gray-500">{booking.room_type}</p>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <span className="text-sm text-gray-700">
                                                                    {format(new Date(booking.check_in), "MMM dd, yyyy")}
                                                                </span>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <span className="text-sm text-gray-700">
                                                                    {format(new Date(booking.check_out), "MMM dd, yyyy")}
                                                                </span>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <span className="text-sm font-semibold text-gray-900">
                                                                    ${booking.total_amount.toLocaleString()}
                                                                </span>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusColor(booking.status)}`}>
                                                                    {booking.status.replace("_", " ")}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}