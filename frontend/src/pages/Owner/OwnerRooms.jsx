import { useEffect, useState } from "react";
import { Building2, TrendingUp, BedDouble, CalendarCheck, User, LogOut, Plus, Pencil, Trash2, Search, AlertCircle, Upload, X, Image as ImageIcon } from "lucide-react";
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
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";

export default function OwnerRooms() {
    const [rooms, setRooms] = useState([]);
    const [hotel, setHotel] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [formData, setFormData] = useState({
        room_number: "",
        room_type: "Standard",
        price_per_night: "",
        capacity: "2",
        description: "",
        amenities: "",
        is_available: true,
        image: null,
    });

    useEffect(() => {
        fetchHotelAndRooms();
    }, []);

    const fetchHotelAndRooms = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock hotel data
        const mockHotel = {
            id: "hotel-1",
            name: "Grand Plaza Hotel",
            location: "New York, NY",
            verification_status: "approved", // Options: "pending", "approved", "rejected"
        };

        // Mock rooms data
        const mockRooms = [
            {
                id: "room-1",
                hotel_id: "hotel-1",
                room_number: "101",
                room_type: "Standard",
                price_per_night: 150,
                capacity: 2,
                description: "Cozy standard room with city view and modern amenities",
                amenities: ["WiFi", "TV", "Air Conditioning", "Mini Fridge"],
                is_available: true,
                image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500",
            },
            {
                id: "room-2",
                hotel_id: "hotel-1",
                room_number: "102",
                room_type: "Standard",
                price_per_night: 150,
                capacity: 2,
                description: "Comfortable standard room with all essential amenities",
                amenities: ["WiFi", "TV", "Air Conditioning"],
                is_available: true,
                image: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=500",
            },
            {
                id: "room-3",
                hotel_id: "hotel-1",
                room_number: "205",
                room_type: "Deluxe",
                price_per_night: 250,
                capacity: 3,
                description: "Spacious deluxe room with king bed and balcony",
                amenities: ["WiFi", "TV", "Mini Bar", "Balcony", "Safe"],
                is_available: true,
                image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500",
            },
            {
                id: "room-4",
                hotel_id: "hotel-1",
                room_number: "206",
                room_type: "Deluxe",
                price_per_night: 250,
                capacity: 3,
                description: "Elegant deluxe room with premium furnishings",
                amenities: ["WiFi", "TV", "Mini Bar", "Coffee Maker"],
                is_available: false,
                image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500",
            },
            {
                id: "room-5",
                hotel_id: "hotel-1",
                room_number: "310",
                room_type: "Suite",
                price_per_night: 400,
                capacity: 4,
                description: "Luxury suite with separate living area and ocean view",
                amenities: ["WiFi", "TV", "Mini Bar", "Jacuzzi", "Ocean View", "Kitchen"],
                is_available: true,
                image: "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=500",
            },
            {
                id: "room-6",
                hotel_id: "hotel-1",
                room_number: "501",
                room_type: "Presidential",
                price_per_night: 800,
                capacity: 6,
                description: "Presidential suite with panoramic views and private pool",
                amenities: ["WiFi", "TV", "Mini Bar", "Jacuzzi", "Private Pool", "Butler Service", "Chef Service"],
                is_available: true,
                image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=500",
            },
        ];

        setHotel(mockHotel);
        setRooms(mockRooms);
        setIsLoading(false);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                return;
            }

            setFormData({ ...formData, image: file });
            
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setFormData({ ...formData, image: null });
        setImagePreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!hotel) return;

        // In a real app, you would upload the image to a server/cloud storage
        // For now, we'll use the preview URL
        const imageUrl = imagePreview || formData.image;

        const roomData = {
            id: editingRoom ? editingRoom.id : `room-${Date.now()}`,
            hotel_id: hotel.id,
            room_number: formData.room_number,
            room_type: formData.room_type,
            price_per_night: parseFloat(formData.price_per_night),
            capacity: parseInt(formData.capacity),
            description: formData.description || null,
            amenities: formData.amenities ? formData.amenities.split(",").map((a) => a.trim()) : null,
            is_available: formData.is_available,
            image: imageUrl,
        };

        try {
            if (editingRoom) {
                setRooms(rooms.map(room => room.id === editingRoom.id ? roomData : room));
                alert("Room updated successfully!");
            } else {
                setRooms([...rooms, roomData]);
                alert("Room added successfully!");
            }

            setIsDialogOpen(false);
            resetForm();
        } catch (error) {
            alert("Error: " + error.message);
        }
    };

    const handleEdit = (room) => {
        setEditingRoom(room);
        setFormData({
            room_number: room.room_number,
            room_type: room.room_type,
            price_per_night: room.price_per_night.toString(),
            capacity: room.capacity.toString(),
            description: room.description || "",
            amenities: room.amenities?.join(", ") || "",
            is_available: room.is_available,
            image: room.image,
        });
        setImagePreview(room.image);
        setIsDialogOpen(true);
    };

    const handleDelete = async (roomId) => {
        if (!confirm("Are you sure you want to delete this room?")) return;

        try {
            setRooms(rooms.filter(room => room.id !== roomId));
            alert("Room deleted successfully!");
        } catch (error) {
            alert("Error: " + error.message);
        }
    };

    const resetForm = () => {
        setEditingRoom(null);
        setImagePreview(null);
        setFormData({
            room_number: "",
            room_type: "Standard",
            price_per_night: "",
            capacity: "2",
            description: "",
            amenities: "",
            is_available: true,
            image: null,
        });
    };

    const handleLogout = () => {
        console.log("Logging out...");
        window.location.href = "/auth";
    };

    const filteredRooms = rooms.filter(
        (room) =>
            room.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
            room.room_type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // No hotel registered state
    if (!isLoading && !hotel) {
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
                        <a href="/owner/rooms" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-[#C9A962] rounded-lg">
                            <BedDouble size={20} />
                            Rooms
                        </a>
                        <a href="/owner/bookings" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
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
                            You need to register your hotel before you can add rooms.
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
                    <a href="/owner/rooms" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-[#C9A962] rounded-lg">
                        <BedDouble size={20} />
                        Rooms
                    </a>
                    <a href="/owner/bookings" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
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
                            <h2 className="text-2xl font-semibold text-gray-800">Rooms Management</h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Manage your hotel rooms for {hotel?.name}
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
                            <p className="text-gray-500 mt-4">Loading rooms...</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Verification Warning */}
                            {hotel?.verification_status !== "approved" && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                                    <div className="flex items-start gap-4">
                                        <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-1" />
                                        <div>
                                            <p className="font-semibold text-yellow-800">Hotel Not Yet Verified</p>
                                            <p className="text-sm text-yellow-700 mt-1">
                                                Your rooms won't be visible to customers until your hotel is approved by the admin.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Actions Bar */}
                            <div className="flex items-center justify-between">
                                <div className="relative w-96">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="Search by room number or type..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 bg-white border-gray-200"
                                    />
                                </div>

                                <Dialog
                                    open={isDialogOpen}
                                    onOpenChange={(open) => {
                                        setIsDialogOpen(open);
                                        if (!open) resetForm();
                                    }}
                                >
                                    <DialogTrigger asChild>
                                        <button className="flex items-center gap-2 px-4 py-2 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium">
                                            <Plus className="h-5 w-5" />
                                            Add New Room
                                        </button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
                                        <DialogHeader>
                                            <DialogTitle className="text-xl font-semibold text-gray-900">
                                                {editingRoom ? "Edit Room" : "Add New Room"}
                                            </DialogTitle>
                                        </DialogHeader>
                                        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                                            {/* Image Upload Section */}
                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium text-gray-700">Room Image</Label>
                                                <div className="space-y-3">
                                                    {imagePreview ? (
                                                        <div className="relative w-full h-48 rounded-lg overflow-hidden border-2 border-gray-200">
                                                            <img
                                                                src={imagePreview}
                                                                alt="Room preview"
                                                                className="w-full h-full object-cover"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={removeImage}
                                                                className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-[#C9A962] hover:bg-gray-50 transition-colors">
                                                            <div className="flex flex-col items-center justify-center py-6">
                                                                <Upload className="h-10 w-10 text-gray-400 mb-3" />
                                                                <p className="text-sm font-medium text-gray-700 mb-1">
                                                                    Click to upload room image
                                                                </p>
                                                                <p className="text-xs text-gray-500">
                                                                    PNG, JPG or WEBP (max. 5MB)
                                                                </p>
                                                            </div>
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={handleImageChange}
                                                                className="hidden"
                                                            />
                                                        </label>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label className="text-sm font-medium text-gray-700">Room Number</Label>
                                                    <Input
                                                        value={formData.room_number}
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, room_number: e.target.value })
                                                        }
                                                        placeholder="101"
                                                        required
                                                        className="bg-white border-gray-200"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-sm font-medium text-gray-700">Room Type</Label>
                                                    <Select
                                                        value={formData.room_type}
                                                        onValueChange={(value) =>
                                                            setFormData({ ...formData, room_type: value })
                                                        }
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
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, price_per_night: e.target.value })
                                                        }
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
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, capacity: e.target.value })
                                                        }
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
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, description: e.target.value })
                                                    }
                                                    placeholder="Enter room description..."
                                                    rows={3}
                                                    className="bg-white border-gray-200 resize-none"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium text-gray-700">Amenities (comma-separated)</Label>
                                                <Input
                                                    value={formData.amenities}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, amenities: e.target.value })
                                                    }
                                                    placeholder="WiFi, TV, Mini Bar, Air Conditioning"
                                                    className="bg-white border-gray-200"
                                                />
                                            </div>

                                            <div className="flex items-center gap-2 pt-2">
                                                <input
                                                    type="checkbox"
                                                    id="is_available"
                                                    checked={formData.is_available}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, is_available: e.target.checked })
                                                    }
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
                                    {filteredRooms.length === 0 ? (
                                        <div className="text-center py-12">
                                            <BedDouble className="mx-auto h-12 w-12 text-gray-300" />
                                            <p className="text-gray-500 mt-4">
                                                {searchQuery
                                                    ? "No rooms found matching your search."
                                                    : "No rooms found. Add your first room to get started."}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="overflow-hidden">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b border-gray-200">
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Image</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Room #</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Price/Night</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Capacity</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Amenities</th>
                                                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                                        <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredRooms.map((room) => (
                                                        <tr key={room.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                            <td className="py-4 px-4">
                                                                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                                                                    {room.image ? (
                                                                        <img
                                                                            src={room.image}
                                                                            alt={`Room ${room.room_number}`}
                                                                            className="w-full h-full object-cover"
                                                                        />
                                                                    ) : (
                                                                        <div className="w-full h-full flex items-center justify-center">
                                                                            <ImageIcon className="h-6 w-6 text-gray-400" />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="py-4 px-4">
                                                                <span className="font-semibold text-gray-900">{room.room_number}</span>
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
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${room.is_available
                                                                        ? "bg-green-50 text-green-700 border-green-200"
                                                                        : "bg-red-50 text-red-700 border-red-200"
                                                                    }`}>
                                                                    {room.is_available ? "Available" : "Unavailable"}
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
                                                                        onClick={() => handleDelete(room.id)}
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