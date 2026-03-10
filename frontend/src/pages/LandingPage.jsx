import React from "react";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import Footer from "../components/Footer";
import DynamicBackground from "../components/DynamicBackground";

export default function LandingPage() {
  return (
    <div>
      <Navbar />
      <DynamicBackground />
      <HeroSection />
      <Footer />
    </div>
  );
}
