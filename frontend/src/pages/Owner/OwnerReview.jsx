import { useEffect, useState } from "react";
import { Star, Building2, User, LogOut, MessageSquare, ThumbsUp, Filter, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import OwnerNav from "@/components/owner/OwnerNav";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";
import { format } from "date-fns";
import { getOwnerHotels } from "../../services/hotelService";
import reviewService from "../../services/reviewService";

export default function OwnerReviews() {
    const [reviews, setReviews] = useState([]);
    const [hotelId, setHotelId] = useState(null);
    const [averageRating, setAverageRating] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        avgRating: 0,
        fiveStar: 0,
        responseRate: 100
    });
    const [user, setUser] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            setIsLoading(true);

            // Get owner's hotel
            const hotelResponse = await getOwnerHotels();
            const hotels = hotelResponse.data?.hotels || [];

            if (hotels && hotels.length > 0) {
                const hotel = hotels[0];
                const hId = hotel._id;
                setHotelId(hId);

                // Get real reviews for this hotel
                const reviewsResponse = await reviewService.getHotelReviews(hId);
                const realReviews = reviewsResponse.data || reviewsResponse;

                setReviews(realReviews);

                // Calculate stats
                if (realReviews.length > 0) {
                    const avg = realReviews.reduce((sum, r) => sum + r.rating, 0) / realReviews.length;
                    const fiveStar = realReviews.filter(r => r.rating === 5).length;

                    setStats({
                        total: realReviews.length,
                        avgRating: avg,
                        fiveStar,
                        responseRate: 100 // Default or handle if implemented
                    });
                }
            } else {
                setHotelId(null);
                toast.info("Register a hotel to see reviews");
            }
        } catch (error) {
            console.error("Error fetching owner reviews:", error);
            toast.error("Failed to load reviews");
            // Fallback for safety or error UI
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = "/auth";
    };

    const renderStars = (rating) => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`h-4 w-4 ${star <= rating ? "text-yellow-400 fill-current" : "text-gray-200"
                            }`}
                    />
                ))}
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center">
                    <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-500 mt-4">Loading reviews...</p>
                </div>
            </div>
        );
    }

    // No Hotel State
    if (!hotelId) {
        return (
            <div className="flex h-screen bg-gray-50">
                <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                    <div className="p-6">
                        <h1 className="text-2xl font-bold text-gray-800">Oasis <span className="text-[#C9A962]">Gateways</span></h1>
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
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="text-center max-w-md">
                        <Building2 className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Hotel Registered</h2>
                        <p className="text-gray-500 mb-6">
                            You haven't registered a hotel yet. Create your hotel profile to start managing reviews.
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
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col transition-all duration-300">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-gray-800">Oasis <span className="text-[#C9A962]">Gateways</span></h1>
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
            <div className="flex-1 flex flex-col overflow-hidden transition-all duration-300">
                <header className="bg-white border-b border-gray-200 px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-800">Reviews & Ratings</h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Manage and respond to guest reviews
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
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
                                        <Star size={24} />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900">{stats.avgRating.toFixed(1)}</h3>
                                <p className="text-sm text-gray-500">Average Rating</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                                        <MessageSquare size={24} />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3>
                                <p className="text-sm text-gray-500">Total Reviews</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                                        <ThumbsUp size={24} />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900">{stats.fiveStar}</h3>
                                <p className="text-sm text-gray-500">5-Star Reviews</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                                        <Building2 size={24} />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900">High</h3>
                                <p className="text-sm text-gray-500">Satisfaction</p>
                            </div>
                        </div>

                        {/* Reviews List */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                            <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-900">Recent Reviews</h3>
                                <div className="flex gap-2">
                                    {/* Optional: Add Filter/Search details here if needed */}
                                </div>
                            </div>
                            <div className="divide-y divide-gray-100">
                                {reviews.length === 0 ? (
                                    <div className="text-center py-12 text-gray-500">
                                        No reviews found.
                                    </div>
                                ) : (
                                    reviews.map((review) => (
                                        <div key={review._id} className="p-6 hover:bg-gray-50 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-start gap-4">
                                                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold text-sm">
                                                        {(review.user_id?.name || "G").charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="text-sm font-semibold text-gray-900">
                                                                {review.user_id?.name || "Guest"}
                                                            </h4>
                                                            <span className="text-xs text-gray-500">•</span>
                                                            <span className="text-xs text-gray-500">
                                                                {format(new Date(review.createdAt), "MMM dd, yyyy")}
                                                            </span>
                                                        </div>
                                                        <div className="mt-1">
                                                            {renderStars(review.rating)}
                                                        </div>
                                                        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                                                            {review.comment}
                                                        </p>
                                                    </div>
                                                </div>
                                                {/* Optional: Add Reply button here */}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}