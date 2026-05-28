import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Users, Maximize, Wifi, Snowflake } from "lucide-react";
import roomDeluxe from "../../assets/delux.png";
import roomSuite from "../../assets/room-suit.png";
import roomStandard from "../../assets/room-standard.png";

const cn = (...classes) => classes.filter(Boolean).join(" ");

// Reusing Button styles from matching pages
const Button = ({ children, variant = "primary", className = "", ...props }) => {
    const variants = {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-[#C5A059] text-[#C5A059] bg-transparent hover:bg-[#C5A059] hover:text-white",
        gold: "bg-[#C5A059] text-white hover:bg-[#B38F48] shadow-md",
    };
    return (
        <button className={cn("inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 gap-2 uppercase tracking-widest font-bold", variants[variant], className)} {...props}>
            {children}
        </button>
    );
};

const rooms = [
  {
    id: 1,
    name: "Deluxe Room",
    type: "deluxe",
    price: 299,
    image: roomDeluxe,
    description: "Elegant comfort with stunning city views and premium amenities.",
    capacity: 2,
    size: "35m²",
    amenities: ["Free WiFi", "Air Conditioning", "City View"],
  },
  {
    id: 2,
    name: "Executive Suite",
    type: "suite",
    price: 499,
    image: roomSuite,
    description: "Spacious luxury with separate living area and panoramic views.",
    capacity: 3,
    size: "55m²",
    amenities: ["Free WiFi", "Air Conditioning", "Living Room"],
  },
  {
    id: 3,
    name: "Standard Room",
    type: "standard",
    price: 199,
    image: roomStandard,
    description: "Comfortable and cozy, perfect for business or leisure stays.",
    capacity: 2,
    size: "25m²",
    amenities: ["Free WiFi", "Air Conditioning", "Work Desk"],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

const FeaturedRooms = () => {
  return (
    <section className="py-24 bg-gradient-to-b from-gray-50 to-background">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-[#C5A059] font-bold text-xs tracking-[0.5em] uppercase block mb-4">
            Accommodations
          </span>
          <h2 className="font-serif text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight italic">
            Featured Rooms & Suites
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Each room is thoughtfully designed to provide the ultimate comfort and luxury experience for our distinguished guests.
          </p>
        </motion.div>

        {/* Rooms Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-3 gap-8"
        >
          {rooms.map((room) => (
            <motion.div
              key={room.id}
              variants={itemVariants}
              className="group bg-white rounded-2xl overflow-hidden shadow-elegant border border-gray-100 hover:shadow-2xl transition-all duration-500 flex flex-col"
            >
              {/* Room Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={room.image}
                  alt={`${room.name} - ${room.description}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 right-4 z-10">
                  <span className="px-4 py-1.5 bg-[#C5A059] text-white text-xs font-bold tracking-wider rounded-full shadow-lg">
                    NRP {room.price}/night
                  </span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Room Info */}
              <div className="p-8 flex flex-col flex-1">
                <div className="flex-1">
                  <h3 className="font-serif text-3xl font-bold text-gray-900 mb-3 group-hover:text-[#C5A059] transition-colors">
                    {room.name}
                  </h3>
                  <p className="text-gray-500 text-base mb-6 line-clamp-2">
                    {room.description}
                  </p>

                  {/* Room Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center">
                        <Users className="w-4 h-4 text-[#C5A059]" />
                      </div>
                      <span className="text-sm font-medium text-gray-600">{room.capacity} Guests</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center">
                        <Maximize className="w-4 h-4 text-[#C5A059]" />
                      </div>
                      <span className="text-sm font-medium text-gray-600">{room.size}</span>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    {room.amenities.slice(0, 3).map((amenity, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-600 text-xs font-medium rounded-lg border border-gray-100 placeholder-amber-400"
                      >
                        {amenity === "Free WiFi" && <Wifi className="w-3.5 h-3.5" />}
                        {amenity === "Air Conditioning" && <Snowflake className="w-3.5 h-3.5" />}
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <Link to={`/rooms`} className="mt-auto block">
                  <Button variant="outline" className="w-full py-6 group/btn">
                    View Room Details
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-16"
        >
          <Link to="/rooms">
             <Button variant="gold" className="px-8 py-6 text-sm">
                Explore All Accommodations
                <ArrowRight className="w-4 h-4 ml-2" />
             </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedRooms;
