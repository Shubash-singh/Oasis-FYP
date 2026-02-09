import { useEffect, useState } from "react";
import { BedDouble, CalendarDays, Users, TrendingUp, User, LogOut, Search, Mail, Phone, CalendarDays as Calendar } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";
import { AdminSidebar } from "../../components/admin/AdminSidebar";
import Pagination from "@/components/ui/Pagination";

export default function AdminGuests() {
    const [guests, setGuests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => {
        fetchGuests();
    }, []);

    const fetchGuests = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const mockGuests = [
            {
                id: "user-1",
                full_name: "John Doe",
                email: "john.doe@email.com",
                phone: "+1 (555) 123-4567",
                created_at: "2024-01-15T10:30:00",
                booking_count: 3,
                total_spent: 2250,
            },
            {
                id: "user-2",
                full_name: "Jane Smith",
                email: "jane.smith@email.com",
                phone: "+1 (555) 234-5678",
                created_at: "2024-02-20T14:20:00",
                booking_count: 5,
                total_spent: 4800,
            },
            {
                id: "user-3",
                full_name: "Mike Johnson",
                email: "mike.johnson@email.com",
                phone: "+1 (555) 345-6789",
                created_at: "2024-03-10T09:15:00",
                booking_count: 2,
                total_spent: 1800,
            },
            {
                id: "user-4",
                full_name: "Sarah Williams",
                email: "sarah.williams@email.com",
                phone: "+1 (555) 456-7890",
                created_at: "2024-04-05T16:45:00",
                booking_count: 1,
                total_spent: 720,
            },
            {
                id: "user-5",
                full_name: "David Brown",
                email: "david.brown@email.com",
                phone: "+1 (555) 567-8901",
                created_at: "2024-05-12T11:00:00",
                booking_count: 4,
                total_spent: 3200,
            },
            {
                id: "user-6",
                full_name: "Emily Davis",
                email: "emily.davis@email.com",
                phone: "+1 (555) 678-9012",
                created_at: "2024-06-18T13:30:00",
                booking_count: 2,
                total_spent: 1500,
            },
            {
                id: "user-7",
                full_name: "Robert Martinez",
                email: "robert.martinez@email.com",
                phone: "+1 (555) 789-0123",
                created_at: "2024-07-22T08:20:00",
                booking_count: 1,
                total_spent: 900,
            },
            {
                id: "user-8",
                full_name: "Lisa Anderson",
                email: "lisa.anderson@email.com",
                phone: "+1 (555) 890-1234",
                created_at: "2024-08-30T15:10:00",
                booking_count: 6,
                total_spent: 5400,
            },
            {
                id: "user-9",
                full_name: "James Wilson",
                email: "james.wilson@email.com",
                phone: "+1 (555) 901-2345",
                created_at: "2024-09-14T10:45:00",
                booking_count: 3,
                total_spent: 2100,
            },
            {
                id: "user-10",
                full_name: "Jennifer Taylor",
                email: "jennifer.taylor@email.com",
                phone: "+1 (555) 012-3456",
                created_at: "2024-10-08T12:00:00",
                booking_count: 2,
                total_spent: 1600,
            },
            {
                id: "user-11",
                full_name: "Michael Garcia",
                email: "michael.garcia@email.com",
                phone: "+1 (555) 123-4568",
                created_at: "2024-11-25T09:30:00",
                booking_count: 1,
                total_spent: 450,
            },
            {
                id: "user-12",
                full_name: "Amanda Moore",
                email: "amanda.moore@email.com",
                phone: "+1 (555) 234-5679",
                created_at: "2024-12-10T14:50:00",
                booking_count: 7,
                total_spent: 6300,
            },
        ];

        setGuests(mockGuests);
        setIsLoading(false);
    };

    const handleLogout = () => {
        console.log("Logging out...");
        window.location.href = "/auth";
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
    const totalRevenue = guests.reduce((sum, guest) => sum + guest.total_spent, 0);
    const totalBookings = guests.reduce((sum, guest) => sum + guest.booking_count, 0);
    const avgSpending = totalGuests > 0 ? totalRevenue / totalGuests : 0;

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <AdminSidebar activePage="guests" />


            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-800">Guest Management</h2>
                            <p className="text-sm text-gray-500 mt-1">View and manage guest profiles</p>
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
                                        ${totalRevenue.toLocaleString()}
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
                                        ${Math.round(avgSpending).toLocaleString()}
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
                                All Guests ({filteredGuests.length})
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
                                                                    {format(new Date(guest.created_at), "MMM dd, yyyy")}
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
                                                                ${guest.total_spent.toLocaleString()}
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