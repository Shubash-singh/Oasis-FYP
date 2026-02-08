import { useEffect, useState } from "react";
import { BedDouble, CalendarDays, Users, TrendingUp, User, LogOut, Search, Eye, CheckCircle, XCircle, LogIn, LogOut as LogOutIcon } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NotificationDropdown } from "../../components/admin/NotificationDropdown";
import { AdminSidebar } from "../../components/admin/AdminSidebar";

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockBookings = [
      {
        id: "BK001-2025-001",
        room_id: "1",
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
          hotels: { name: "Oasis Gateways Downtown" }
        },
        profiles: { 
          full_name: "John Doe", 
          email: "john.doe@email.com", 
          phone: "+1 (555) 123-4567" 
        }
      },
      {
        id: "BK001-2025-002",
        room_id: "2",
        user_id: "user-2",
        check_in: "2025-02-08",
        check_out: "2025-02-12",
        guests: 3,
        total_amount: 1000,
        status: "checked_in",
        special_requests: null,
        created_at: "2025-02-01T14:20:00",
        rooms: { 
          room_number: "205", 
          room_type: "Deluxe",
          hotels: { name: "Oasis Gateways Downtown" }
        },
        profiles: { 
          full_name: "Jane Smith", 
          email: "jane.smith@email.com", 
          phone: "+1 (555) 234-5678" 
        }
      },
      {
        id: "BK001-2025-003",
        room_id: "3",
        user_id: "user-3",
        check_in: "2025-02-05",
        check_out: "2025-02-08",
        guests: 4,
        total_amount: 1200,
        status: "checked_out",
        special_requests: "Early check-in needed",
        created_at: "2025-01-28T09:15:00",
        rooms: { 
          room_number: "310", 
          room_type: "Suite",
          hotels: { name: "Oasis Gateways Downtown" }
        },
        profiles: { 
          full_name: "Mike Johnson", 
          email: "mike.johnson@email.com", 
          phone: "+1 (555) 345-6789" 
        }
      },
      {
        id: "BK002-2025-004",
        room_id: "4",
        user_id: "user-4",
        check_in: "2025-02-12",
        check_out: "2025-02-18",
        guests: 2,
        total_amount: 720,
        status: "pending",
        special_requests: "Ground floor room preferred",
        created_at: "2025-02-06T16:45:00",
        rooms: { 
          room_number: "102", 
          room_type: "Standard",
          hotels: { name: "Oasis Gateways Beach" }
        },
        profiles: { 
          full_name: "Sarah Williams", 
          email: "sarah.williams@email.com", 
          phone: "+1 (555) 456-7890" 
        }
      },
      {
        id: "BK002-2025-005",
        room_id: "5",
        user_id: "user-5",
        check_in: "2025-02-09",
        check_out: "2025-02-11",
        guests: 6,
        total_amount: 1600,
        status: "confirmed",
        special_requests: "Anniversary celebration - flowers requested",
        created_at: "2025-02-03T11:00:00",
        rooms: { 
          room_number: "501", 
          room_type: "Presidential",
          hotels: { name: "Oasis Gateways Beach" }
        },
        profiles: { 
          full_name: "David Brown", 
          email: "david.brown@email.com", 
          phone: "+1 (555) 567-8901" 
        }
      },
      {
        id: "BK001-2025-006",
        room_id: "2",
        user_id: "user-6",
        check_in: "2025-02-14",
        check_out: "2025-02-16",
        guests: 2,
        total_amount: 500,
        status: "pending",
        special_requests: null,
        created_at: "2025-02-07T13:30:00",
        rooms: { 
          room_number: "205", 
          room_type: "Deluxe",
          hotels: { name: "Oasis Gateways Downtown" }
        },
        profiles: { 
          full_name: "Emily Davis", 
          email: "emily.davis@email.com", 
          phone: "+1 (555) 678-9012" 
        }
      },
      {
        id: "BK003-2025-007",
        room_id: "7",
        user_id: "user-7",
        check_in: "2025-01-30",
        check_out: "2025-02-02",
        guests: 3,
        total_amount: 900,
        status: "cancelled",
        special_requests: "Vegetarian breakfast option",
        created_at: "2025-01-25T08:20:00",
        rooms: { 
          room_number: "203", 
          room_type: "Deluxe",
          hotels: { name: "Oasis Gateways Mountain" }
        },
        profiles: { 
          full_name: "Robert Martinez", 
          email: "robert.martinez@email.com", 
          phone: "+1 (555) 789-0123" 
        }
      },
      {
        id: "BK001-2025-008",
        room_id: "1",
        user_id: "user-8",
        check_in: "2025-02-20",
        check_out: "2025-02-25",
        guests: 2,
        total_amount: 750,
        status: "confirmed",
        special_requests: "Quiet room away from elevator",
        created_at: "2025-02-08T15:10:00",
        rooms: { 
          room_number: "101", 
          room_type: "Standard",
          hotels: { name: "Oasis Gateways Downtown" }
        },
        profiles: { 
          full_name: "Lisa Anderson", 
          email: "lisa.anderson@email.com", 
          phone: "+1 (555) 890-1234" 
        }
      },
    ];
    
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

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.rooms?.room_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
    <AdminSidebar activePage="bookings" />



      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800">Bookings Management</h2>
              <p className="text-sm text-gray-500 mt-1">Manage guest reservations and check-ins</p>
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
          {/* Filters Bar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by guest, room, or booking ID..."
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
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-gray-500 mt-4">Loading bookings...</p>
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarDays className="mx-auto h-12 w-12 text-gray-300" />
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
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Booking ID</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Guest</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Room</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Check-in</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Check-out</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Guests</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((booking) => (
                        <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-4">
                            <span className="text-sm font-mono text-gray-900">{booking.id}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                <User size={14} className="text-gray-600" />
                              </div>
                              <span className="text-sm font-medium text-gray-900">
                                {booking.profiles?.full_name || "Guest"}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Room {booking.rooms?.room_number}
                              </p>
                              <p className="text-xs text-gray-500">
                                {booking.rooms?.room_type} · {booking.rooms?.hotels?.name}
                              </p>
                            </div>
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
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusColor(booking.status)}`}>
                              {booking.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm font-semibold text-gray-900">
                              ${booking.total_amount.toLocaleString()}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setSelectedBooking(booking)}
                                className="p-2 text-gray-600 hover:text-[#C9A962] hover:bg-gray-100 rounded-lg transition-colors"
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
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
        </main>
      </div>

      {/* Booking Details Dialog */}
      <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-900">Booking Details</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6 mt-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Booking ID</p>
                  <p className="text-sm font-mono text-gray-900">{selectedBooking.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Status</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusColor(selectedBooking.status)}`}>
                    {selectedBooking.status.replace("_", " ")}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Guest Information</h4>
                <div className="space-y-2">
                  <p className="text-sm text-gray-900">{selectedBooking.profiles?.full_name}</p>
                  <p className="text-sm text-gray-600">{selectedBooking.profiles?.email}</p>
                  {selectedBooking.profiles?.phone && (
                    <p className="text-sm text-gray-600">{selectedBooking.profiles?.phone}</p>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Room Details</h4>
                <div className="space-y-2">
                  <p className="text-sm text-gray-900">
                    Room {selectedBooking.rooms?.room_number} - {selectedBooking.rooms?.room_type}
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedBooking.rooms?.hotels?.name}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Stay Information</h4>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Check-in</p>
                    <p className="text-sm text-gray-900">
                      {format(new Date(selectedBooking.check_in), "EEEE, MMMM dd, yyyy")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Check-out</p>
                    <p className="text-sm text-gray-900">
                      {format(new Date(selectedBooking.check_out), "EEEE, MMMM dd, yyyy")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Number of Guests</p>
                    <p className="text-sm text-gray-900">{selectedBooking.guests}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Total Amount</p>
                    <p className="text-lg font-bold text-gray-900">
                      ${selectedBooking.total_amount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {selectedBooking.special_requests && (
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Special Requests</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
                    {selectedBooking.special_requests}
                  </p>
                </div>
              )}

              <div className="border-t border-gray-200 pt-6">
                <p className="text-xs text-gray-500">
                  Booking created on {format(new Date(selectedBooking.created_at), "MMMM dd, yyyy 'at' h:mm a")}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}