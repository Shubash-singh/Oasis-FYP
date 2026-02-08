import { useEffect, useState } from "react";
import { Building2, TrendingUp, BedDouble, CalendarCheck, User, LogOut, Search, CheckCircle, XCircle, LogIn, LogOut as LogOutIcon } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";

export default function OwnerBookings() {
  const [bookings, setBookings] = useState([]);
  const [hotelId, setHotelId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock hotel ID - set to null for "no hotel" state
    const mockHotelId = "hotel-1";

    // Mock bookings data
    const mockBookings = [
      {
        id: "booking-1",
        room_id: "room-1",
        user_id: "user-1",
        check_in: "2025-02-10",
        check_out: "2025-02-15",
        guests: 2,
        total_amount: 750,
        status: "confirmed",
        special_requests: "Late check-in requested",
        created_at: "2025-02-05T10:30:00",
        rooms: {
          room_number: "101",
          room_type: "Standard",
        },
        guest_name: "John Smith",
        guest_email: "john.smith@email.com",
      },
      {
        id: "booking-2",
        room_id: "room-2",
        user_id: "user-2",
        check_in: "2025-02-12",
        check_out: "2025-02-16",
        guests: 3,
        total_amount: 1000,
        status: "pending",
        special_requests: null,
        created_at: "2025-02-08T14:20:00",
        rooms: {
          room_number: "205",
          room_type: "Deluxe",
        },
        guest_name: "Sarah Johnson",
        guest_email: "sarah.j@email.com",
      },
      {
        id: "booking-3",
        room_id: "room-3",
        user_id: "user-3",
        check_in: "2025-02-08",
        check_out: "2025-02-11",
        guests: 4,
        total_amount: 1200,
        status: "checked_in",
        special_requests: "Early check-in needed",
        created_at: "2025-02-03T09:15:00",
        rooms: {
          room_number: "310",
          room_type: "Suite",
        },
        guest_name: "Michael Chen",
        guest_email: "m.chen@email.com",
      },
      {
        id: "booking-4",
        room_id: "room-1",
        user_id: "user-4",
        check_in: "2025-02-15",
        check_out: "2025-02-18",
        guests: 2,
        total_amount: 450,
        status: "pending",
        special_requests: "Ground floor room preferred",
        created_at: "2025-02-07T16:45:00",
        rooms: {
          room_number: "102",
          room_type: "Standard",
        },
        guest_name: "Emma Davis",
        guest_email: "emma.davis@email.com",
      },
      {
        id: "booking-5",
        room_id: "room-5",
        user_id: "user-5",
        check_in: "2025-02-20",
        check_out: "2025-02-25",
        guests: 6,
        total_amount: 4000,
        status: "confirmed",
        special_requests: "Anniversary celebration - flowers requested",
        created_at: "2025-02-06T11:00:00",
        rooms: {
          room_number: "501",
          room_type: "Presidential",
        },
        guest_name: "Robert Williams",
        guest_email: "r.williams@email.com",
      },
      {
        id: "booking-6",
        room_id: "room-2",
        user_id: "user-6",
        check_in: "2025-02-05",
        check_out: "2025-02-07",
        guests: 2,
        total_amount: 500,
        status: "checked_out",
        special_requests: null,
        created_at: "2025-02-01T13:30:00",
        rooms: {
          room_number: "205",
          room_type: "Deluxe",
        },
        guest_name: "Lisa Anderson",
        guest_email: "lisa.a@email.com",
      },
      {
        id: "booking-7",
        room_id: "room-3",
        user_id: "user-7",
        check_in: "2025-01-28",
        check_out: "2025-01-30",
        guests: 3,
        total_amount: 800,
        status: "cancelled",
        special_requests: "Vegetarian breakfast option",
        created_at: "2025-01-25T08:20:00",
        rooms: {
          room_number: "310",
          room_type: "Suite",
        },
        guest_name: "David Martinez",
        guest_email: "d.martinez@email.com",
      },
    ];

    setHotelId(mockHotelId);
    setBookings(mockBookings);
    setIsLoading(false);
  };

  const updateBookingStatus = async (bookingId, newStatus) => {
    setBookings(bookings.map(booking => 
      booking.id === bookingId 
        ? { ...booking, status: newStatus }
        : booking
    ));
    alert(`Booking ${newStatus.replace("_", " ")} successfully!`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "confirmed":
        return "bg-blue-50 text-blue-700 border-blue-200";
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

  const handleLogout = () => {
    console.log("Logging out...");
    window.location.href = "/auth";
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.rooms?.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.rooms?.room_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.guest_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // No hotel registered state
  if (!isLoading && !hotelId) {
    return (
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800">Oasis <span className="text-[#C9A962]">Gateways</span></h1>
            <p className="text-xs text-gray-500 mt-1">Hotel Owner Portal</p>
          </div>

          <nav className="px-4 space-y-1 flex-1">
            <a href="/owner/dashboard" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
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
            <a href="/owner/bookings" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-[#C9A962] rounded-lg">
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
              You need to register your hotel to view bookings.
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
          <a href="/owner" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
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
          <a href="/owner/bookings" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-[#C9A962] rounded-lg">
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
              <h2 className="text-2xl font-semibold text-gray-800">Bookings Management</h2>
              <p className="text-sm text-gray-500 mt-1">Manage reservations for your hotel</p>
            </div>

            <div className="flex items-center gap-4">
              <NotificationDropdown />
              <button className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 rounded-lg">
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
              <p className="text-gray-500 mt-4">Loading bookings...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Filters Bar */}
              <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by room, guest name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-white border-gray-200"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48 bg-white border-gray-200">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="checked_in">Checked In</SelectItem>
                    <SelectItem value="checked_out">Checked Out</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Bookings Table */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">
                    All Bookings ({filteredBookings.length})
                  </h3>
                </div>

                <div className="p-6">
                  {filteredBookings.length === 0 ? (
                    <div className="text-center py-12">
                      <CalendarCheck className="mx-auto h-12 w-12 text-gray-300" />
                      <p className="text-gray-500 mt-4">
                        {searchQuery || statusFilter !== "all"
                          ? "No bookings found matching your filters."
                          : "No bookings yet."}
                      </p>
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
                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Guests</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                            <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredBookings.map((booking) => (
                            <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                    <User size={14} className="text-gray-600" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{booking.guest_name}</p>
                                    <p className="text-xs text-gray-500">{booking.guest_email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <p className="text-sm font-medium text-gray-900">Room {booking.rooms?.room_number}</p>
                                <p className="text-xs text-gray-500">{booking.rooms?.room_type}</p>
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
                                <span className="text-sm text-gray-700">{booking.guests}</span>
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
                              <td className="py-4 px-4">
                                <div className="flex items-center justify-end gap-1">
                                  {booking.status === "pending" && (
                                    <>
                                      <button
                                        onClick={() => updateBookingStatus(booking.id, "confirmed")}
                                        className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                        title="Confirm Booking"
                                      >
                                        <CheckCircle className="h-4 w-4" />
                                      </button>
                                      <button
                                        onClick={() => updateBookingStatus(booking.id, "cancelled")}
                                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Cancel Booking"
                                      >
                                        <XCircle className="h-4 w-4" />
                                      </button>
                                    </>
                                  )}
                                  {booking.status === "confirmed" && (
                                    <button
                                      onClick={() => updateBookingStatus(booking.id, "checked_in")}
                                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                      title="Check In"
                                    >
                                      <LogIn className="h-4 w-4" />
                                    </button>
                                  )}
                                  {booking.status === "checked_in" && (
                                    <button
                                      onClick={() => updateBookingStatus(booking.id, "checked_out")}
                                      className="p-2 text-gray-600 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                                      title="Check Out"
                                    >
                                      <LogOutIcon className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>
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