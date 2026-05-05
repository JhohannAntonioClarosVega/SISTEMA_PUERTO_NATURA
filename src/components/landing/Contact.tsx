import { MapPin, Phone, Clock, ShieldCheck, MessageCircle } from "lucide-react"; // Quité Mail que no se usaba

export function Contact() {
  return (
    <section id="contacto" className="py-24 bg-white text-[#3E362E] relative">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Info y Políticas */}
          <div className="space-y-12">
            <div>
              <h2 className="text-4xl font-light mb-6">Encuéntranos en <span className="font-serif italic text-[#8C7A6B]">Cochabamba</span></h2>
              <div className="space-y-4 text-[#6B5D54]">
                {/* Corregido a "Rumiñawi Los Ceibos" para mayor profesionalismo */}
                <p className="flex items-center gap-3"><MapPin className="text-[#8C7A6B]" size={20}/> Rumiñawi Los Ceibos, Cochabamba</p>
                <p className="flex items-center gap-3"><Phone className="text-[#8C7A6B]" size={20}/> +591 72713083</p>
                <p className="flex items-center gap-3"><Clock className="text-[#8C7A6B]" size={20}/> Lun - Dom: 13:30 – 20:00 (Sáb/Dom hasta 20:30)</p>
              </div>
            </div>

            {/* Políticas de Cancelación (Requerido por el doc) */}
            <div className="bg-[#F7F5F0] p-8 rounded-2xl border border-[#E8E4D9]">
              <h3 className="flex items-center gap-2 font-bold uppercase tracking-widest text-xs mb-4">
                <ShieldCheck size={16} /> Políticas de Cancelación
              </h3>
              <ul className="text-sm text-[#6B5D54] space-y-3 leading-relaxed">
                <li>• Las cancelaciones deben realizarse con al menos 24 horas de antelación.</li>
                <li>• En caso de no asistir, el depósito de reserva no es reembolsable.</li>
                <li>• Reprogramaciones sujetas a disponibilidad del personal.</li>
              </ul>
            </div>
          </div>

          {/* Mapa Interactivo (Apuntando exactamente a tu link) */}
          <div className="h-[450px] w-full rounded-3xl overflow-hidden shadow-2xl border border-[#E8E4D9]">
            <iframe 
              src="https://maps.google.com/maps?q=Sauna%20Spa%20Puerto%20Natura,%20Cochabamba,%20Bolivia&t=&z=16&ie=UTF8&iwloc=&output=embed" 
              width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
          
        </div>
      </div>

      {/* Botón Flotante de WhatsApp (Requerido por el doc) */}
      <a 
        href="https://wa.me/59172713083" 
        target="_blank" 
        className="fixed bottom-8 right-8 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center gap-2 group"
      >
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 font-bold text-sm">¿Dudas? Escríbenos</span>
        <MessageCircle size={28} />
      </a>
    </section>
  );
}