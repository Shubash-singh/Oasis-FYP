import { useEffect, useState } from "react";
import { BedDouble, CalendarDays, Users, DollarSign, TrendingUp, Clock, User, LogOut, Settings } from "lucide-react";
import { format } from "date-fns";
import { NotificationDropdown } from "../../components/admin/NotificationDropdown";
import { AdminSidebar } from "../../components/admin/AdminSidebar";
import * as hotelApplicationService from "../../services/hotelApplicationService";
import adminService from "../../services/adminService";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRooms: 0,
    totalBookings: 0,
    totalGuests: 0,
    totalRevenue: 0,
    occupancyRate: 0,
    pendingCheckIns: 0,
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        // Fetch real stats and applications
        const [statsResponse, appsResponse, platformStatsResponse] = await Promise.all([
          hotelApplicationService.getApplicationStats(),
          hotelApplicationService.getAllApplications({ limit: 5, sort_by: 'application_date', sort_order: 'desc' }),
          adminService.getPlatformStats()
        ]);

        if (statsResponse.success) {
          const s = statsResponse.data;
          setStats(prev => ({
            ...prev,
            totalApplications: s.total_applications || 0,
            pendingApplications: s.pending_applications || 0,
            approvedApplications: s.approved_applications || 0,
          }));
        }

        if (platformStatsResponse.success) {
          const ps = platformStatsResponse.data;
          setStats(prev => ({
            ...prev,
            totalRooms: ps.totalRooms || 0,
            totalBookings: ps.totalBookings || 0,
            totalGuests: ps.totalGuests || 0,
            totalRevenue: ps.totalRevenue || 0,
            occupancyRate: ps.occupancyRate || 0,
            pendingCheckIns: ps.pendingCheckIns || 0,
          }));
        }

        if (appsResponse.success) {
          setRecentRequests(appsResponse.data.applications || []);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        toast.error("Failed to load dashboard statistics");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-50 text-green-700 border-green-200";
      case "pending":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "declined":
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
          {/* Main Dashboard Stats */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            {/* Total Revenue */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm relative overflow-hidden group hover:border-[#C9A962] transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-green-50 rounded-bl-full opacity-50 -mr-8 -mt-8 transition-all group-hover:bg-green-100"></div>
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">${stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-xs text-green-600 mt-2 font-medium flex items-center gap-1">
                    <TrendingUp size={12} /> +12.5% from last month
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg text-green-600">
                  <DollarSign size={24} />
                </div>
              </div>
            </div>

            {/* Total Bookings */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm relative overflow-hidden group hover:border-[#C9A962] transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full opacity-50 -mr-8 -mt-8 transition-all group-hover:bg-blue-100"></div>
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalBookings}</p>
                  <p className="text-xs text-blue-600 mt-2 font-medium flex items-center gap-1">
                    <CalendarDays size={12} /> Platform-wide
                  </p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                  <CalendarDays size={24} />
                </div>
              </div>
            </div>

            {/* Total Users */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm relative overflow-hidden group hover:border-[#C9A962] transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-bl-full opacity-50 -mr-8 -mt-8 transition-all group-hover:bg-purple-100"></div>
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Customers</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalGuests}</p>
                  <p className="text-xs text-purple-600 mt-2 font-medium flex items-center gap-1">
                    <Users size={12} /> Registered users
                  </p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                  <Users size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Stats Grid */}
          <div className="grid grid-cols-6 gap-6 mb-8">
            {/* Total Applications */}
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Apps</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stats.totalApplications}</p>
              </div>
              <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                <Settings size={16} />
              </div>
            </div>

            {/* Pending Requests */}
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pending Apps</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stats.pendingApplications}</p>
              </div>
              <div className="w-8 h-8 bg-yellow-50 rounded-lg flex items-center justify-center text-yellow-600">
                <Clock size={16} />
              </div>
            </div>

            {/* Occupancy Rate */}
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Occupancy</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stats.occupancyRate}%</p>
              </div>
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center text-orange-600">
                <TrendingUp size={16} />
              </div>
            </div>

            {/* Active Rooms */}
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Rooms</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stats.totalRooms}</p>
              </div>
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
                <BedDouble size={16} />
              </div>
            </div>

            {/* Pending Check-ins */}
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Check-ins</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stats.pendingCheckIns}</p>
              </div>
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                <CalendarDays size={16} />
              </div>
            </div>

            {/* Approved Hotels */}
            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Hotels</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{stats.approvedApplications}</p>
              </div>
              <div className="w-8 h-8 bg-pink-50 rounded-lg flex items-center justify-center text-pink-600">
                <Users size={16} />
              </div>
            </div>
          </div>

          {/* Recent Hotel Requests */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Recent Hotel Requests</h3>
              <button
                onClick={() => window.location.href = '/admin/hotel-owners'}
                className="text-sm font-medium text-[#C9A962] hover:underline"
              >
                View All
              </button>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-gray-500 mt-4">Loading...</p>
                </div>
              ) : recentRequests.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No hotel requests yet.</p>
                  <p className="text-sm text-gray-400 mt-1">Applications from potential hotel owners will appear here.</p>
                </div>
              ) : (
                <div className="overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Hotel Name</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Applicant</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Rooms</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentRequests.map((request) => (
                        <tr key={request._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-4">
                            <span className="font-bold text-gray-900">{request.hotel_name}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600 text-xs">
                                {request.full_name?.charAt(0)}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 text-sm">{request.full_name}</p>
                                <p className="text-xs text-gray-500">{request.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-700 font-medium">
                            {request.number_of_rooms}
                          </td>
                          <td className="py-4 px-4 text-gray-600 text-sm">
                            {request.hotel_location}
                          </td>
                          <td className="py-4 px-4 text-gray-600 text-sm">
                            {format(new Date(request.application_date), "MMM dd, yyyy")}
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(request.status)}`}>
                              {request.status}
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
        </main>
      </div>
    </div>
  );
}