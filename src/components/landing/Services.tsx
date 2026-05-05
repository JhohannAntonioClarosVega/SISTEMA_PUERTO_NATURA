import Link from "next/link";
import { Clock } from "lucide-react";

const servicesData = [
  {
    id: "1",
    name: "Sauna Seco y Vapor",
    description: "Desintoxicación profunda que mejora la circulación y alivia la tensión.",
    duration: 60,
    image: "https://media.glamour.mx/photos/65d003b4dd1e042c6fd6f289/4:3/w_2664,h_1998,c_limit/sauna-y-vapor-diferencias.jpeg", 
  },
  {
    id: "2",
    name: "Masajes Descontracturantes",
    description: "Terapia enfocada en liberar nudos y estrés acumulado.",
    duration: 45,
    image: "https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
  },
  {
    id: "3",
    name: "Tratamientos Faciales",
    description: "Limpieza e hidratación profunda para revitalizar e iluminar tu rostro.",
    duration: 30,
    image: "https://images.pexels.com/photos/3762871/pexels-photo-3762871.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
  },
  {
    id: "4",
    name: "Paquetes de Pareja",
    description: "Experiencia compartida de relajación total en una cabina privada.",
    duration: 90,
    image: "https://static.vecteezy.com/system/resources/previews/012/649/290/non_2x/couple-relaxing-in-the-sauna-free-photo.jpg",
  },
];

export function Services() {
  return (
    // Fondo beige oscuro para contrastar con el beige claro del calendario
    <section id="servicios" className="py-24 bg-[#E8E4D9] relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-8 relative z-10">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-light text-[#3E362E] tracking-tighter mb-5">
            Experiencias de <span className="font-serif italic text-[#8C7A6B]">Bienestar</span>
          </h2>
          <p className="text-lg text-[#6B5D54] font-light">
            Descubre nuestra selección de servicios diseñados para restaurar tu equilibrio físico y mental.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {servicesData.map((service) => (
            <div 
              key={service.id} 
              className="relative group overflow-hidden rounded-[2rem] h-[550px] shadow-xl cursor-pointer"
            >
              <img 
                src={service.image} 
                alt={service.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              
              <div className="absolute inset-0 bg-[#3E362E]/10 group-hover:bg-transparent transition-colors duration-500" />

              {/* Tarjeta de cristal claro/blanco para que resalte sobre el diseño cálido */}
              <div className="absolute inset-x-4 bottom-4 p-6 bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl text-[#3E362E] z-10 flex flex-col gap-3 transition-all duration-500 group-hover:bg-white/90 group-hover:-translate-y-2">
                
                <h3 className="text-2xl font-bold tracking-tight leading-tight">
                  {service.name}
                </h3>

                <p className="text-[#6B5D54] text-sm font-light line-clamp-2">
                  {service.description}
                </p>
                
                <div className="flex items-center justify-between mt-2 pt-4 border-t border-[#8C7A6B]/20">
                  <div className="flex items-center text-xs font-semibold text-[#8C7A6B] uppercase tracking-wider">
                    <Clock className="w-4 h-4 mr-2" />
                    {service.duration} min
                  </div>
                  
                  <Link href="#reservas" className="text-xs font-bold text-[#3E362E] uppercase tracking-wider hover:text-[#8C7A6B] transition-colors">
                    Agendar ➔
                  </Link>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}