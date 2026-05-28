import React from "react";
import Header from "../components/layout/Header";
import HeroSection from "../components/home/HeroSection";
import FeaturedRooms from "../components/home/FeaturedRooms.JSX";
import AmenitiesSection from "../components/home/AmenitiesSection";
import TestimonialsSection from "../components/home/TestimonialsSection";
import Footer from "../components/layout/Footer";

const index = () => {
  return (
    <div className="min-h-screen">
      <Header />
         <main>
        <HeroSection/>
        <FeaturedRooms />
        <AmenitiesSection />
        <TestimonialsSection />
        {/* <CTASection /> */}
      </main>
      <Footer />
    </div>
  );
};

export default index;
