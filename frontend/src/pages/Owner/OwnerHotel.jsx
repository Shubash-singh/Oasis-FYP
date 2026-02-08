import { useEffect, useState } from "react";
import { Building2, TrendingUp, BedDouble, CalendarCheck, User, LogOut, MapPin, Phone, Mail, Save, AlertCircle, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";

export default function OwnerHotel() {
    const [hotel, setHotel] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        address: "",
        location: "",
        phone: "",
        email: "",
        image_url: "",
    });

    useEffect(() => {
        fetchHotel();
    }, []);

    const fetchHotel = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock hotel data - set to null for "no hotel" state, or populate for existing hotel
        const mockHotel = {
            id: "hotel-1",
            name: "Grand Plaza Hotel",
            description: "A luxurious 5-star hotel in the heart of Manhattan with premium amenities, world-class dining, and exceptional service. Perfect for both business and leisure travelers.",
            address: "123 Fifth Avenue",
            location: "New York, NY",
            phone: "+1 (555) 123-4567",
            email: "contact@grandplaza.com",
            image_url: "https://images.unsplash.com/photo-1566073771259-6a8506099945",
            verification_status: "approved", // Options: "pending", "approved", "rejected"
            owner_id: "owner-1",
        };

        if (mockHotel) {
            setHotel(mockHotel);
            setFormData({
                name: mockHotel.name || "",
                description: mockHotel.description || "",
                address: mockHotel.address || "",
                location: mockHotel.location || "",
                phone: mockHotel.phone || "",
                email: mockHotel.email || "",
                image_url: mockHotel.image_url || "",
            });
        }

        setIsLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            if (hotel) {
                // Update existing hotel
                const updatedHotel = {
                    ...hotel,
                    name: formData.name,
                    description: formData.description || null,
                    address: formData.address || null,
                    location: formData.location || null,
                    phone: formData.phone || null,
                    email: formData.email || null,
                    image_url: formData.image_url || null,
                };
                setHotel(updatedHotel);
                alert("Hotel updated successfully!");
            } else {
                // Create new hotel
                const newHotel = {
                    id: `hotel-${Date.now()}`,
                    name: formData.name,
                    description: formData.description || null,
                    address: formData.address || null,
                    location: formData.location || null,
                    phone: formData.phone || null,
                    email: formData.email || null,
                    image_url: formData.image_url || null,
                    owner_id: "owner-1",
                    verification_status: "pending",
                };
                setHotel(newHotel);
                alert("Hotel registered successfully! Your hotel has been submitted for admin verification.");
            }
        } catch (error) {
            alert("Error: " + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const getStatusInfo = (status) => {
        switch (status) {
            case "approved":
                return {
                    badgeClass: "bg-green-50 text-green-700 border-green-200",
                    icon: <CheckCircle className="h-5 w-5 text-green-600" />,
                    message: "Your hotel is verified and visible to customers.",
                    borderClass: "border-green-200",
                    bgClass: "bg-green-50",
                };
            case "rejected":
                return {
                    badgeClass: "bg-red-50 text-red-700 border-red-200",
                    icon: <AlertCircle className="h-5 w-5 text-red-600" />,
                    message: "Your hotel was not approved. Please update your details and resubmit.",
                    borderClass: "border-red-200",
                    bgClass: "bg-red-50",
                };
            default:
                return {
                    badgeClass: "bg-yellow-50 text-yellow-700 border-yellow-200",
                    icon: <AlertCircle className="h-5 w-5 text-yellow-600" />,
                    message: "Your hotel is pending admin verification.",
                    borderClass: "border-yellow-200",
                    bgClass: "bg-yellow-50",
                };
        }
    };

    const handleLogout = () => {
        console.log("Logging out...");
        window.location.href = "/auth";
    };

    const statusInfo = hotel ? getStatusInfo(hotel.verification_status) : null;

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
                    <a href="/owner/hotel" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-[#C9A962] rounded-lg">
                        <Building2 size={20} />
                        My Hotel
                    </a>
                    <a href="/owner/rooms" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">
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
                    ) : (
                        <div className="max-w-3xl space-y-6">
                            {/* Verification Status */}
                            {hotel && statusInfo && (
                                <div className={`${statusInfo.bgClass} border ${statusInfo.borderClass} rounded-xl p-6`}>
                                    <div className="flex items-center gap-4">
                                        {statusInfo.icon}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-gray-900">Verification Status:</span>
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusInfo.badgeClass}`}>
                                                    {hotel.verification_status.charAt(0).toUpperCase() + hotel.verification_status.slice(1)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700 mt-1">{statusInfo.message}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Hotel Form */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                                <div className="px-6 py-5 border-b border-gray-200">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-5 w-5 text-gray-600" />
                                        <h3 className="text-lg font-semibold text-gray-900">Hotel Details</h3>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Provide accurate information about your hotel. This will be reviewed by our admin team.
                                    </p>
                                </div>

                                <div className="p-6">
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                                                Hotel Name <span className="text-red-500">*</span>
                                            </Label>
                                            <Input
                                                id="name"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                placeholder="Enter hotel name"
                                                required
                                                className="bg-white border-gray-200"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                                                Description
                                            </Label>
                                            <Textarea
                                                id="description"
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                placeholder="Describe your hotel, amenities, and what makes it special..."
                                                rows={4}
                                                className="bg-white border-gray-200 resize-none"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="location" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                                    <MapPin className="h-4 w-4" />
                                                    City/Location
                                                </Label>
                                                <Input
                                                    id="location"
                                                    value={formData.location}
                                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                                    placeholder="e.g., New York, NY"
                                                    className="bg-white border-gray-200"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                                                    Full Address
                                                </Label>
                                                <Input
                                                    id="address"
                                                    value={formData.address}
                                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                                    placeholder="123 Main Street"
                                                    className="bg-white border-gray-200"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="phone" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                                    <Phone className="h-4 w-4" />
                                                    Phone Number
                                                </Label>
                                                <Input
                                                    id="phone"
                                                    type="tel"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    placeholder="+1 (555) 000-0000"
                                                    className="bg-white border-gray-200"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="email" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                                    <Mail className="h-4 w-4" />
                                                    Email Address
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    placeholder="contact@hotel.com"
                                                    className="bg-white border-gray-200"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="image_url" className="text-sm font-medium text-gray-700">
                                                Hotel Image URL
                                            </Label>
                                            <Input
                                                id="image_url"
                                                type="url"
                                                value={formData.image_url}
                                                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                                placeholder="https://example.com/hotel-image.jpg"
                                                className="bg-white border-gray-200"
                                            />
                                            {formData.image_url && (
                                                <div className="mt-3">
                                                    <img
                                                        src={formData.image_url}
                                                        alt="Hotel preview"
                                                        className="w-full h-48 object-cover rounded-lg border border-gray-200"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-4">
                                            <button
                                                type="submit"
                                                disabled={isSaving}
                                                className="flex items-center gap-2 px-6 py-3 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Save className="h-4 w-4" />
                                                {isSaving ? "Saving..." : hotel ? "Update Hotel" : "Submit for Verification"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}