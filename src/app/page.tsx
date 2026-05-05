import { Hero } from "@/components/landing/Hero";
import { Services } from "@/components/landing/Services";
import { Features } from "@/components/landing/Features";
import { Contact } from "@/components/landing/Contact"; // Nuevo
import { Booking } from "@/components/landing/Booking";
import { Footer } from "@/components/landing/FooterTemp";
import { Toaster } from "sonner"; 
import { Navbar } from "@/components/layout/Navbar";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen">
      <Navbar /> {/* Ahora el Navbar solo vive aquí */}
      <Hero />
      <Services />
      <Features />
      <Contact /> {/* Ubicación y Mapa antes de cerrar */}
      <Booking />
      <Footer />
      <Toaster position="top-center" />
    </main>
  );
}