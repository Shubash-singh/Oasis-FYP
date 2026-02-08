import { useEffect, useState } from "react";
import { BedDouble, CalendarDays, Users, DollarSign, TrendingUp, Clock, User, LogOut, Settings } from "lucide-react";
import { format } from "date-fns";
import { NotificationDropdown } from "../../components/admin/NotificationDropdown";
import { AdminSidebar } from "../../components/admin/AdminSidebar";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRooms: 0,
    totalBookings: 0,
    totalGuests: 0,
    totalRevenue: 0,
    occupancyRate: 0,
    pendingCheckIns: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const mockStats = {
          totalRooms: 25,
          totalBookings: 48,
          totalGuests: 35,
          totalRevenue: 45600,
          occupancyRate: 72,
          pendingCheckIns: 5,
        };

        const mockBookings = [
          {
            id: "1",
            guest_name: "John Doe",
            room_number: "101",
            check_in: "2025-02-10",
            check_out: "2025-02-15",
            status: "confirmed",
            total_amount: 850,
          },
          {
            id: "2",
            guest_name: "Jane Smith",
            room_number: "205",
            check_in: "2025-02-08",
            check_out: "2025-02-12",
            status: "checked_in",
            total_amount: 1200,
          },
          {
            id: "3",
            guest_name: "Mike Johnson",
            room_number: "310",
            check_in: "2025-02-05",
            check_out: "2025-02-08",
            status: "checked_out",
            total_amount: 950,
          },
          {
            id: "4",
            guest_name: "Sarah Williams",
            room_number: "412",
            check_in: "2025-02-12",
            check_out: "2025-02-18",
            status: "pending",
            total_amount: 1500,
          },
          {
            id: "5",
            guest_name: "David Brown",
            room_number: "203",
            check_in: "2025-02-09",
            check_out: "2025-02-11",
            status: "confirmed",
            total_amount: 600,
          },
        ];

        await new Promise(resolve => setTimeout(resolve, 1000));

        setStats(mockStats);
        setRecentBookings(mockBookings);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "checked_in":
        return "bg-green-50 text-green-700 border-green-200";
      case "checked_out":
        return "bg-gray-50 text-gray-700 border-gray-200";
      case "pending":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "cancelled":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const handleLogout = () => {
    console.log("Logging out...");
    window.location.href = "/auth";
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
 <AdminSidebar activePage="dashboard" />


      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">Dashboard</h2>
              <p className="text-sm text-gray-500 mt-1">Welcome back! Here's what's happening today.</p>
            </div>

            <div className="flex items-center gap-4">
              <NotificationDropdown />
              <button className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 rounded-lg">
                <div className="w-8 h-8 bg-[#C9A962] rounded-full flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700">Admin</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            {/* Total Rooms */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Rooms</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalRooms}</p>
                </div>
                <div className="p-3 bg-indigo-50 rounded-lg">
                  <BedDouble className="text-indigo-600" size={24} />
                </div>
              </div>
            </div>

            {/* Total Bookings */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalBookings}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <CalendarDays className="text-blue-600" size={24} />
                </div>
              </div>
            </div>

            {/* Total Guests */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Guests</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalGuests}</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Users className="text-purple-600" size={24} />
                </div>
              </div>
            </div>

            {/* Total Revenue */}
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

            {/* Occupancy Rate */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Occupancy Rate</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.occupancyRate}%</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <TrendingUp className="text-orange-600" size={24} />
                </div>
              </div>
            </div>

            {/* Pending Check-ins */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Pending Check-ins</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingCheckIns}</p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <Clock className="text-yellow-600" size={24} />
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
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-gray-500 mt-4">Loading...</p>
                </div>
              ) : recentBookings.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No bookings yet.</p>
                  <p className="text-sm text-gray-400 mt-1">Bookings will appear here once guests start booking.</p>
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
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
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
                              <span className="font-medium text-gray-900">{booking.guest_name}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-medium text-gray-700">{booking.room_number}</span>
                          </td>
                          <td className="py-4 px-4 text-gray-600">
                            {format(new Date(booking.check_in), "MMM dd, yyyy")}
                          </td>
                          <td className="py-4 px-4 text-gray-600">
                            {format(new Date(booking.check_out), "MMM dd, yyyy")}
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
                              {booking.status.replace("_", " ").charAt(0).toUpperCase() + booking.status.replace("_", " ").slice(1)}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-semibold text-gray-900">${booking.total_amount.toLocaleString()}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}