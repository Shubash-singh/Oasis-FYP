
import { useEffect, useState } from "react";
import { Building2, DoorOpen, CalendarCheck, DollarSign, Clock, AlertCircle, User, LogOut, TrendingUp, BedDouble, Hotel } from "lucide-react";
import { format } from "date-fns";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";
import { useNavigate } from "react-router-dom";
import OwnerNav from "@/components/owner/OwnerNav";
import bookingService from "../../services/bookingService";
import { getOwnerRooms } from "../../services/roomService";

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
    const [user, setUser] = useState(null);

    const router = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [roomsResponse, bookingsData] = await Promise.all([
                getOwnerRooms(),
                bookingService.getOwnerBookings()
            ]);

            // Handle Room/Hotel Data
            // apiClient returns response.data, so roomsResponse is the actual data object if interceptor handles it, 
            // or response object. Let's assume standard axios response structure if no interceptor transforms it.
            // Based on roomService: return await apiClient.get(...)
            // If apiClient is axios instance: result is { data: { success: true, data: { ... } } }
            // Let's check api.js content to be sure, but usually safe to access response.data

            const hotelData = roomsResponse.data?.hotel;
            const roomsData = roomsResponse.data?.rooms || [];

            // Handle Bookings Data
            const bookings = Array.isArray(bookingsData) ? bookingsData : [];

            // Calculate Stats
            const totalRevenue = bookings.reduce((acc, booking) => {
                if (['confirmed', 'checked_in', 'checked_out'].includes(booking.status)) {
                    return acc + (booking.total_amount || 0);
                }
                return acc;
            }, 0);

            setStats({
                totalRooms: roomsData.length,
                totalBookings: bookings.length,
                pendingBookings: bookings.filter(b => b.status === "pending").length,
                totalRevenue,
                hotelStatus: hotelData?.status || "pending",
                hasHotel: !!hotelData,
                hotelName: hotelData?.name || "",
                hotelLocation: hotelData?.location || "",
            });

            setRecentBookings(bookings.slice(0, 5));
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setIsLoading(false);
        }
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
            case "active":
            case "approved":
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200">
                        Verified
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
        localStorage.removeItem('token');
        localStorage.removeItem('user');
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

                    <OwnerNav />
                    <div className="p-4 border-t border-gray-200">
                        <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'Hotel Owner'}</p>
                                    <p className="text-xs text-gray-500 truncate">{user?.email || 'owner@hotel.com'}</p>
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

                <OwnerNav />

                <div className="p-4 border-t border-gray-200">
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
                                <User size={20} className="text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'Hotel Owner'}</p>
                                <p className="text-xs text-gray-500 truncate">{user?.email || 'owner@hotel.com'}</p>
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
                            <button className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 rounded-lg">
                                <div className="w-8 h-8 bg-[#C9A962] rounded-full flex items-center justify-center">
                                    <User size={16} className="text-white" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">{user?.name || 'Owner'}</span>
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
                            {(stats.hotelStatus === "pending" || stats.hotelStatus === "" || !stats.hotelStatus) && stats.hotelStatus !== "active" && (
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
                                                        <tr key={booking._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                            <td className="py-4 px-4">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                                                        <User size={14} className="text-gray-600" />
                                                                    </div>
                                                                    <span className="text-sm font-medium text-gray-900">
                                                                        {booking.profiles?.full_name || booking.user_id?.name || "Guest"}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <p className="text-sm font-medium text-gray-900">Room {booking.room_id?.room_number}</p>
                                                                <p className="text-xs text-gray-500">{booking.room_id?.room_type}</p>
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
                                                                    ${booking.total_amount?.toLocaleString()}
                                                                </span>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusColor(booking.status)}`}>
                                                                    {booking.status?.replace("_", " ")}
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