import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Sarah Mitchell",
    role: "Business Executive",
    content: "An absolutely stunning experience. The attention to detail and personalized service made my business trip feel like a luxury getaway. Will definitely return!",
    rating: 5,
    avatar: "SM",
  },
  {
    id: 2,
    name: "James Chen",
    role: "Travel Blogger",
    content: "GrandHaven redefines what it means to be a luxury hotel. From the breathtaking lobby to the impeccable room service, every moment was pure perfection.",
    rating: 5,
    avatar: "JC",
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    role: "Honeymooner",
    content: "Our honeymoon was magical thanks to GrandHaven. The spa, the dining, the romantic suite - everything exceeded our wildest expectations.",
    rating: 5,
    avatar: "ER",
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

const TestimonialsSection = () => {
  return (
    <section className="py-24 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="text-[#C5A059] font-bold text-xs tracking-[0.4em] uppercase block mb-4">
            Testimonials
          </span>
          <h2 className="font-serif text-5xl md:text-6xl font-bold text-gray-900 mb-6 italic">
            What Our Guests Say
          </h2>
          <div className="w-24 h-1 bg-[#C5A059] mx-auto mb-8" />
          <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
            Discover why discerning travelers choose our hotel for their luxury stays and unforgettable memories.
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-3 gap-10"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              variants={itemVariants}
              className="bg-white rounded-2xl p-10 shadow-elegant hover:shadow-2xl transition-all duration-500 relative group border border-gray-100"
            >
              {/* Quote Icon */}
              <div className="absolute -top-5 -left-5 w-12 h-12 bg-[#C5A059] rounded-full flex items-center justify-center shadow-lg transform -rotate-12 group-hover:rotate-0 transition-transform duration-500">
                <Quote className="w-6 h-6 text-white" />
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-8">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < testimonial.rating ? "text-[#C5A059] fill-[#C5A059]" : "text-gray-200"}`} 
                  />
                ))}
              </div>

              {/* Content */}
              <blockquote className="text-gray-700 text-lg leading-relaxed mb-10 italic">
                "{testimonial.content}"
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-5 mt-auto pt-8 border-t border-gray-50">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#C5A059] to-[#B38F48] flex items-center justify-center shadow-md relative overflow-hidden group-hover:scale-110 transition-transform duration-500">
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="text-white font-bold text-lg relative z-10">
                    {testimonial.avatar}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-lg">{testimonial.name}</h4>
                  <p className="text-[#C5A059] font-medium text-sm tracking-wide uppercase">{testimonial.role}</p>
                </div>
              </div>

              {/* Subtle decorative background gradient */}
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-[#C5A059]/5 to-transparent rounded-br-2xl -z-10" />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
