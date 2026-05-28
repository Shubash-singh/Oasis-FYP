import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { BedDouble, CalendarDays, Users, TrendingUp, User, LogOut, Search, Mail, Phone, CalendarDays as Calendar } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";
import Pagination from "@/components/ui/Pagination";
import bookingService from "@/services/bookingService";
import { toast } from "sonner";
import OwnerNav from "../../components/owner/OwnerNav";

import useLogout from "../../hooks/useLogout";

export default function OwnerGuests() {
    const { user } = useSelector((state) => state.auth);
    const [guests, setGuests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => {
        fetchGuests();
    }, []);

    const fetchGuests = async () => {
        try {
            setIsLoading(true);
            const response = await bookingService.getOwnerGuests();
            if (response.success) {
                setGuests(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching guests:", error);
            toast.error("Failed to load guests");
        } finally {
            setIsLoading(false);
        }
    };

    const filteredGuests = guests.filter(guest =>
        guest.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        guest.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        guest.phone?.includes(searchQuery)
    );

    // Pagination logic
    const totalPages = Math.ceil(filteredGuests.length / itemsPerPage);
    const paginatedGuests = filteredGuests.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    // Calculate statistics
    const totalGuests = guests.length;
    const totalRevenue = guests.reduce((sum, guest) => sum + (guest.total_spent || 0), 0);
    const totalBookings = guests.reduce((sum, guest) => sum + (guest.booking_count || 0), 0);
    const avgSpending = totalGuests > 0 ? totalRevenue / totalGuests : 0;

    const handleLogout = useLogout();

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
                            <h2 className="text-2xl font-semibold text-gray-800">Guest Management</h2>
                            <p className="text-sm text-gray-500 mt-1">View and manage your hotel's guest profiles</p>
                        </div>

                        <div className="flex items-center gap-4">
                            <NotificationDropdown />
                            <button className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 rounded-lg">
                                <div className="w-8 h-8 bg-[#C9A962] rounded-full flex items-center justify-center">
                                    <User size={16} className="text-white" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Hotel Owner</span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-y-auto p-8">
                    {/* Statistics Cards */}
                    <div className="grid grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Total Guests</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{totalGuests}</p>
                                </div>
                                <div className="p-3 bg-purple-50 rounded-lg">
                                    <Users className="text-purple-600" size={24} />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{totalBookings}</p>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <CalendarDays className="text-blue-600" size={24} />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">
                                        NRP {totalRevenue.toLocaleString()}
                                    </p>
                                </div>
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <TrendingUp className="text-green-600" size={24} />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Avg. Spending</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">
                                        NRP {Math.round(avgSpending).toLocaleString()}
                                    </p>
                                </div>
                                <div className="p-3 bg-orange-50 rounded-lg">
                                    <User className="text-orange-600" size={24} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="mb-6">
                        <div className="relative max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search by name, email, or phone..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 bg-white border-gray-200"
                            />
                        </div>
                    </div>

                    {/* Guests Table */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-5 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">
                                My Guests ({filteredGuests.length})
                            </h3>
                        </div>

                        <div className="p-6">
                            {isLoading ? (
                                <div className="text-center py-12">
                                    <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                                    <p className="text-gray-500 mt-4">Loading guests...</p>
                                </div>
                            ) : filteredGuests.length === 0 ? (
                                <div className="text-center py-12">
                                    <Users className="mx-auto h-12 w-12 text-gray-300" />
                                    <p className="text-gray-500 mt-4">
                                        {searchQuery ? "No guests found matching your search." : "No guests yet."}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-hidden">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-gray-200">
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Guest</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Phone</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Joined</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Bookings</th>
                                                    <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Total Spent</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {paginatedGuests.map((guest) => (
                                                    <tr key={guest.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C9A962] to-[#B8984E] flex items-center justify-center">
                                                                    <User className="h-5 w-5 text-white" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-semibold text-gray-900">
                                                                        {guest.full_name || "Guest"}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">ID: {guest.id}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <Mail className="h-4 w-4 text-gray-400" />
                                                                <span className="text-sm text-gray-700">
                                                                    {guest.email || "N/A"}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <Phone className="h-4 w-4 text-gray-400" />
                                                                <span className="text-sm text-gray-700">
                                                                    {guest.phone || "N/A"}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <Calendar className="h-4 w-4 text-gray-400" />
                                                                <span className="text-sm text-gray-700">
                                                                    {guest.created_at ? format(new Date(guest.created_at), "MMM dd, yyyy") : "N/A"}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                                {guest.booking_count} booking{guest.booking_count !== 1 ? "s" : ""}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-4 text-right">
                                                            <span className="text-sm font-bold text-gray-900">
                                                                NRP {guest.total_spent.toLocaleString()}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        onPageChange={setCurrentPage}
                                        itemsPerPage={itemsPerPage}
                                        totalItems={filteredGuests.length}
                                        onItemsPerPageChange={setItemsPerPage}
                                        showItemsPerPage={true}
                                    />
                                </>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
