import { useEffect, useState } from "react";
import { User, LogOut, Calendar, Hotel, MapPin, Users as UsersIcon, Search, Heart, Menu, X, Eye, XCircle, Star } from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import bookingService from "../../services/bookingService";
import reviewService from "../../services/reviewService";
import { toast } from "sonner";
import Header from "../../components/layout/Header";
import Pagination from "@/components/ui/Pagination";
import { API_BASE_URL } from "../../services/api";

export default function UserMyBookings() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewBooking, setReviewBooking] = useState(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await bookingService.getMyBookings();
        setBookings(data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching bookings:", error);
        toast.error("Failed to load your bookings");
        setIsLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!confirm("Are you sure you want to cancel this booking? This action cannot be undone.")) return;

    try {
      await bookingService.cancelBooking(bookingId);
      setBookings(bookings.map(booking =>
        booking._id === bookingId
          ? { ...booking, status: "cancelled" }
          : booking
      ));
      toast.success("Booking cancelled successfully. A confirmation email has been sent.");
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast.error("Failed to cancel booking. Please try again.");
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

  const handleLogout = () => {
    console.log("Logging out...");
    window.location.href = "/";
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
  };

  const handleOpenReview = (booking) => {
    setReviewBooking(booking);
    setReviewRating(5);
    setReviewComment("");
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) {
      toast.error("Please provide a comment for your review");
      return;
    }

    setIsSubmittingReview(true);
    try {
      await reviewService.createReview({
        hotel_id: reviewBooking.room_id?.hotel_id?._id || reviewBooking.room_id?.hotel_id,
        booking_id: reviewBooking._id,
        rating: reviewRating,
        comment: reviewComment
      });
      toast.success("Review submitted successfully!");
      setReviewModalOpen(false);
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/placeholder-room.jpg";
    if (imagePath.startsWith("http")) return imagePath;
    return `${API_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to page 1 on search
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    const matchesSearch =
      booking.room_id?.hotel_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking._id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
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
  }, [statusFilter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Top Navigation */}
      <Header />
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12 mt-12">
        {isLoading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-600 mt-4 text-lg">Loading your bookings...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header Section */}
            <div>
              <h1 className="text-5xl md:text-7xl font-serif mb-6 leading-tight italic">My Bookings</h1>
              <p className="text-gray-600 text-lg">Manage and track all your reservations in one place</p>
            </div>

            {/* Filter and Stats */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-900">{bookings.length}</p>
                    <p className="text-sm text-gray-500 mt-1">Total Bookings</p>
                  </div>
                  <div className="h-12 w-px bg-gray-200"></div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-emerald-600">
                      {bookings.filter(b => b.status === "confirmed" || b.status === "pending").length}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">Upcoming</p>
                  </div>
                  <div className="h-12 w-px bg-gray-200"></div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-600">
                      {bookings.filter(b => b.status === "completed").length}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">Completed</p>
                  </div>
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-56 bg-white border-gray-300">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Bookings</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-16 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calendar className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {statusFilter !== "all"
                    ? "No bookings match your selected filter. Try selecting a different status."
                    : "You haven't made any bookings yet. Start exploring our amazing hotels!"}
                </p>
                {statusFilter === "all" && (
                  <a href="/hotels" className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#C9A962] to-[#B8984E] text-white rounded-xl hover:shadow-lg transition-all font-semibold text-lg">
                    <Search size={20} />
                    Browse Hotels
                  </a>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {paginatedBookings.map((booking) => (
                  <div key={booking._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all">
                    <div className="md:flex">
                      {/* Hotel Image */}
                      <div className="md:w-80 h-64 md:h-auto relative">
                        <img
                          src={getImageUrl(booking.room_id?.primary_image || booking.room_id?.images?.[0])}
                          alt={booking.room_id?.room_type}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 right-4">
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold capitalize ${getStatusColor(booking.status)} shadow-md`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>

                      {/* Booking Details */}
                      <div className="flex-1 p-8">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">{booking.room_id?.hotel_id?.name}</h3>
                            <div className="flex items-center gap-2 text-gray-600">
                              <MapPin className="h-5 w-5" />
                              <span className="text-base">{booking.room_id?.hotel_id?.location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6 p-6 bg-gray-50 rounded-xl">
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Room</p>
                            <p className="text-base font-bold text-gray-900">Room {booking.room_id?.room_number}</p>
                            <p className="text-sm text-gray-600">{booking.room_id?.room_type} Room</p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Check-in</p>
                            <p className="text-base font-bold text-gray-900">
                              {format(new Date(booking.check_in), "MMM dd")}
                            </p>
                            <p className="text-sm text-gray-600">
                              {format(new Date(booking.check_in), "yyyy")}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Check-out</p>
                            <p className="text-base font-bold text-gray-900">
                              {format(new Date(booking.check_out), "MMM dd")}
                            </p>
                            <p className="text-sm text-gray-600">
                              {format(new Date(booking.check_out), "yyyy")}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Guests</p>
                            <p className="text-base font-bold text-gray-900 flex items-center gap-2">
                              <UsersIcon className="h-5 w-5" />
                              {booking.guests}
                            </p>
                            {/* Calculate nights */}
                            <p className="text-sm text-gray-600">{Math.ceil(Math.abs(new Date(booking.check_out) - new Date(booking.check_in)) / (1000 * 60 * 60 * 24))} nights</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Total Amount</p>
                            <p className="text-3xl font-bold text-gray-900">${booking.total_amount?.toLocaleString()}</p>
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setSelectedBooking(booking)}
                              className="px-6 py-3 bg-gray-100 text-gray-900 rounded-xl hover:bg-gray-200 transition-colors font-semibold"
                            >
                              View Details
                            </button>
                            {booking.status === "checked_out" && (
                              <button
                                onClick={() => handleOpenReview(booking)}
                                className="px-6 py-3 bg-[#C9A962] text-white rounded-xl hover:bg-[#B8984E] transition-colors font-semibold flex items-center gap-2"
                              >
                                <Star size={18} />
                                Write Review
                              </button>
                            )}
                            {(booking.status === "pending" || booking.status === "confirmed") && (
                              <button
                                onClick={() => handleCancelBooking(booking._id)}
                                className="px-6 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-semibold"
                              >
                                Cancel Booking
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <p className="text-sm text-gray-500">
                            Booking ID: <span className="font-mono font-semibold text-gray-700">{booking._id}</span>
                            {" • "}
                            Booked on {format(new Date(booking.createdAt), "MMM dd, yyyy")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredBookings.length}
                  onItemsPerPageChange={setItemsPerPage}
                  showItemsPerPage={true}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-4 gap-8">
            <div className="col-span-2">
              <h3 className="text-2xl font-bold mb-4">
                <span className="text-white">Oasis</span>
                <span className="text-[#C9A962]"> Gateways</span>
              </h3>
              <p className="text-gray-400">Your gateway to unforgettable stays around the world.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/" className="hover:text-[#C9A962]">Home</a></li>
                <li><a href="/hotels" className="hover:text-[#C9A962]">Browse Hotels</a></li>
                <li><a href="/bookings" className="hover:text-[#C9A962]">My Bookings</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/contact" className="hover:text-[#C9A962]">Contact Us</a></li>
                <li><a href="/faq" className="hover:text-[#C9A962]">FAQ</a></li>
                <li><a href="/help" className="hover:text-[#C9A962]">Help Center</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Oasis Gateways. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <Dialog open={reviewModalOpen} onOpenChange={setReviewModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex flex-col items-center gap-2">
              <label className="text-sm font-medium">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-8 w-8 ${star <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <label htmlFor="comment" className="text-sm font-medium">
                Your Experience
              </label>
              <Textarea
                id="comment"
                placeholder="Tell us about your stay..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={isSubmittingReview}
              className="bg-[#C9A962] hover:bg-[#B8984E] text-white"
            >
              {isSubmittingReview ? "Submitting..." : "Submit Review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking Details Modal */}
      <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
        <DialogContent className="max-w-3xl bg-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Booking Details</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6 mt-4">
              <div className="relative">
                <img
                  src={selectedBooking.room_id?.primary_image || selectedBooking.room_id?.images?.[0] || "/placeholder-room.jpg"}
                  alt={selectedBooking.room_id?.room_type}
                  className="w-full h-64 object-cover rounded-xl"
                />
                <div className="absolute top-4 right-4">
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold capitalize ${getStatusColor(selectedBooking.status)} shadow-md`}>
                    {selectedBooking.status}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900">{selectedBooking.room_id?.hotel_id?.name}</h3>
                <div className="flex items-center gap-2 mt-2 text-gray-600">
                  <MapPin className="h-5 w-5" />
                  <span>{selectedBooking.room_id?.hotel_id?.location}</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-6 grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Booking ID</p>
                  <p className="font-mono font-bold text-gray-900">{selectedBooking._id}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Booking Date</p>
                  <p className="text-gray-900">{format(new Date(selectedBooking.createdAt), "MMMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Room</p>
                  <p className="text-gray-900">Room {selectedBooking.room_id?.room_number} - {selectedBooking.room_id?.room_type}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Guests</p>
                  <p className="text-gray-900">{selectedBooking.guests} {selectedBooking.guests === 1 ? 'Guest' : 'Guests'}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Check-in</p>
                  <p className="text-gray-900">{format(new Date(selectedBooking.check_in), "EEEE, MMMM dd, yyyy")}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Check-out</p>
                  <p className="text-gray-900">{format(new Date(selectedBooking.check_out), "EEEE, MMMM dd, yyyy")}</p>
                </div>
              </div>

              {selectedBooking.amenities && selectedBooking.amenities.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-3">Room Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedBooking.amenities.map((amenity, idx) => (
                      <span key={idx} className="px-4 py-2 bg-[#C9A962]/10 text-[#C9A962] rounded-lg font-medium">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedBooking.special_requests && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-3">Special Requests</h4>
                  <p className="text-gray-700 bg-blue-50 p-4 rounded-xl border border-blue-100">
                    {selectedBooking.special_requests}
                  </p>
                </div>
              )}

              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-semibold text-gray-900">Total Amount</p>
                  <p className="text-3xl font-bold text-gray-900">${selectedBooking.total_amount?.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}