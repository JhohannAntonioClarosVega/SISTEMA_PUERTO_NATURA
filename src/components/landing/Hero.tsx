import Link from "next/link";
import { Button } from "@/components/ui/button";
// IMPORTAMOS EL COMPONENTE INTELIGENTE
// (Asegúrate de que la ruta coincida con donde guardaste SpaStatus.tsx)
import SpaStatus from "@/components/landing/SpaStatus"; 

export function Hero() {
  return (
    <section className="relative h-screen w-full flex items-center justify-start overflow-hidden">
      
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 z-0 w-full h-full object-cover"
      >
        <source src="/video/hero-video.mp4" type="video/mp4" />
      </video>

      {/* Degradado cálido en lugar de negro puro */}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#3E362E]/90 via-[#3E362E]/50 to-transparent" /> 

      <div className="relative z-10 px-6 md:px-16 max-w-7xl mx-auto w-full flex flex-col gap-8 mt-20">
        
        <div className="max-w-3xl">
          
          {/* ¡AQUÍ ESTÁ LA MAGIA! La etiqueta inteligente de estado */}
          <SpaStatus />

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-[#F7F5F0] tracking-tighter leading-[1.1] mb-6 mt-4">
            Un refugio de bienestar <br/> en la ciudad.
          </h1>
          <p className="text-lg md:text-2xl text-[#E8E4D9] font-light max-w-2xl">
            Desconecta del estrés diario y renueva tu energía con nuestras experiencias de spa y sauna de primer nivel.
          </p>
        </div>
        
      <div className="mt-4 w-full sm:w-auto">
          <Button 
            asChild 
            // Quitamos el size="lg" porque a veces bloquea la altura en móviles
            className="group relative bg-[#F7F5F0] hover:bg-[#E8E4D9] text-[#3E362E] rounded-none px-4 md:px-12 py-4 md:py-8 h-auto w-full sm:w-max text-xs sm:text-sm md:text-base font-bold tracking-wider md:tracking-widest uppercase transition-all duration-300 hover:scale-105 shadow-xl whitespace-normal text-center flex items-center justify-center"
          >
            <Link href="#reservas">
              Reserva tu momento de relajación
            </Link>
          </Button>
        </div>

      </div>
    </section>
  );
}