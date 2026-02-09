import { useEffect, useState } from "react";
import { BedDouble, CalendarDays, Users, TrendingUp, User, LogOut, Plus, Pencil, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import Pagination from "@/components/ui/Pagination";
import { getAllRooms, deleteRoom, createRoom, updateRoom } from "@/services/roomService";
import { getAllHotels } from "@/services/hotelService";
import { toast } from "sonner";

export default function AdminRooms() {
    const [rooms, setRooms] = useState([]);
    const [hotels, setHotels] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);

    const [formData, setFormData] = useState({
        hotel_id: "",
        room_number: "",
        room_type: "Standard",
        price_per_night: "",
        capacity: "2",
        description: "",
        amenities: "",
        is_available: true,
    });

    useEffect(() => {
        fetchRooms();
        fetchHotels();
    }, []);

    const fetchRooms = async () => {
        try {
            setIsLoading(true);
            const response = await getAllRooms();
            if (response.success) {
                setRooms(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching rooms:", error);
            toast.error("Failed to load rooms");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchHotels = async () => {
        try {
            const response = await getAllHotels({ limit: 100 });
            if (response.success) {
                setHotels(response.data.hotels || []);
            }
        } catch (error) {
            console.error("Error fetching hotels:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingRoom) {
                const response = await updateRoom(editingRoom._id, formData);
                if (response.success) {
                    toast.success("Room updated successfully!");
                    fetchRooms();
                }
            } else {
                const response = await createRoom(formData); // Note: this might need hotel selection logic in service
                if (response.success) {
                    toast.success("Room added successfully!");
                    fetchRooms();
                }
            }

            setIsDialogOpen(false);
            resetForm();
        } catch (error) {
            toast.error(error.message || "Failed to save room");
        }
    };

    const handleEdit = (room) => {
        setEditingRoom(room);
        setFormData({
            hotel_id: room.hotel_id,
            room_number: room.room_number,
            room_type: room.room_type,
            price_per_night: room.price_per_night.toString(),
            capacity: room.capacity.toString(),
            description: room.description || "",
            amenities: room.amenities?.join(", ") || "",
            is_available: room.is_available,
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (roomId) => {
        if (!confirm("Are you sure you want to delete this room?")) return;

        try {
            const response = await deleteRoom(roomId);
            if (response.success) {
                toast.success("Room deleted successfully!");
                fetchRooms();
            }
        } catch (error) {
            toast.error(error.message || "Failed to delete room");
        }
    };

    const resetForm = () => {
        setEditingRoom(null);
        setFormData({
            hotel_id: "",
            room_number: "",
            room_type: "Standard",
            price_per_night: "",
            capacity: "2",
            description: "",
            amenities: "",
            is_available: true,
        });
    };

    const handleLogout = () => {
        console.log("Logging out...");
        window.location.href = "/auth";
    };

    const filteredRooms = rooms.filter(room =>
        room.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.room_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.hotel_id?.hotel_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Pagination logic
    const totalPages = Math.ceil(filteredRooms.length / itemsPerPage);
    const paginatedRooms = filteredRooms.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}

            <AdminSidebar activePage="rooms2" />


            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-800">Rooms Management</h2>
                            <p className="text-sm text-gray-500 mt-1">Manage hotel rooms and availability</p>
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
                    {/* Actions Bar */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="relative w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search by room number, type, or hotel..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 bg-white border-gray-200"
                            />
                        </div>

                        <Dialog open={isDialogOpen} onOpenChange={(open) => {
                            setIsDialogOpen(open);
                            if (!open) resetForm();
                        }}>
                            <DialogTrigger asChild>
                                <button className="flex items-center gap-2 px-4 py-2 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium">
                                    <Plus className="h-5 w-5" />
                                    Add New Room
                                </button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl bg-white">
                                <DialogHeader>
                                    <DialogTitle className="text-xl font-semibold text-gray-900">
                                        {editingRoom ? "Edit Room" : "Add New Room"}
                                    </DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-gray-700">Hotel</Label>
                                        <Select
                                            value={formData.hotel_id}
                                            onValueChange={(value) => setFormData({ ...formData, hotel_id: value })}
                                        >
                                            <SelectTrigger className="bg-white border-gray-200">
                                                <SelectValue placeholder="Select hotel" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {hotels.map((hotel) => (
                                                    <SelectItem key={hotel.id} value={hotel.id}>
                                                        {hotel.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-gray-700">Room Number</Label>
                                            <Input
                                                value={formData.room_number}
                                                onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                                                placeholder="101"
                                                required
                                                className="bg-white border-gray-200"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-gray-700">Room Type</Label>
                                            <Select
                                                value={formData.room_type}
                                                onValueChange={(value) => setFormData({ ...formData, room_type: value })}
                                            >
                                                <SelectTrigger className="bg-white border-gray-200">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Standard">Standard</SelectItem>
                                                    <SelectItem value="Deluxe">Deluxe</SelectItem>
                                                    <SelectItem value="Suite">Suite</SelectItem>
                                                    <SelectItem value="Presidential">Presidential</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-gray-700">Price per Night ($)</Label>
                                            <Input
                                                type="number"
                                                value={formData.price_per_night}
                                                onChange={(e) => setFormData({ ...formData, price_per_night: e.target.value })}
                                                placeholder="199"
                                                required
                                                className="bg-white border-gray-200"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium text-gray-700">Capacity (Guests)</Label>
                                            <Input
                                                type="number"
                                                value={formData.capacity}
                                                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                                placeholder="2"
                                                required
                                                className="bg-white border-gray-200"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-gray-700">Description</Label>
                                        <Textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Enter room description..."
                                            rows={3}
                                            className="bg-white border-gray-200 resize-none"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium text-gray-700">Amenities (comma-separated)</Label>
                                        <Input
                                            value={formData.amenities}
                                            onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                                            placeholder="WiFi, TV, Mini Bar, Air Conditioning"
                                            className="bg-white border-gray-200"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2 pt-2">
                                        <input
                                            type="checkbox"
                                            id="is_available"
                                            checked={formData.is_available}
                                            onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                                            className="w-4 h-4 rounded border-gray-300 text-[#C9A962] focus:ring-[#C9A962]"
                                        />
                                        <Label htmlFor="is_available" className="text-sm font-medium text-gray-700 cursor-pointer">
                                            Available for booking
                                        </Label>
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsDialogOpen(false)}
                                            className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 px-4 py-2.5 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium"
                                        >
                                            {editingRoom ? "Update Room" : "Add Room"}
                                        </button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Rooms Table */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-5 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">
                                All Rooms ({filteredRooms.length})
                            </h3>
                        </div>

                        <div className="p-6">
                            {isLoading ? (
                                <div className="text-center py-12">
                                    <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                                    <p className="text-gray-500 mt-4">Loading rooms...</p>
                                </div>
                            ) : filteredRooms.length === 0 ? (
                                <div className="text-center py-12">
                                    <BedDouble className="mx-auto h-12 w-12 text-gray-300" />
                                    <p className="text-gray-500 mt-4">
                                        {hotels.length === 0
                                            ? "Please add a hotel first before adding rooms."
                                            : searchQuery
                                                ? "No rooms found matching your search."
                                                : "No rooms found. Add your first room to get started."}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-hidden">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-gray-200">
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Room #</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Hotel</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Price/Night</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Capacity</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Amenities</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                                    <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {paginatedRooms.map((room) => (
                                                    <tr key={room._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                        <td className="py-4 px-4">
                                                            <span className="font-semibold text-gray-900">{room.room_number}</span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className="text-gray-700">{room.hotel_id?.hotel_name || "N/A"}</span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                                {room.room_type}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className="font-semibold text-gray-900">${room.price_per_night}</span>
                                                            <span className="text-gray-500 text-sm">/night</span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className="text-gray-700">{room.capacity} guests</span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex flex-wrap gap-1">
                                                                {room.amenities?.slice(0, 2).map((amenity, idx) => (
                                                                    <span key={idx} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                                                                        {amenity}
                                                                    </span>
                                                                ))}
                                                                {room.amenities?.length > 2 && (
                                                                    <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                                                                        +{room.amenities.length - 2}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${room.status === 'booked'
                                                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                                                : room.is_available
                                                                    ? "bg-green-50 text-green-700 border-green-200"
                                                                    : "bg-red-50 text-red-700 border-red-200"
                                                                }`}>
                                                                {room.status === 'booked' ? "Booked" : room.is_available ? "Available" : "Unavailable"}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <button
                                                                    onClick={() => handleEdit(room)}
                                                                    className="p-2 text-gray-600 hover:text-[#C9A962] hover:bg-gray-100 rounded-lg transition-colors"
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(room._id)}
                                                                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </div>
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
                                        totalItems={filteredRooms.length}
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