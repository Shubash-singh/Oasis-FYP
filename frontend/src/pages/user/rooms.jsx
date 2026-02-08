import { useState, createContext, useContext, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
    ArrowRight, Users, Maximize, Wifi, Snowflake,
    Search, Filter, Star, ChevronDown, Check, X, MapPin
} from "lucide-react";
import Header from "../../components/layout/Header";

// --- UTILITY ---
const cn = (...classes) => classes.filter(Boolean).join(" ");

// --- Custom Select Components (No Radix UI) ---
const SelectContext = createContext();
const Select = ({ children, value, onValueChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    return (
        <SelectContext.Provider value={{ value, onValueChange, isOpen, setIsOpen }}>
            <div className="relative w-full" ref={containerRef}>{children}</div>
        </SelectContext.Provider>
    );
};

const SelectTrigger = ({ className, children }) => {
    const { isOpen, setIsOpen } = useContext(SelectContext);
    return (
        <button type="button" onClick={() => setIsOpen(!isOpen)}
            className={cn("flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className)}>
            {children}
            <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform", isOpen && "rotate-180")} />
        </button>
    );
};

const SelectValue = ({ placeholder }) => {
    const { value } = useContext(SelectContext);
    return <span className="truncate">{value === "all" ? placeholder : value || placeholder}</span>;
};

const SelectContent = ({ children, className }) => {
    const { isOpen } = useContext(SelectContext);
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.15 }}
                    className={cn("absolute z-50 mt-2 min-w-[8rem] w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md", className)}>
                    <div className="p-1">{children}</div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

const SelectItem = ({ children, value: itemValue }) => {
    const { value, onValueChange, setIsOpen } = useContext(SelectContext);
    const isSelected = value === itemValue;
    return (
        <div onClick={() => { onValueChange(itemValue); setIsOpen(false); }}
            className={cn("relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground transition-colors", isSelected && "bg-accent text-accent-foreground")}>
            <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">{isSelected && <Check className="h-4 w-4" />}</span>
            {children}
        </div>
    );
};

// --- Custom Basic Components ---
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

// --- Modal Component ---
const Modal = ({ isOpen, onClose, children }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                >
                    {children}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

// --- Updated Data ---
const allRooms = [
    { id: 1, name: "Deluxe Room", type: "deluxe", price: 299, image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=800", description: "Elegant comfort with stunning city views and premium amenities.", capacity: 2, size: "35m²", amenities: ["Free WiFi", "Air Conditioning", "City View"], rating: 4.8 },
    { id: 2, name: "Executive Suite", type: "suite", price: 499, image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=800", description: "Spacious luxury with separate living area and panoramic views.", capacity: 3, size: "55m²", amenities: ["Free WiFi", "Air Conditioning", "Living Room"], rating: 4.9 },
    { id: 3, name: "Standard Room", type: "standard", price: 199, image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=800", description: "Comfortable and cozy, perfect for business or leisure stays.", capacity: 2, size: "25m²", amenities: ["Free WiFi", "Air Conditioning", "Work Desk"], rating: 4.6 },
    { id: 4, name: "Premium Deluxe", type: "deluxe", price: 349, image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=800", description: "Enhanced deluxe experience with corner views.", capacity: 2, size: "40m²", amenities: ["Free WiFi", "Air Conditioning", "Mini Bar"], rating: 4.8 },
    { id: 5, name: "Presidential Suite", type: "suite", price: 899, image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=800", description: "The ultimate luxury with private butler service.", capacity: 4, size: "120m²", amenities: ["Free WiFi", "Butler", "Spa Access"], rating: 5.0 },
    { id: 6, name: "Economy Room", type: "standard", price: 149, image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=800", description: "Budget-friendly option without compromising comfort.", capacity: 2, size: "20m²", amenities: ["Free WiFi", "En-suite Bathroom"], rating: 4.4 },
];

const Rooms = () => {
    const INITIAL_VISIBLE = 3;
    const [searchQuery, setSearchQuery] = useState("");
    const [roomType, setRoomType] = useState("all");
    const [priceRange, setPriceRange] = useState("all");
    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const filteredRooms = allRooms.filter((room) => {
        const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = roomType === "all" || room.type === roomType;
        let matchesPrice = true;
        if (priceRange === "budget") matchesPrice = room.price < 200;
        else if (priceRange === "moderate") matchesPrice = room.price >= 200 && room.price < 400;
        else if (priceRange === "luxury") matchesPrice = room.price >= 400;
        return matchesSearch && matchesType && matchesPrice;
    });

    useEffect(() => { setVisibleCount(INITIAL_VISIBLE); }, [searchQuery, roomType, priceRange]);

    const openDetails = (room) => {
        setSelectedRoom(room);
        setIsModalOpen(true);
    };

    const closeDetails = () => {
        setIsModalOpen(false);
        setTimeout(() => setSelectedRoom(null), 200);
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <header className="pt-32 pb-20 px-6 container mx-auto">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
                    <span className="text-primary uppercase tracking-[0.5em] font-bold mb-4 block text-xs text-[#C5A059]">Stay with us</span>
                    <h1 className="text-5xl md:text-7xl font-serif mb-6 leading-tight italic">Refined </h1>
                    <h1 className="text-5xl md:text-7xl font-serif mb-6 leading-tight italic">Accommodations</h1>
                    <p className="text-lg text-muted-foreground max-w-xl">Each room is thoughtfully designed to provide the ultimate comfort and luxury experience.</p>
                </motion.div>
            </header>

            {/* Sticky Filters */}
            <section className="py-6 border-y border-border sticky top-20 bg-white backdrop-blur-md z-40">
                <div className="container mx-auto px-6 flex flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search rooms..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
                    </div>
                    <div className="flex gap-4">
                        <Select value={roomType} onValueChange={setRoomType}>
                            <SelectTrigger className="w-44"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="All Types" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="standard">Standard</SelectItem>
                                <SelectItem value="deluxe">Deluxe</SelectItem>
                                <SelectItem value="suite">Suite</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={priceRange} onValueChange={setPriceRange}>
                            <SelectTrigger className="w-44"><SelectValue placeholder="All Prices" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Prices</SelectItem>
                                <SelectItem value="budget">Under $200</SelectItem>
                                <SelectItem value="moderate">$200 - $400</SelectItem>
                                <SelectItem value="luxury">$400+</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </section>

            {/* Enhanced Grid */}
            <section className="py-16">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-3 gap-8 mb-16">
                        {filteredRooms.slice(0, visibleCount).map((room, index) => (
                            <motion.div
                                key={room.id}
                                layout
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="group bg-card rounded-xl overflow-hidden shadow-elegant hover:shadow-elegant-lg transition-all duration-500 border border-border"
                            >
                                {/* Image with Price Badge */}
                                <div className="relative aspect-[4/3] overflow-hidden">
                                    <img src={room.image} alt={room.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute top-4 right-4">
                                        <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full shadow-sm">
                                            From ${room.price}/night
                                        </span>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <h3 className="font-serif text-2xl font-semibold text-foreground mb-2 leading-tight">
                                        {room.name}
                                    </h3>
                                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                                        {room.description}
                                    </p>

                                    {/* Capacity & Size (Icon Details) */}
                                    <div className="flex items-center gap-5 mb-5 text-muted-foreground text-sm font-medium">
                                        <span className="flex items-center gap-1.5">
                                            <Users className="w-4 h-4 text-primary" />
                                            {room.capacity} Guests
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Maximize className="w-4 h-4 text-primary" />
                                            {room.size}
                                        </span>
                                    </div>

                                    {/* Amenities (Muted Tags) */}
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {room.amenities.map((amenity, idx) => (
                                            <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 bg-muted text-muted-foreground text-[11px] font-medium rounded-md">
                                                {amenity === "Free WiFi" && <Wifi className="w-3 h-3" />}
                                                {amenity === "Air Conditioning" && <Snowflake className="w-3 h-3" />}
                                                {amenity}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 pt-2 border-t border-border mt-auto">
                                        <Button variant="outline" className="flex-1 text-xs uppercase tracking-widest font-bold" onClick={() => openDetails(room)}>
                                            Details
                                        </Button>
                                        <Link to={`/booking/${room.id}`} className="flex-1">
                                            <Button variant="gold" className="w-full text-xs uppercase tracking-widest font-bold">Book Now</Button>
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Styled See More Button */}
                    {visibleCount < filteredRooms.length && (
                        <div className="flex justify-center mt-12">
                            <button
                                onClick={() => setVisibleCount(prev => prev + 3)}
                                className="group flex items-center gap-2 px-8 py-3 border-2 border-[#C5A059] text-[#C5A059] font-bold uppercase tracking-widest text-xs rounded-full hover:bg-[#C5A059] hover:text-white transition-all duration-300"
                            >
                                See More Accommodations
                                <ChevronDown className="w-4 h-4 animate-bounce" />
                            </button>
                        </div>
                    )}

                    {filteredRooms.length === 0 && (
                        <div className="text-center py-24">
                            <h3 className="text-xl font-serif text-muted-foreground">No rooms found matching your search.</h3>
                            <Button variant="outline" className="mt-4" onClick={() => { setSearchQuery(""); setRoomType("all"); setPriceRange("all"); }}>Reset Filters</Button>
                        </div>
                    )}
                </div>
            </section>

            {/* Details Modal */}
            <Modal isOpen={isModalOpen} onClose={closeDetails}>
                {selectedRoom && (
                    <div>
                        {/* Image Header */}
                        <div className="relative">
                            <img src={selectedRoom.image} alt={selectedRoom.name} className="w-full h-80 object-cover rounded-t-2xl" />
                            <button
                                onClick={closeDetails}
                                className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
                            >
                                <X className="h-5 w-5" />
                            </button>
                            <div className="absolute top-4 left-4">
                                <span className="px-4 py-2 bg-[#C5A059] text-white text-sm font-semibold rounded-full shadow-lg">
                                    ${selectedRoom.price}/night
                                </span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-8">
                            <h2 className="text-4xl font-serif font-bold mb-3">{selectedRoom.name}</h2>
                            <p className="text-muted-foreground text-lg mb-8">{selectedRoom.description}</p>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-3 gap-6 mb-8 py-6 border-y border-border">
                                <div className="text-center">
                                    <Users className="h-8 w-8 mx-auto mb-2 text-[#C5A059]" />
                                    <p className="text-sm text-muted-foreground mb-1">Capacity</p>
                                    <p className="text-lg font-semibold">{selectedRoom.capacity} Guests</p>
                                </div>
                                <div className="text-center">
                                    <Maximize className="h-8 w-8 mx-auto mb-2 text-[#C5A059]" />
                                    <p className="text-sm text-muted-foreground mb-1">Room Size</p>
                                    <p className="text-lg font-semibold">{selectedRoom.size}</p>
                                </div>
                                <div className="text-center">
                                    <Star className="h-8 w-8 mx-auto mb-2 text-[#C5A059] fill-[#C5A059]" />
                                    <p className="text-sm text-muted-foreground mb-1">Rating</p>
                                    <p className="text-lg font-semibold">{selectedRoom.rating}/5.0</p>
                                </div>
                            </div>

                            {/* Amenities */}
                            <div className="mb-8">
                                <h3 className="text-xl font-serif font-semibold mb-4">Amenities</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {selectedRoom.amenities.map((amenity, idx) => (
                                        <div key={idx} className="flex items-center gap-3 bg-muted px-4 py-3 rounded-lg">
                                            <Check className="h-5 w-5 text-green-600 flex-shrink-0" />
                                            <span className="text-sm font-medium">{amenity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Book Button */}
                            <Link to={`/booking/${selectedRoom.id}`} className="block">
                                <Button variant="gold" className="w-full py-6 text-base uppercase tracking-widest font-bold">
                                    Book This Room
                                    <ArrowRight className="h-5 w-5 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default Rooms;