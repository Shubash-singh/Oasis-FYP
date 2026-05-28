import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/Card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { User, Mail, Phone, Save, ArrowLeft, Calendar, CreditCard, Camera } from "lucide-react";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import userService from "../../services/userService";
import bookingService from "../../services/bookingService";
import { toast } from "sonner";
import { API_BASE_URL } from "../../services/api";

export default function CustomerProfile() {
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState({ totalBookings: 0, upcomingBookings: 0, totalSpent: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        avatar_url: "",
    });
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [userProfile, bookingsResponse] = await Promise.all([
                userService.getProfile(),
                bookingService.getMyBookings()
            ]);

            // Set profile and form data
            setProfile(userProfile);
            setFormData({
                full_name: userProfile.name || "",
                email: userProfile.email || "",
                phone: userProfile.phone || "",
                avatar_url: userProfile.avatar_url || "",
            });

            // Calculate stats from real bookings
            const bookings = bookingsResponse.data?.bookings || [];

            const totalBookings = bookings.length;
            const upcomingBookings = bookings.filter(b =>
                (b.status === "confirmed" || b.status === "pending") &&
                new Date(b.check_in) >= new Date()
            ).length;

            const totalSpent = bookings
                .filter(b => b.status !== "cancelled")
                .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

            setStats({ totalBookings, upcomingBookings, totalSpent });
        } catch (error) {
            console.error("Error fetching profile data:", error);
            toast.error("Failed to load profile information");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Please upload a valid image (JPEG, PNG, or WebP)");
            return;
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("File size must be less than 5MB");
            return;
        }

        const uploadData = new FormData();
        uploadData.append("profile_image", file);

        const loadingToast = toast.loading("Uploading image...");

        try {
            const response = await userService.uploadProfileImage(uploadData);
            if (response.success) {
                setProfile(prev => ({ ...prev, avatar_url: response.imageUrl }));
                setFormData(prev => ({ ...prev, avatar_url: response.imageUrl }));
                toast.success("Profile picture updated", { id: loadingToast });
            }
        } catch (error) {
            console.error("Upload error:", error);
            toast.error("Failed to upload image", { id: loadingToast });
        }
    };

    const getFullImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;

        // Derive backend URL from API_BASE_URL (remove /api)
        // More robust handling: remove trailing /api or api
        const baseUrl = API_BASE_URL.replace(/\/api\/?$/, '');
        const fullUrl = `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;

        console.log("Profile Image URL:", fullUrl);
        return fullUrl;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const response = await userService.updateProfile({
                full_name: formData.full_name,
                phone: formData.phone,
                avatar_url: formData.avatar_url
            });

            if (response.success) {
                setProfile(response.data);
                toast.success("Profile updated successfully");
            }
        } catch (error) {
            toast.error(error.message || "Error updating profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="pt-32 pb-16 flex flex-col items-center justify-center">
                    <div className="w-12 h-12 border-4 border-[#C5A059] border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-gray-500 font-medium">Loading your profile...</p>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <main className="pt-32 pb-16">
                <div className="container mx-auto px-6 max-w-5xl">
                    <div className="grid grid-cols-3 gap-8">
                        {/* Left Column - Profile Sidebar */}
                        <div className="lg:col-span-1 space-y-6">
                            <Card className="bg-white border-gray-200 overflow-hidden shadow-sm">
                                <div className="h-24 bg-gradient-to-r from-[#C5A059] to-[#E5C079]"></div>
                                <CardContent className="p-6 -mt-12 text-center">
                                    <div className="relative inline-block mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                        <img
                                            src={getFullImageUrl(profile?.avatar_url) || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.name || "User")}&background=C5A059&color=fff&size=128`}
                                            alt={profile?.name}
                                            className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-md mx-auto group-hover:opacity-75 transition-opacity"
                                            onError={(e) => {
                                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.name || "User")}&background=C5A059&color=fff&size=128`;
                                            }}
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Camera className="text-white h-8 w-8 drop-shadow-lg" />
                                        </div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            className="hidden"
                                            accept="image/*"
                                        />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">{profile?.name}</h2>
                                    <p className="text-sm text-gray-500 mb-1">{profile?.email}</p>
                                    <p className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 inline-block uppercase tracking-wider">
                                        {profile?.role || "Customer"}
                                    </p>

                                    <div className="mt-8 pt-6 border-t border-gray-100 text-left space-y-4">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="h-4 w-4 text-gray-400" />
                                            <span className="text-sm text-gray-600">Joined {new Date(profile?.createdAt || profile?.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Stats Card */}
                            <div className="grid grid-cols-1 gap-4">
                                <Card className="bg-white border-gray-200 shadow-sm">
                                    <CardContent className="p-5 flex items-center gap-4">
                                        <div className="p-3 rounded-xl bg-orange-50">
                                            <Calendar className="h-5 w-5 text-orange-600" />
                                        </div>
                                        <div>
                                            <p className="text-xl font-bold text-gray-900">{stats.totalBookings}</p>
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Bookings</p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white border-gray-200 shadow-sm">
                                    <CardContent className="p-5 flex items-center gap-4">
                                        <div className="p-3 rounded-xl bg-green-50">
                                            <Calendar className="h-5 w-5 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-xl font-bold text-gray-900">{stats.upcomingBookings}</p>
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Upcoming Stays</p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white border-gray-200 shadow-sm">
                                    <CardContent className="p-5 flex items-center gap-4">
                                        <div className="p-3 rounded-xl bg-[#C5A059]/10">
                                            <CreditCard className="h-5 w-5 text-[#C5A059]" />
                                        </div>
                                        <div>
                                            <p className="text-xl font-bold text-gray-900">NRP {stats.totalSpent.toLocaleString()}</p>
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Invested</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>

                        {/* Right Column - Edit Profile Form */}
                        <div className="lg:col-span-2 space-y-6">
                            <Card className="bg-white border-gray-200 shadow-sm overflow-hidden">
                                <CardHeader className="p-8 border-b border-gray-100">
                                    <CardTitle className="text-2xl font-serif text-gray-900">Account Settings</CardTitle>
                                    <CardDescription>
                                        Update your personal profile and account preferences
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-8">
                                    <form onSubmit={handleSubmit} className="space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                            <div className="space-y-2">
                                                <Label htmlFor="full_name" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                    <User className="h-4 w-4" />
                                                    Display Name
                                                </Label>
                                                <Input
                                                    id="full_name"
                                                    value={formData.full_name}
                                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                                    placeholder="Enter your full name"
                                                    className="h-11 focus-visible:ring-[#C5A059]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="email" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                    <Mail className="h-4 w-4" />
                                                    Email Address
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    value={formData.email}
                                                    disabled
                                                    className="h-11 bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed"
                                                />
                                                <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tight ml-1">
                                                    Primary account identifier (Read-only)
                                                </p>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                    <Phone className="h-4 w-4" />
                                                    Phone Contact
                                                </Label>
                                                <Input
                                                    id="phone"
                                                    type="tel"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    placeholder="+1 (555) 000-0000"
                                                    className="h-11 focus-visible:ring-[#C5A059]"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="avatar_url" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                    <Camera className="h-4 w-4" />
                                                    Avatar Image URL
                                                </Label>
                                                <Input
                                                    id="avatar_url"
                                                    type="text"
                                                    value={formData.avatar_url}
                                                    onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                                                    placeholder="https://images.unsplash.com/..."
                                                    className="h-11 focus-visible:ring-[#C5A059]"
                                                />
                                            </div>
                                        </div>

                                        <div className="pt-6 border-t border-gray-100 flex justify-end">
                                            <Button
                                                type="submit"
                                                disabled={isSaving}
                                                className="bg-[#C5A059] hover:bg-[#B38F48] text-white px-8 h-11 transition-all shadow-md active:scale-95 disabled:opacity-70"
                                            >
                                                {isSaving ? (
                                                    <>
                                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                                                        Processing...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save className="h-4 w-4 mr-2" />
                                                        Save Profile Settings
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </form>
                                </CardContent>
                            </Card>

                            <Card className="bg-white border-gray-200 shadow-sm border-l-4 border-l-red-100">
                                <CardContent className="p-6 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900">Privacy & Security</h3>
                                        <p className="text-sm text-gray-500">Enable two-factor authentication or manage your account visibility</p>
                                    </div>
                                    <Button variant="outline" className="border-gray-200 text-gray-600 hover:bg-gray-50">
                                        Configure
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}