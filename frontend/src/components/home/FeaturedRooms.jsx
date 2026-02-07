import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Users, Maximize, Wifi, Snowflake } from "lucide-react";
import roomDeluxe from "../../assets/delux.png";
import roomSuite from "../../assets/room-suit.png";
import roomStandard from "../../assets/room-standard.png";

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
    <section className="py-24 bg-background">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-primary font-medium text-sm tracking-wider uppercase">
            Accommodations
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Featured Rooms & Suites
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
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
              className="group bg-card rounded-xl overflow-hidden shadow-elegant hover:shadow-elegant-lg transition-all duration-500"
            >
              {/* Room Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={room.image}
                  alt={`${room.name} - ${room.description}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-primary text-primary-foreground text-sm font-semibold rounded-full">
                    From ${room.price}/night
                  </span>
                </div>
              </div>

              {/* Room Info */}
              <div className="p-6">
                <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                  {room.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {room.description}
                </p>

                {/* Room Details */}
                <div className="flex items-center gap-4 mb-6 text-muted-foreground text-sm">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {room.capacity} Guests
                  </span>
                  <span className="flex items-center gap-1">
                    <Maximize className="w-4 h-4" />
                    {room.size}
                  </span>
                </div>

                {/* Amenities */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {room.amenities.slice(0, 3).map((amenity, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-muted text-muted-foreground text-xs rounded"
                    >
                      {amenity === "Free WiFi" && <Wifi className="w-3 h-3" />}
                      {amenity === "Air Conditioning" && <Snowflake className="w-3 h-3" />}
                      {amenity}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <Link to={`/rooms/${room.id}`}>
                  <button>
                    View Details
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </button>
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
          className="text-center mt-12"
        >
          <Link to="/rooms">
            <button>
              Browse All Rooms
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedRooms;
