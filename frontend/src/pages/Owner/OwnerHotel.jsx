import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Building2, TrendingUp, BedDouble, CalendarCheck, User, LogOut, MapPin, Phone, Mail, AlertCircle, CheckCircle } from "lucide-react";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";
import { getOwnerHotels } from "../../services/hotelService";
import { toast } from "sonner";
import OwnerNav from "@/components/owner/OwnerNav";
import useLogout from "../../hooks/useLogout";




export default function OwnerHotel() {
    const { user } = useSelector((state) => state.auth);
    const [hotel, setHotel] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchHotel();
    }, []);

    const fetchHotel = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await getOwnerHotels();

            if (response.success && response.data) {
                // Owner can have multiple hotels, but for now we'll just show the first one
                const hotels = response.data.hotels || [];

                if (hotels.length > 0) {
                    setHotel(hotels[0]);
                } else {
                    setHotel(null);
                }
            } else {
                throw new Error(response.message || 'Failed to fetch hotel');
            }
        } catch (error) {
            console.error('Error fetching hotel:', error);
            setError(error.message || 'Failed to load hotel information');
            toast.error(error.message || 'Failed to load hotel information');
            setHotel(null);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusInfo = (status) => {
        switch (status) {
            case "active":
                return {
                    badgeClass: "bg-green-50 text-green-700 border-green-200",
                    icon: <CheckCircle className="h-5 w-5 text-green-600" />,
                    message: "Your hotel is active and visible to customers.",
                    borderClass: "border-green-200",
                    bgClass: "bg-green-50",
                };
            case "inactive":
            case "suspended":
                return {
                    badgeClass: "bg-red-50 text-red-700 border-red-200",
                    icon: <AlertCircle className="h-5 w-5 text-red-600" />,
                    message: "Your hotel is currently inactive.",
                    borderClass: "border-red-200",
                    bgClass: "bg-red-50",
                };
            default:
                return {
                    badgeClass: "bg-yellow-50 text-yellow-700 border-yellow-200",
                    icon: <AlertCircle className="h-5 w-5 text-yellow-600" />,
                    message: "Your hotel status is pending.",
                    borderClass: "border-yellow-200",
                    bgClass: "bg-yellow-50",
                };
        }
    };

    const handleLogout = useLogout();

    const statusInfo = hotel ? getStatusInfo(hotel.status) : null;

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
                                <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || "Hotel Owner"}</p>
                                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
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
                            <h2 className="text-2xl font-semibold text-gray-800">
                                {hotel ? "My Hotel" : "Register Your Hotel"}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {hotel
                                    ? "Manage your hotel information and details"
                                    : "Fill in your hotel details to get started"}
                            </p>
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
                            <p className="text-gray-500 mt-4">Loading hotel information...</p>
                        </div>
                    ) : hotel ? (
                        <div className="max-w-4xl space-y-6">
                            {/* Verification Status */}
                            {statusInfo && (
                                <div className={`${statusInfo.bgClass} border ${statusInfo.borderClass} rounded-xl p-6`}>
                                    <div className="flex items-center gap-4">
                                        {statusInfo.icon}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-gray-900">Hotel Status:</span>
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusInfo.badgeClass}`}>
                                                    {hotel.status.charAt(0).toUpperCase() + hotel.status.slice(1)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700 mt-1">{statusInfo.message}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Hotel Details Card */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-6 w-6 text-[#C9A962]" />
                                        <h3 className="text-xl font-bold text-gray-900">{hotel.hotel_name}</h3>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6">
                                    {/* Description */}
                                    {hotel.description && (
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-600 mb-2">Description</h4>
                                            <p className="text-gray-800 leading-relaxed">{hotel.description}</p>
                                        </div>
                                    )}

                                    {/* Location & Contact Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Location */}
                                        {hotel.location && (
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 p-2 bg-gray-100 rounded-lg">
                                                    <MapPin className="h-5 w-5 text-gray-600" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold text-gray-600 mb-1">Location</h4>
                                                    <p className="text-gray-900">{hotel.location}</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Phone */}
                                        {hotel.contact_phone && (
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 p-2 bg-gray-100 rounded-lg">
                                                    <Phone className="h-5 w-5 text-gray-600" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold text-gray-600 mb-1">Phone Number</h4>
                                                    <p className="text-gray-900">{hotel.contact_phone}</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Email */}
                                        {hotel.contact_email && (
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 p-2 bg-gray-100 rounded-lg">
                                                    <Mail className="h-5 w-5 text-gray-600" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold text-gray-600 mb-1">Email Address</h4>
                                                    <p className="text-gray-900">{hotel.contact_email}</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Hotel Type */}
                                        {hotel.hotel_type && (
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 p-2 bg-gray-100 rounded-lg">
                                                    <Building2 className="h-5 w-5 text-gray-600" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-semibold text-gray-600 mb-1">Hotel Type</h4>
                                                    <p className="text-gray-900">{hotel.hotel_type}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
                                            <p className="text-sm text-blue-700 font-medium mb-1">Total Rooms</p>
                                            <p className="text-2xl font-bold text-blue-900">{hotel.total_rooms || 0}</p>
                                        </div>
                                        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
                                            <p className="text-sm text-green-700 font-medium mb-1">Available Rooms</p>
                                            <p className="text-2xl font-bold text-green-900">{hotel.available_rooms || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-2xl mx-auto text-center py-12">
                            <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12">
                                <Building2 className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Hotel Found</h3>
                                <p className="text-gray-600 mb-6">
                                    You don't have a hotel registered yet. Please submit a hotel application and wait for admin approval.
                                </p>
                                <a
                                    href="/user/hotel-application"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium"
                                >
                                    Submit Hotel Application
                                </a>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}