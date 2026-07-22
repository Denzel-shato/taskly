import DashboardShowcase from "./Langing Page Folder/DashboardShowcase";
import Features from "./Langing Page Folder/Features";
import FinalCTA from "./Langing Page Folder/FinalCTA";
import Footer from "./Langing Page Folder/Footer";
import Hero from "./Langing Page Folder/Hero";
import Navbar from "./Langing Page Folder/Navbar";
import Pricing from "./Langing Page Folder/Pricing";
import Testimonials from "./Langing Page Folder/Testimonials";
import TrustedBy from "./Langing Page Folder/TrustedBy";

export default function Home() {
  return (
    <main className="relative overflow-x-hidden">
      <Navbar />
      <Hero />
      {/* <TrustedBy /> */}
      <Features />
      <DashboardShowcase />
      <Testimonials />
      <Pricing />
      <FinalCTA />
      <Footer />
    </main>
  );
}
