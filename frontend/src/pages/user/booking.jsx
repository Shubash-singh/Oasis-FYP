import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Calendar, Users, Maximize, Star, Check, Mail, Phone,
    User, ArrowLeft, ArrowRight, AlertTriangle
} from "lucide-react";
import Header from "../../components/layout/Header";
import bookingService from "../../services/bookingService";
import { getRoomById, checkRoomAvailability } from "../../services/roomService";
import { toast } from "sonner";

const API_BASE_URL = "http://localhost:5000";

// --- UTILITY ---
const cn = (...classes) => classes.filter(Boolean).join(" ");

// --- Custom Components ---
const Button = ({ children, variant = "primary", className = "", ...props }) => {
    const variants = {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        gold: "bg-[#C5A059] text-white hover:bg-[#B38F48] shadow-md",
    };
    return (
        <button className={cn("inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 gap-2", variants[variant], className)} {...props}>
            {children}
        </button>
    );
};

const Input = ({ className = "", ...props }) => {
    return (
        <input className={cn("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />
    );
};

const Textarea = ({ className = "", ...props }) => {
    return (
        <textarea className={cn("flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none", className)} {...props} />
    );
};

const Label = ({ className = "", children, ...props }) => {
    return (
        <label className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", className)} {...props}>
            {children}
        </label>
    );
};

// Mock room data removed

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [room, setRoom] = useState(null);
    const [bookingData, setBookingData] = useState({
        checkIn: "",
        checkOut: "",
        guests: 1,
        fullName: "",
        email: "",
        phone: "",
        specialRequests: "",
    });
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [bookingId, setBookingId] = useState("");
    const [availability, setAvailability] = useState(null);
    const [checkingAvailability, setCheckingAvailability] = useState(false);

    const today = new Date().toISOString().split('T')[0];
    const roomsPacked = availability?.rooms_packed === true;
    const roomsRemaining = availability?.rooms_remaining ?? null;

    useEffect(() => {
        const fetchRoom = async () => {
            try {
                const response = await getRoomById(id);
                console.log(response)
                setRoom(response);
            } catch (error) {
                console.error("Error fetching room:", error);
                toast.error("Failed to load room details");
                navigate('/rooms');
            }
        };

        if (id) {
            fetchRoom();
        }
    }, [id, navigate]);

    useEffect(() => {
        const fetchAvailability = async () => {
            if (!id || !bookingData.checkIn || !bookingData.checkOut) {
                setAvailability(null);
                return;
            }

            const checkIn = new Date(bookingData.checkIn);
            const checkOut = new Date(bookingData.checkOut);
            if (checkOut <= checkIn) {
                setAvailability(null);
                return;
            }

            setCheckingAvailability(true);
            try {
                const data = await checkRoomAvailability(
                    id,
                    bookingData.checkIn,
                    bookingData.checkOut
                );
                setAvailability(data);
            } catch (error) {
                console.error("Availability check failed:", error);
                setAvailability(null);
            } finally {
                setCheckingAvailability(false);
            }
        };

        fetchAvailability();
    }, [id, bookingData.checkIn, bookingData.checkOut]);

    const calculateNights = () => {
        if (!bookingData.checkIn || !bookingData.checkOut) return 0;
        const checkIn = new Date(bookingData.checkIn);
        const checkOut = new Date(bookingData.checkOut);
        const diffTime = Math.abs(checkOut - checkIn);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const calculateTotal = () => {
        if (!room) return 0;
        return room.price_per_night * calculateNights();
    };

    const getImageUrl = (room) => {
        let imgPath = room.primary_image || room.hotel_id?.primary_image || room.images?.[0];
        if (imgPath) {
            if (imgPath.startsWith('http')) {
                return imgPath;
            }
            return `${API_BASE_URL}${imgPath}`;
        }
        return "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=500";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!bookingData.checkIn || !bookingData.checkOut) {
            toast.error("Please select check-in and check-out dates");
            return;
        }
        if (!bookingData.fullName || !bookingData.email || !bookingData.phone) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (roomsPacked) {
            toast.error("Rooms are packed for the selected dates. Please choose different dates.");
            return;
        }

        try {
            const totalAmount = calculateTotal();
            const nights = calculateNights();

            const newBooking = {
                room_id: room._id, // MongoDB ID
                check_in: bookingData.checkIn,
                check_out: bookingData.checkOut,
                guests: bookingData.guests,
                total_amount: totalAmount,
                special_requests: bookingData.specialRequests,
                fullName: bookingData.fullName,
                email: bookingData.email,
                phone: bookingData.phone
            };

            const response = await bookingService.createBooking(newBooking);
            const bookingId = response._id;
            setBookingId(bookingId);

            if (response.assigned_room) {
                toast.info(response.message || `Assigned to Room ${response.assigned_room.room_number}`);
            }

            // Initiate Khalti Payment
            const paymentResponse = await bookingService.initiatePayment({
                bookingId: bookingId,
                amount: totalAmount,
                purchase_order_id: bookingId,
                purchase_order_name: `${room.room_type} Room Booking`,
                return_url: `${window.location.origin}/payment-verification`
            });

            if (paymentResponse.success && paymentResponse.data.payment_url) {
                toast.success("Booking created! Redirecting to Khalti for payment...");
                window.location.href = paymentResponse.data.payment_url;
            } else {
                setShowConfirmation(true);
                toast.success("Booking created successfully!");
            }
        } catch (error) {
            console.error("Booking/Payment error:", error);
            toast.error(error.response?.data?.message || "Failed to create booking or initiate payment");
        }

    };

    if (!room) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A059] mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    if (showConfirmation) {
        return (
            <div className="min-h-screen bg-background">
                <Header />
                <div className="pt-32 pb-20 px-6 container mx-auto max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-elegant border border-border overflow-hidden"
                    >
                        {/* Success Header */}
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 text-center border-b border-green-100">
                            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Check className="h-10 w-10 text-white" />
                            </div>
                            <h1 className="text-3xl font-serif font-bold mb-2 leading-tight italic">Booking Confirmed!</h1>
                            <p className="text-muted-foreground">Your reservation has been successfully created</p>
                        </div>

                        {/* Booking Details */}
                        <div className="p-8">
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 mb-6 border border-blue-100">
                                <div className="grid grid-cols-2 gap-6 mb-6 pb-6 border-b border-blue-200">
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Booking ID</p>
                                        <p className="text-2xl font-bold text-[#C5A059]">{bookingId}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Booking Date</p>
                                        <p className="text-lg font-semibold">{new Date().toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Room</p>
                                        <p className="text-lg font-semibold">{room.room_type} Room</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Guest Name</p>
                                        <p className="font-semibold">{bookingData.fullName}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">Check-in</p>
                                            <p className="font-semibold">{new Date(bookingData.checkIn).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">Check-out</p>
                                            <p className="font-semibold">{new Date(bookingData.checkOut).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-blue-200">
                                        <div className="flex justify-between items-baseline">
                                            <div>
                                                <p className="text-sm text-muted-foreground">Total Amount</p>
                                                <p className="text-xs text-muted-foreground mt-1">{calculateNights()} night{calculateNights() > 1 ? 's' : ''} × ${room.price_per_night}</p>
                                            </div>
                                            <p className="text-4xl font-bold text-[#C5A059]">${calculateTotal()}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded">
                                <div className="flex items-start gap-3">
                                    <Mail className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-yellow-800">Confirmation email sent</p>
                                        <p className="text-sm text-yellow-700 mt-1">We've sent a confirmation to <strong>{bookingData.email}</strong></p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Link to="/rooms" className="flex-1">
                                    <Button variant="outline" className="w-full uppercase tracking-widest font-bold">
                                        Browse More Rooms
                                    </Button>
                                </Link>
                                <Button variant="gold" className="flex-1 uppercase tracking-widest font-bold" onClick={() => window.print()}>
                                    Print Receipt
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Header />

            {/* Header */}
            <header className="pt-32 pb-12 px-6 container mx-auto">
                <Link to="/rooms" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Rooms
                </Link>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
                    <span className="text-primary uppercase tracking-[0.5em] font-bold mb-4 block text-xs text-[#C5A059]">Complete Your Booking</span>
                    <h1 className="text-5xl md:text-6xl font-serif mb-4 leading-tight italic">Reservation Details</h1>
                    <p className="text-lg text-muted-foreground max-w-xl">You're just moments away from your perfect stay.</p>
                </motion.div>
            </header>

            {/* Booking Form */}
            <section className="pb-20 px-6 container mx-auto">
                <div className="grid grid-cols-3 gap-8 max-w-7xl">
                    {/* Main Form */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-2"
                    >
                        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-elegant border border-border p-8">
                            {/* Guest Information */}
                            <div className="mb-8">
                                <h2 className="text-2xl font-serif font-semibold mb-6 flex items-center gap-2">
                                    <User className="h-6 w-6 text-[#C5A059]" />
                                    Guest Information
                                </h2>
                                <div className="space-y-5">
                                    <div>
                                        <Label className="mb-2 block">Full Name *</Label>
                                        <Input
                                            required
                                            value={bookingData.fullName}
                                            onChange={(e) => setBookingData({ ...bookingData, fullName: e.target.value })}
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="mb-2 block">Email Address *</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    type="email"
                                                    required
                                                    value={bookingData.email}
                                                    onChange={(e) => setBookingData({ ...bookingData, email: e.target.value })}
                                                    placeholder="john@example.com"
                                                    className="pl-10"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="mb-2 block">Phone Number *</Label>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    type="tel"
                                                    required
                                                    value={bookingData.phone}
                                                    onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                                                    placeholder="+1 (555) 000-0000"
                                                    className="pl-10"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Stay Details */}
                            <div className="mb-8">
                                <h2 className="text-2xl font-serif font-semibold mb-6 flex items-center gap-2">
                                    <Calendar className="h-6 w-6 text-[#C5A059]" />
                                    Stay Details
                                </h2>
                                <div className="space-y-5">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="mb-2 block">Check-in Date *</Label>
                                            <Input
                                                type="date"
                                                required
                                                min={today}
                                                value={bookingData.checkIn}
                                                onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <Label className="mb-2 block">Check-out Date *</Label>
                                            <Input
                                                type="date"
                                                required
                                                min={bookingData.checkIn || today}
                                                value={bookingData.checkOut}
                                                onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="mb-2 block">Number of Guests</Label>
                                        <select
                                            value={bookingData.guests}
                                            onChange={(e) => setBookingData({ ...bookingData, guests: parseInt(e.target.value) })}
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            {[...Array(room.capacity)].map((_, i) => (
                                                <option key={i + 1} value={i + 1}>
                                                    {i + 1} {i === 0 ? 'Guest' : 'Guests'}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <Label className="mb-2 block">Special Requests (Optional)</Label>
                                        <Textarea
                                            value={bookingData.specialRequests}
                                            onChange={(e) => setBookingData({ ...bookingData, specialRequests: e.target.value })}
                                            placeholder="Any special requirements or preferences..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {bookingData.checkIn && bookingData.checkOut && (
                                <motion.div className="mb-6">
                                    {checkingAvailability ? (
                                        <p className="text-sm text-muted-foreground">Checking availability...</p>
                                    ) : roomsPacked ? (
                                        <motion.div
                                            role="alert"
                                            initial={{ opacity: 0, y: -8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                                        >
                                            <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-semibold text-red-800">Rooms are packed</p>
                                                <p className="text-sm text-red-700 mt-1">
                                                    This hotel has no rooms left for your selected dates.
                                                    Please try different check-in or check-out dates.
                                                </p>
                                            </div>
                                        </motion.div>
                                    ) : roomsRemaining !== null ? (
                                        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                                            {roomsRemaining} room{roomsRemaining !== 1 ? "s" : ""} available for these dates
                                        </p>
                                    ) : null}
                                </motion.div>
                            )}

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                variant="gold"
                                disabled={roomsPacked || checkingAvailability}
                                className="w-full py-6 text-base uppercase tracking-widest font-bold"
                            >
                                {roomsPacked ? "Rooms Packed — Unavailable" : "Complete Booking"}
                                {!roomsPacked && <ArrowRight className="h-5 w-5 ml-2" />}
                            </Button>
                        </form>
                    </motion.div>

                    {/* Booking Summary Sidebar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-1"
                    >
                        <div className="bg-white rounded-2xl shadow-elegant border border-border overflow-hidden sticky top-24">
                            {/* Room Image */}
                            <div className="relative h-48 overflow-hidden">
                                <img src={getImageUrl(room)} alt="Room" className="w-full h-full object-cover" />
                                <div className="absolute top-4 right-4">
                                    <span className="px-3 py-1 bg-[#C5A059] text-white text-xs font-semibold rounded-full shadow-lg">
                                        NRP {room.price_per_night}/night
                                    </span>
                                </div>
                            </div>

                            {/* Room Details */}
                            <div className="p-6">
                                <h3 className="text-2xl font-serif font-bold mb-2">{room.room_type} Room</h3>
                                <p className="text-sm text-muted-foreground mb-6">{room.description}</p>

                                {/* Room Stats */}
                                <div className="grid grid-cols-3 gap-3 mb-6 pb-6 border-b border-border">
                                    <div className="text-center">
                                        <Users className="h-5 w-5 mx-auto mb-1 text-[#C5A059]" />
                                        <p className="text-xs text-muted-foreground">{room.capacity} Guests</p>
                                    </div>
                                    <div className="text-center">
                                        <Maximize className="h-5 w-5 mx-auto mb-1 text-[#C5A059]" />
                                        <p className="text-xs text-muted-foreground">{room.size}</p>
                                    </div>
                                    <div className="text-center">
                                        <Star className="h-5 w-5 mx-auto mb-1 text-[#C5A059] fill-[#C5A059]" />
                                        <p className="text-xs text-muted-foreground">4.8</p>
                                    </div>
                                </div>

                                {/* Pricing Breakdown */}
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Pricing Summary</h4>

                                    {calculateNights() > 0 ? (
                                        <>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-muted-foreground">NRP {room.price_per_night} × {calculateNights()} night{calculateNights() > 1 ? 's' : ''}</span>
                                                <span className="font-semibold">NRP {room.price_per_night * calculateNights()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm pb-3 border-b border-border">
                                                <span className="text-muted-foreground">Service fee</span>
                                                <span className="font-semibold">NRP 0</span>
                                            </div>
                                            <div className="flex justify-between items-baseline pt-2">
                                                <span className="font-semibold">Total</span>
                                                <span className="text-3xl font-bold text-[#C5A059]">NRP {calculateTotal()}</span>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-sm text-muted-foreground italic">Select dates to see pricing</p>
                                    )}
                                </div>

                                {/* Amenities Preview */}
                                <div className="mt-6 pt-6 border-t border-border">
                                    <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">Included Amenities</h4>
                                    <div className="space-y-2">
                                        {room.amenities.slice(0, 4).map((amenity, idx) => (
                                            <div key={idx} className="flex items-center gap-2 text-sm">
                                                <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                                                <span className="text-muted-foreground">{amenity}</span>
                                            </div>
                                        ))}
                                        {room.amenities.length > 4 && (
                                            <p className="text-xs text-[#C5A059] font-medium">+{room.amenities.length - 4} more amenities</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Booking;