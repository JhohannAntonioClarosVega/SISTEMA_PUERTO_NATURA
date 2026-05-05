import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail } from "lucide-react"; // Importamos los íconos elegantes

export function Footer() {
  return (
    <footer className="bg-[#3E362E] text-[#F7F5F0] py-16">
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
        
        {/* Columna 1: Branding */}
        <div>
          <h3 className="text-2xl font-light mb-4">Puerto <span className="font-serif italic text-[#8C7A6B]">Natura</span></h3>
          <p className="text-sm text-white/60 leading-relaxed max-w-xs">
            Tu refugio de relajación y bienestar en Cochabamba. Especialistas en terapias de spa, saunas y masajes para revitalizar cuerpo y mente.
          </p>
        </div>
        
        {/* Columna 2: Contacto */}
        <div>
          <h4 className="text-[10px] font-bold tracking-[0.2em] uppercase mb-6 text-[#8C7A6B]">Contacto</h4>
          <ul className="text-sm text-white/80 space-y-4">
            <li className="flex items-center gap-3">
              <MapPin size={16} className="text-[#8C7A6B]" /> Cochabamba, Bolivia
            </li>
            <li className="flex items-center gap-3">
              <Phone size={16} className="text-[#8C7A6B]" /> +591 72713083
            </li>
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-[#8C7A6B]" /> reservas@puertonatura.com
            </li>
          </ul>
        </div>
        
        {/* Columna 3: Horarios */}
        <div>
          <h4 className="text-[10px] font-bold tracking-[0.2em] uppercase mb-6 text-[#8C7A6B]">Horarios de Atención</h4>
          <ul className="text-sm text-white/80 space-y-3">
            <li className="flex justify-between border-b border-white/10 pb-2">
              <span>Lunes a Viernes</span> <span>13:30 - 20:30</span>
            </li>
            <li className="flex justify-between border-b border-white/10 pb-2">
              <span>Sábados y Domingos</span> <span>10:00 - 21:00</span>
            </li>
            <li className="text-amber-500 mt-4 text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 p-2 rounded w-fit">
              Atención exclusiva previa reserva
            </li>
          </ul>
        </div>

      </div>
      
      {/* Copyright */}
      <div className="max-w-7xl mx-auto px-8 mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/40">
        <p>© {new Date().getFullYear()} Puerto Natura Sauna Club & Spa. Todos los derechos reservados.</p>
        <p>Desarrollado para la excelencia.</p>
      </div>
    </footer>
  );
}