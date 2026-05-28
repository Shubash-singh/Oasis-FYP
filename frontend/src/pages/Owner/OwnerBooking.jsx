import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
// import Sidebar from "../../";
import Header from "../../components/layout/Header";
import { Search, Filter, Calendar, CheckCircle, XCircle, Clock, MoreVertical, Eye, ChevronLeft, ChevronRight, User, Mail, Phone, MapPin, Building2, LogOut, Hotel, LogIn, LogOut as LogOutIcon } from "lucide-react";
import bookingService from "../../services/bookingService";
import { getOwnerHotels } from "../../services/hotelService";
import { toast } from "sonner";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Pagination from "@/components/ui/Pagination";
import OwnerNav from "@/components/owner/OwnerNav";
import { NotificationDropdown } from "../../components/admin/NotificationDropdown";
import useLogout from "../../hooks/useLogout";

export default function OwnerBookings() {
  const { user } = useSelector((state) => state.auth);
  const [bookings, setBookings] = useState([]);
  const [hotel, setHotel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      // Fetch user's hotels
      const hotelResponse = await getOwnerHotels();
      const hotels = hotelResponse.data?.hotels || [];

      if (hotels && hotels.length > 0) {
        setHotel(hotels[0]);
        // Only fetch bookings if a hotel exists
        const bookingData = await bookingService.getOwnerBookings();
        setBookings(bookingData);
      } else {
        setHotel(null);
      }

      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
      setIsLoading(false);
    }
  };

  const fetchBookings = async () => {
    // This can be kept if needed for refreshes or integrated into fetchData
    try {
      const data = await bookingService.getOwnerBookings();
      setBookings(data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to load bookings");
    }
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await bookingService.updateBookingStatus(bookingId, newStatus);
      setBookings(bookings.map(booking =>
        booking._id === bookingId ? { ...booking, status: newStatus } : booking
      ));
      toast.success(`Booking status updated to ${newStatus.replace("_", " ")}`);
    } catch (error) {
      console.error("Error updating booking status:", error);
      toast.error("Failed to update booking status");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "checked_in":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "checked_out":
        return "bg-gray-100 text-gray-700 border-gray-200";
      case "pending":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "cancelled":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const handleLogout = useLogout();


  const filteredBookings = bookings.filter(booking => {
    const matchesSearch =
      (booking.profiles?.full_name || booking.user_id?.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.room_id?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchTerm]); // Corrected dependency array
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="flex h-screen bg-gray-50">
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800">
              Oasis <span className="text-[#C9A962]">Gateways</span>
            </h1>
            <p className="text-xs text-gray-500 mt-1">Hotel Owner Portal</p>
          </div>

          <OwnerNav />

          <div className="p-4 border-t border-gray-200 mt-auto">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
                  <User size={20} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {user?.name || "Hotel Owner"}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email}
                  </p>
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

        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="text-center max-w-md">
            <Building2 className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No Hotel Registered
            </h2>
            <p className="text-gray-500 mb-6">
              You need to register your hotel before you can manage bookings.
            </p>
            <button
              onClick={() => navigate("/owner/hotel")}
              className="px-6 py-3 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium"
            >
              Register Your Hotel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Oasis <span className="text-[#C9A962]">Gateways</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">Hotel Owner Portal</p>
        </div>

        <OwnerNav />

        <div className="p-4 border-t border-gray-200 mt-auto">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
                <User size={20} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {user?.name || "Hotel Owner"}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email}
                </p>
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

      <div className="flex-1 flex flex-col overflow-hidden transition-all duration-300">
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">
                Bookings Management
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Manage your hotel bookings
              </p>
            </div>

            <div className="flex items-center gap-4">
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

        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">

            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex  items-center justify-between mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <Calendar size={24} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">{bookings.length}</h3>
                <p className="text-sm text-gray-500">Total Bookings</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                    <CheckCircle size={24} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {bookings.filter(b => b.status === "confirmed").length}
                </h3>
                <p className="text-sm text-gray-500">Confirmed</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                    <Clock size={24} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {bookings.filter(b => b.status === "pending").length}
                </h3>
                <p className="text-sm text-gray-500">Pending</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-red-50 text-red-600 rounded-lg">
                    <XCircle size={24} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {bookings.filter(b => b.status === "cancelled").length}
                </h3>
                <p className="text-sm text-gray-500">Cancelled</p>
              </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-row gap-4 justify-between items-center">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by guest, ID, or room..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A962]/20 focus:border-[#C9A962]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <select
                  className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A962]/20 focus:border-[#C9A962]"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Booking ID</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Guest</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Room</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Check-in/Out</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Amount</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Payment</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {isLoading ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                          <div className="flex justify-center items-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]"></div>
                            <span className="ml-2">Loading bookings...</span>
                          </div>
                        </td>
                      </tr>
                    ) : paginatedBookings.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                          No bookings found matching your criteria
                        </td>
                      </tr>
                    ) : (
                      paginatedBookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-mono text-sm text-gray-600">#{booking._id.slice(-6)}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 text-xs font-bold">
                                {(booking.profiles?.full_name || booking.user_id?.name || "Guest").charAt(0)}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{booking.profiles?.full_name || booking.user_id?.name || "Guest"}</p>
                                <p className="text-xs text-gray-500">{booking.profiles?.email || booking.user_id?.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-gray-900 font-medium">Room {booking.room_id?.room_number}</p>
                            <p className="text-xs text-gray-500">{booking.room_id?.room_type}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-600">
                              <p>{booking.check_in ? format(new Date(booking.check_in), "MMM dd, yyyy") : "N/A"}</p>
                              <p className="text-gray-400">to</p>
                              <p>{booking.check_out ? format(new Date(booking.check_out), "MMM dd, yyyy") : "N/A"}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-900">NRP {booking.total_amount?.toLocaleString()}</p>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              booking.payment_status === 'completed' ? 'bg-green-100 text-green-700' : 
                              booking.payment_status === 'failed' ? 'bg-red-100 text-red-700' : 
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {booking.payment_status || 'Pending'}
                            </span>
                            {booking.transaction_id && <p className="text-[10px] text-gray-400 mt-1 uppercase">ID: {booking.transaction_id.slice(-8)}</p>}
                          </td>

                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(booking.status)}`}>
                              {booking.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setSelectedBooking(booking)}
                                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                                title="View Details"
                              >
                                <Eye size={18} />
                              </button>
                              {booking.status === "pending" && (
                                <>
                                  <button
                                    onClick={() => handleStatusUpdate(booking._id, "confirmed")}
                                    className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-colors"
                                    title="Confirm Booking"
                                  >
                                    <CheckCircle size={18} />
                                  </button>
                                  <button
                                    onClick={() => handleStatusUpdate(booking._id, "cancelled")}
                                    className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                    title="Cancel Booking"
                                  >
                                    <XCircle size={18} />
                                  </button>
                                </>
                              )}
                              {booking.status === "confirmed" && (
                                <button
                                  onClick={() => handleStatusUpdate(booking._id, "checked_in")}
                                  className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                                  title="Check In"
                                >
                                  <LogIn size={18} />
                                </button>
                              )}
                              {booking.status === "checked_in" && (
                                <button
                                  onClick={() => handleStatusUpdate(booking._id, "checked_out")}
                                  className="p-2 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors"
                                  title="Check Out"
                                >
                                  <LogOutIcon size={18} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {!isLoading && filteredBookings.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredBookings.length}
                  onItemsPerPageChange={setItemsPerPage}
                  showItemsPerPage={true}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Booking Details Modal */}
      <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
        <DialogContent className="max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Booking Details</DialogTitle>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-6 mt-4">
              {/* Status Banner */}
              <div className={`p-4 rounded-xl flex items-center justify-between ${getStatusColor(selectedBooking.status)} bg-opacity-10`}>
                <div className="flex items-center gap-2">
                  <span className="font-semibold capitalize">{selectedBooking.status.replace("_", " ")}</span>
                </div>
                <span className="text-sm font-medium opacity-75">
                  ID: {selectedBooking._id}
                </span>
              </div>

              {/* Guest Info */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <User size={20} className="text-[#C9A962]" />
                  Guest Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Full Name</p>
                    <p className="font-medium text-gray-900">{selectedBooking.profiles?.full_name || selectedBooking.user_id?.name || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Email</p>
                    <p className="font-medium text-gray-900 flex items-center gap-2">
                      <Mail size={14} />
                      {selectedBooking.profiles?.email || selectedBooking.user_id?.email || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Phone</p>
                    <p className="font-medium text-gray-900 flex items-center gap-2">
                      <Phone size={14} />
                      {selectedBooking.phone || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Guests</p>
                    <p className="font-medium text-gray-900">
                      {selectedBooking.guests} {selectedBooking.guests === 1 ? 'Guest' : 'Guests'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Room Info */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Hotel size={20} className="text-[#C9A962]" />
                  Room Details
                </h3>
                <div className="flex gap-4 mb-4">
                  <img
                    src={selectedBooking.room_id?.primary_image || selectedBooking.room_id?.images?.[0] || "/placeholder-room.jpg"}
                    alt={selectedBooking.room_id?.room_type}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  <div>
                    <p className="font-bold text-gray-900 text-lg">{selectedBooking.room_id?.room_type}</p>
                    <p className="text-gray-600">Room {selectedBooking.room_id?.room_number}</p>
                    <p className="text-sm text-gray-500">{selectedBooking.room_id?.capacity} Guests • ${selectedBooking.room_id?.price_per_night}/night</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Check-in</p>
                    <p className="font-medium text-gray-900">
                      {selectedBooking.check_in ? format(new Date(selectedBooking.check_in), "EEEE, MMM dd, yyyy") : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Check-out</p>
                    <p className="font-medium text-gray-900">
                      {selectedBooking.check_out ? format(new Date(selectedBooking.check_out), "EEEE, MMM dd, yyyy") : "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              {selectedBooking.special_requests && (
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
                  <h3 className="font-semibold text-gray-900 mb-2">Special Requests</h3>
                  <p className="text-gray-700">{selectedBooking.special_requests}</p>
                </div>
              )}

               {/* Payment Summary */}
               <div className="border-t border-gray-200 pt-6">
                 <div className="flex items-center justify-between mb-4">
                   <div>
                     <p className="text-sm text-gray-500">Payment Status</p>
                     <p className="text-xs text-gray-400">Method: {selectedBooking.payment_method?.toUpperCase() || 'KHALTI'}</p>
                   </div>
                   <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                     selectedBooking.payment_status === 'completed' ? 'bg-green-100 text-green-700' : 
                     selectedBooking.payment_status === 'failed' ? 'bg-red-100 text-red-700' : 
                     'bg-gray-100 text-gray-700'
                   }`}>
                     {selectedBooking.payment_status || 'Pending'}
                   </span>
                 </div>
                 {selectedBooking.transaction_id && (
                   <div className="flex justify-between text-sm mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100 italic">
                     <span className="text-gray-500">Transaction ID:</span>
                     <span className="font-mono font-bold">{selectedBooking.transaction_id}</span>
                   </div>
                 )}
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-gray-500">Total Amount</p>
                     <p className="text-xs text-gray-400">Including taxes & fees</p>
                   </div>
                   <p className="text-3xl font-bold text-gray-900">
                     NRP {selectedBooking.total_amount?.toLocaleString()}
                   </p>
                 </div>
               </div>

              {/* Action Buttons in Modal */}
              <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
                {selectedBooking.status === "pending" && (
                  <>
                    <button
                      onClick={() => {
                        handleStatusUpdate(selectedBooking._id, "cancelled");
                        setSelectedBooking(null);
                      }}
                      className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                    >
                      Reject Booking
                    </button>
                    <button
                      onClick={() => {
                        handleStatusUpdate(selectedBooking._id, "confirmed");
                        setSelectedBooking(null);
                      }}
                      className="px-6 py-2 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium shadow-lg shadow-[#C9A962]/20"
                    >
                      Confirm Booking
                    </button>
                  </>
                )}
                {selectedBooking.status === "confirmed" && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedBooking._id, "checked_in");
                      setSelectedBooking(null);
                    }}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-lg shadow-blue-600/20"
                  >
                    Check In
                  </button>
                )}
                {selectedBooking.status === "checked_in" && (
                  <button
                    onClick={() => {
                      handleStatusUpdate(selectedBooking._id, "checked_out");
                      setSelectedBooking(null);
                    }}
                    className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium shadow-lg shadow-gray-600/20"
                  >
                    Check Out
                  </button>
                )}
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}