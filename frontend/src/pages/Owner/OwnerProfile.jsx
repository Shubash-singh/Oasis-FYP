import { useEffect, useState } from "react";
import { Building2, TrendingUp, BedDouble, CalendarCheck, User, LogOut, Mail, Phone, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NotificationDropdown } from "@/components/admin/NotificationDropdown";

export default function OwnerProfile() {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        avatar_url: "",
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock profile data
        const mockProfile = {
            id: "owner-user-123",
            full_name: "Marcus Wellington",
            email: "marcus.wellington@hotels.com",
            phone: "+1 (555) 123-4567",
            avatar_url: "https://ui-avatars.com/api/?name=Marcus+Wellington&background=C9A962&color=fff&size=128",
            created_at: "2024-01-15T10:30:00",
            role: "owner",
        };

        setProfile(mockProfile);
        setFormData({
            full_name: mockProfile.full_name || "",
            email: mockProfile.email || "",
            phone: mockProfile.phone || "",
            avatar_url: mockProfile.avatar_url || "",
        });
        setIsLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            const updatedProfile = {
                ...profile,
                full_name: formData.full_name || null,
                phone: formData.phone || null,
                avatar_url: formData.avatar_url || null,
            };

            setProfile(updatedProfile);
            alert("Profile updated successfully!");
        } catch (error) {
            alert("Error: " + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogout = () => {
        console.log("Logging out...");
        window.location.href = "/auth";
    };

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
                            <h2 className="text-2xl font-semibold text-gray-800">My Profile</h2>
                            <p className="text-sm text-gray-500 mt-1">Manage your personal information</p>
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
                <main className="w-full p-8 overflow-auto">
                    {isLoading ? (
                        <div className="text-center py-12">
                            <div className="inline-block w-8 h-8 border-4 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-gray-500 mt-4">Loading profile...</p>
                        </div>
                    ) : (
                        <div className="flex flex-row gap-6">
                            {/* Profile Form */}
                            <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm">
                                <div className="px-6 py-5 border-b border-gray-200">
                                    <div className="flex items-center gap-2">
                                        <User className="h-5 w-5 text-gray-600" />
                                        <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">Update your profile details below</p>
                                </div>

                                <div className="p-6">
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="full_name" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                                <User className="h-4 w-4" />
                                                Full Name
                                            </Label>
                                            <Input
                                                id="full_name"
                                                value={formData.full_name}
                                                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                                placeholder="John Doe"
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
                                                disabled
                                                className="bg-gray-100 border-gray-200 cursor-not-allowed"
                                            />
                                            <p className="text-xs text-gray-500">
                                                Email cannot be changed here
                                            </p>
                                        </div>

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
                                            <Label htmlFor="avatar_url" className="text-sm font-medium text-gray-700">
                                                Profile Picture URL
                                            </Label>
                                            <Input
                                                id="avatar_url"
                                                type="url"
                                                value={formData.avatar_url}
                                                onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                                                placeholder="https://example.com/avatar.jpg"
                                                className="bg-white border-gray-200"
                                            />
                                        </div>

                                        {formData.avatar_url && (
                                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                                <img
                                                    src={formData.avatar_url}
                                                    alt="Profile preview"
                                                    className="h-20 w-20 rounded-full object-cover border-2 border-[#C9A962]"
                                                    onError={(e) => {
                                                        e.target.style.display = "none";
                                                    }}
                                                />
                                                <p className="text-sm text-gray-600">Profile picture preview</p>
                                            </div>
                                        )}

                                        <div className="pt-4">
                                            <button
                                                type="submit"
                                                disabled={isSaving}
                                                className="flex items-center gap-2 px-6 py-3 bg-[#C9A962] text-white rounded-lg hover:bg-[#B8984E] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Save className="h-4 w-4" />
                                                {isSaving ? "Saving..." : "Save Changes"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>

                            {/* Account Info */}
                            <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm">
                                <div className="px-6 py-5 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-900">Account Information</h3>
                                </div>

                                <div className="p-6 space-y-4">
                                    <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                        <span className="text-sm font-medium text-gray-500">User ID</span>
                                        <span className="text-sm font-mono text-gray-900 bg-gray-50 px-3 py-1 rounded border border-gray-200">
                                            {profile?.id}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                        <span className="text-sm font-medium text-gray-500">Role</span>
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-50 text-purple-700 border border-purple-200">
                                            Hotel Owner
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-3">
                                        <span className="text-sm font-medium text-gray-500">Account Created</span>
                                        <span className="text-sm text-gray-900">
                                            {profile?.created_at
                                                ? new Date(profile.created_at).toLocaleDateString("en-US", {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                })
                                                : "N/A"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Security Notice */}
                            <div className="flex-1 bg-blue-50 border border-blue-200 rounded-xl p-6 h-32">
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <User className="h-5 w-5 text-blue-600" />
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-blue-900">Account Security</h4>
                                        <p className="text-sm text-blue-700 mt-1">
                                            Keep your account secure by using a strong password and enabling two-factor authentication. For password changes or security settings, please contact support.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}