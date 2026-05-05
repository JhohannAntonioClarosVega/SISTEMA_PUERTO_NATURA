"use client";

import Image from "next/image";
import { Star } from "lucide-react"; // Importamos la estrellita

// 1. IMÁGENES LOCALES (Guardadas en public/images/)
const images = [
  { src: "/images/foto3.jpg", alt: "Sauna Vapor", className: "md:col-span-2 md:row-span-2" },
  { src: "/images/foto1.jpg", alt: "Masaje Relax", className: "md:col-span-1 md:row-span-1" },
  { src: "/images/foto2.jpg", alt: "Facial", className: "md:col-span-1 md:row-span-1" },
  { src: "/images/foto4.jpg", alt: "Instalaciones", className: "md:col-span-2 md:row-span-1" },
];

const testimonials = [
  { name: "Mik Junior", comment: "La atención es excelente, las saunas son geniales, el hidromasaje, y la comida exquisita." },
  { name: "Daniel F. Lozano Beltran", comment: "Excelente atención, muy buena higiene, es uno de los mejores lugares para un día de relajación y es perfecto para pasarla en pareja o en grupo de amigos." }
];

export function Features() {
  return (
    <section id="instalaciones" className="py-24 bg-[#F7F5F0]">
      <div className="container mx-auto px-4 md:px-8">
        
        {/* Título Instalaciones */}
        <div className="mb-12">
          <h2 className="text-3xl md:text-5xl font-light text-[#3E362E]">
            Nuestras <span className="font-serif italic text-[#8C7A6B]">Instalaciones</span>
          </h2>
        </div>

        {/* Galería Estilo Pinterest */}
        <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-auto md:h-[600px] mb-24">
          {images.map((img, i) => (
            <div key={i} className={`relative overflow-hidden rounded-2xl group ${img.className}`}>
              <Image 
                src={img.src} 
                alt={img.alt} 
                fill 
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
            </div>
          ))}
        </div>

        {/* Testimonios con Estrellas (Estilo Premium) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24">
          {testimonials.map((t, i) => (
            <div key={i} className="flex gap-6">
              
              {/* Línea vertical decorativa */}
              <div className="w-[1px] bg-[#8C7A6B] shrink-0"></div>
              
              <div className="flex flex-col">
                {/* Estrellitas de Google Maps */}
                <div className="flex gap-1 mb-4 text-amber-500">
                  <Star size={16} fill="currentColor" strokeWidth={0} />
                  <Star size={16} fill="currentColor" strokeWidth={0} />
                  <Star size={16} fill="currentColor" strokeWidth={0} />
                  <Star size={16} fill="currentColor" strokeWidth={0} />
                  <Star size={16} fill="currentColor" strokeWidth={0} />
                </div>
                
                {/* Texto de la reseña */}
                <p className="text-xl md:text-2xl font-serif italic text-[#3E362E] mb-6 leading-relaxed">
                  "{t.comment}"
                </p>
                
                {/* Autor */}
                <div>
                  <h4 className="text-[11px] font-bold text-[#3E362E] tracking-[0.2em] uppercase">
                    {t.name}
                  </h4>
                  
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}