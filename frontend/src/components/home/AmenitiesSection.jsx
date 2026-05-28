import { motion } from "framer-motion";
import { Utensils, Dumbbell, Waves, Car, Wifi, Clock, Shield, Sparkles } from "lucide-react";

const amenities = [
  {
    icon: Utensils,
    title: "Fine Dining",
    description: "World-class restaurants featuring international and local cuisines prepared by award-winning chefs.",
  },
  {
    icon: Waves,
    title: "Spa & Wellness",
    description: "Rejuvenate your body and mind with our signature treatments and tranquil wellness facilities.",
  },
  {
    icon: Dumbbell,
    title: "Fitness Center",
    description: "State-of-the-art equipment and personal trainers available 24/7 for your fitness needs.",
  },
  {
    icon: Car,
    title: "Valet Parking",
    description: "Complimentary valet service with secure underground parking for all our guests.",
  },
  {
    icon: Wifi,
    title: "High-Speed WiFi",
    description: "Complimentary high-speed internet throughout the hotel for seamless connectivity.",
  },
  {
    icon: Clock,
    title: "24/7 Concierge",
    description: "Our dedicated concierge team is available around the clock to assist with any request.",
  },
  {
    icon: Shield,
    title: "Enhanced Security",
    description: "Advanced security measures and keycard access for your peace of mind.",
  },
  {
    icon: Sparkles,
    title: "Housekeeping",
    description: "Daily housekeeping and turndown service to maintain impeccable room standards.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

const AmenitiesSection = () => {
  return (
    <section className="py-24 bg-[#0F172A] text-white overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="text-[#C5A059] font-bold text-xs tracking-[0.4em] uppercase block mb-4">
            World-Class Facilities
          </span>
          <h2 className="font-serif text-5xl md:text-6xl font-bold mb-6 italic">
            Hotel Amenities
          </h2>
          <div className="w-24 h-1 bg-[#C5A059] mx-auto mb-8" />
          <p className="text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
            Enjoy our comprehensive range of premium amenities designed to enhance every aspect of your stay with unparalleled luxury.
          </p>
        </motion.div>

        {/* Amenities Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-4 gap-8"
        >
          {amenities.map((amenity, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="group p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-[#C5A059]/50 hover:bg-white/[0.08] transition-all duration-500 relative flex flex-col items-center text-center"
            >
              {/* Card background hover effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#C5A059]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />

              <div className="w-20 h-20 rounded-2xl bg-[#C5A059]/10 flex items-center justify-center mb-8 group-hover:bg-[#C5A059] transition-all duration-500 relative z-10 shadow-lg">
                <amenity.icon className="w-10 h-10 text-[#C5A059] group-hover:text-white transition-colors duration-500" />
              </div>

              <h3 className="font-serif text-2xl font-bold mb-4 group-hover:text-[#C5A059] transition-colors duration-300 relative z-10">
                {amenity.title}
              </h3>

              <p className="text-gray-400 text-sm leading-relaxed group-hover:text-gray-300 transition-colors duration-300 relative z-10">
                {amenity.description}
              </p>

              {/* Decorative corner element */}
              <div className="absolute top-0 right-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-all duration-500 overflow-hidden rounded-tr-2xl">
                <div className="absolute top-0 right-0 w-px h-8 bg-gradient-to-b from-[#C5A059] to-transparent" />
                <div className="absolute top-0 right-0 w-8 h-px bg-gradient-to-l from-[#C5A059] to-transparent" />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default AmenitiesSection;
