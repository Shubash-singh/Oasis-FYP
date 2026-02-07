import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, Star } from "lucide-react";
import heroImage from "../../assets/hero-hotel.png";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Luxury hotel lobby with elegant golden chandeliers and marble floors"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-hero" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 relative z-10 pt-20">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/10 backdrop-blur-sm border border-card/20 text-white text-sm font-medium mb-6">
              <Star className="w-4 h-4 text-[#cbab62] fill-[#cbab62]" />
              Award-Winning Luxury Experience
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6"
          >
            Experience
            <br />
            <span className="text-gradient-gold">Timeless Luxury</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-white text-lg md:text-xl max-w-xl mb-10 leading-relaxed"
          >
            Discover a world of refined elegance and unparalleled comfort. Every
            moment at Oasis Gateways is crafted to perfection.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/booking">
              <button
                className="
     bg-[#cbab62] flex  px-6 py-4 rounded-lg gap-2"
              >
                <Calendar className="w-5 h-5" />
                Book Your Stay
              </button>
            </Link>

            <Link to="/about">
              <button
                className="
    text-white flex  px-8 py-4 rounded-lg border 
    "
              >
                Explore More
              </button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="flex gap-8 md:gap-12 mt-16 pt-8 border-t text-white"
          >
            {[
              { value: "150+", label: "Luxury Rooms" },
              { value: "4.9", label: "Guest Rating" },
              { value: "25+", label: "Years of Excellence" },
            ].map((stat, index) => (
              <div key={index}>
                <p className="font-serif text-3xl md:text-4xl font-bold text-[#cbab62]">
                  {stat.value}
                </p>
                <p className="text-white text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-white flex items-start justify-center p-2"
        >
          <motion.div className="w-1.5 h-1.5 rounded-full bg-white  " />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
