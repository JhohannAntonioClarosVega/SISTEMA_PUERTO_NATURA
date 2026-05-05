"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Download } from "lucide-react"; // IMPORTANTE: Agregamos el ícono de descarga
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createBooking, getBookedTimes, getQR } from "@/app/actions";
import { toast } from "sonner";

export function Booking() {
  // Estados del formulario
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState<string>();
  const [service, setService] = useState<string>("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);

  // Horarios de atención
  const timeSlots = ["13:30", "14:30", "15:30", "16:30", "17:30", "18:30", "19:30"];

  // NUEVOS ESTADOS: Para mostrar el QR y guardar los datos de la cita
  const [showQR, setShowQR] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);
  const [qrImage, setQrImage] = useState('/qr_pago.png'); // Estado para el QR dinámico
  
  // Función principal
  const handleConfirm = async () => {
    // 1. Validaciones
    if (!service) return toast.error("Por favor selecciona un tratamiento.");
    if (!date) return toast.error("Por favor selecciona una fecha.");
    if (!time) return toast.error("Por favor selecciona un horario.");
    if (!name.trim()) return toast.error("Por favor ingresa tu nombre.");
    if (!phone.trim()) return toast.error("Por favor ingresa tu teléfono (WhatsApp).");

    setIsSubmitting(true);

    try {
      // 2. Preparamos el paquete de datos en formato nativo para el Servidor
      const formData = new FormData();
      formData.append("name", name);
      formData.append("phone", phone);
      formData.append("email", email);
      formData.append("service", service);
      formData.append("date", format(date, "yyyy-MM-dd"));
      formData.append("time", time);

      // 3. Llamamos a la Base de Datos (Si choca el horario, lanzará error)
      await createBooking(formData);
      const urlDelQR = await getQR();
      setQrImage(urlDelQR);
      toast.success("¡Horario reservado con éxito! Procede al pago.");
      
      // 4. Guardamos los datos para el mensaje de WhatsApp y mostramos la pantalla del QR
      setBookingData({ service, date, time });
      setShowQR(true);

    } catch (error: any) {
      // Si otra persona ganó el horario, el error sale aquí
      toast.error(error.message || "Hubo un error al guardar la reserva. Intenta de nuevo.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Efecto para buscar horas ocupadas
  useEffect(() => {
    if (date) {
      const fetchAvailability = async () => {
        const times = await getBookedTimes(format(date, "yyyy-MM-dd"));
        setBookedTimes(times);
        setTime(undefined);
      };
      fetchAvailability();
    }
  }, [date]);

  // =======================================================================
  // VISTA 2: PANTALLA DE PAGO QR (Solo se muestra si la reserva fue exitosa)
  // =======================================================================
  if (showQR) {
    const mensajeWA = `Hola Puerto Natura. Acabo de hacer una reserva para ${bookingData?.service} el día ${bookingData?.date ? format(bookingData.date, "yyyy-MM-dd") : ''} a las ${bookingData?.time}. Adjunto el comprobante de pago de mi QR.`;
    
    return (
      <section id="reservas" className="py-24 bg-[#F7F5F0] text-[#3E362E] border-t border-[#E8E4D9]">
        <div className="container mx-auto px-4 max-w-md text-center space-y-6 bg-white p-8 md:p-12 rounded-[2rem] shadow-2xl border border-[#D1C7BD]">
          
          <h2 className="text-3xl font-light mb-2">Confirma tu <span className="font-serif italic text-[#8C7A6B]">Reserva</span></h2>
          
          {/* Contenedor del QR (Diseño más limpio) */}
          <div className="relative w-56 h-56 mx-auto mb-4 border-2 border-[#E8E4D9] rounded-2xl overflow-hidden p-3 bg-white shadow-inner">
            <Image src={qrImage} alt="Código QR de Pago Puerto Natura" fill className="object-contain" loading="eager" />
          </div>

          {/* SÚPER BOTÓN DE DESCARGA */}
          <a
            href={qrImage}
            download="QR_PuertoNatura_Pago.png"
            className="w-full flex items-center justify-center gap-2 bg-[#3E362E] text-white px-8 py-4 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
          >
            <Download size={18} />
            Guardar QR en Galería
          </a>

          {/* Instrucción amigable para el usuario */}
          <p className="text-xs text-[#8C7A6B] mt-4 mb-6 leading-relaxed">
            Si estás en tu celular, descarga la imagen y súbela directamente a la opción "Pagar con QR" en la app de tu banco.
          </p>

          <a 
            href={`https://wa.me/59172713083?text=${encodeURIComponent(mensajeWA)}`}
            target="_blank"
            className="block w-full bg-[#25D366] text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-[#1EBE57] transition-all shadow-lg"
          >
            Ya pagué, enviar comprobante
          </a>

          {/* Botón para resetear y volver al formulario */}
          <Button 
            variant="ghost"
            className="w-full text-[#8C7A6B] hover:text-[#3E362E] hover:bg-[#F7F5F0]"
            onClick={() => {
              setShowQR(false);
              setName(""); setPhone(""); setEmail(""); setTime(undefined); setService(""); setDate(new Date());
            }}
          >
            Volver al inicio
          </Button>
        </div>
      </section>
    );
  }

  // =======================================================================
  // VISTA 1: FORMULARIO PRINCIPAL
  // =======================================================================
  return (
    <section id="reservas" className="py-24 bg-[#F7F5F0] text-[#3E362E] border-t border-[#E8E4D9]">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        
        <div className="mb-16">
          <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-4">
            Agendar <span className="font-serif italic text-[#8C7A6B]">Cita</span>
          </h2>
          <p className="text-[#6B5D54] text-sm md:text-base max-w-xl">
            Seleccione el tratamiento, la fecha y el horario de su preferencia. Nos pondremos en contacto para confirmar su reserva.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          
          {/* Columna Izquierda: Servicio y Calendario */}
          <div className="lg:col-span-7 space-y-10">
            
            <div className="space-y-4">
              <Label className="text-xs font-medium tracking-widest text-[#8C7A6B] uppercase">1. Tratamiento</Label>
              <Select onValueChange={setService} value={service}>
                <SelectTrigger className="w-full bg-transparent border-[#D1C7BD] text-[#3E362E] h-14 rounded-none focus:ring-1 focus:ring-[#8C7A6B] transition-all">
                  <SelectValue placeholder="Seleccione un servicio..." />
                </SelectTrigger>
                <SelectContent className="bg-[#F7F5F0] border-[#D1C7BD] text-[#3E362E]">
                  <SelectItem value="Sauna Seco y Vapor">Sauna Seco y Vapor (60 min)</SelectItem>
                  <SelectItem value="Masajes Descontracturantes">Masajes Descontracturantes (45 min)</SelectItem>
                  <SelectItem value="Tratamientos Faciales">Tratamientos Faciales (30 min)</SelectItem>
                  <SelectItem value="Paquetes de Pareja">Paquetes de Pareja (90 min)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <Label className="text-xs font-medium tracking-widest text-[#8C7A6B] uppercase">2. Seleccionar Fecha</Label>
              <div className="border border-[#D1C7BD] p-4 bg-white/50 rounded-sm flex justify-center shadow-sm">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  locale={es}
                  className="text-[#3E362E]"
                  classNames={{
                    day_selected: "bg-[#3E362E] text-white hover:bg-[#5C5146] hover:text-white focus:bg-[#3E362E] focus:text-white",
                    day_today: "bg-[#E8E4D9] text-[#3E362E] font-bold",
                  }}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                />
              </div>
            </div>

          </div>

          {/* Columna Derecha: Horas y Datos */}
          <div className="lg:col-span-5 space-y-10">
            
            <div className="space-y-4">
              <Label className="text-xs font-medium tracking-widest text-[#8C7A6B] uppercase">
                3. Horario para el {date ? format(date, "d 'de' MMMM", { locale: es }) : "..."}
              </Label>
              <div className="grid grid-cols-3 gap-3">
               {timeSlots.map((slot) => {
                  const isBooked = bookedTimes.includes(slot); // ¿Está ocupada o bloqueada?
                  
                  return (
                    <Button
                      key={slot}
                      type="button"
                      variant="outline"
                      disabled={isBooked} // APAGAMOS EL BOTÓN
                      onClick={() => setTime(slot)}
                      className={`h-12 rounded-none border-[#D1C7BD] transition-all ${
                        isBooked 
                          ? "opacity-30 cursor-not-allowed bg-transparent text-[#A3988E] line-through" 
                          : time === slot 
                            ? "bg-[#3E362E] text-[#F7F5F0] border-[#3E362E] hover:bg-[#5C5146]" 
                            : "bg-transparent text-[#6B5D54] hover:text-[#3E362E] hover:border-[#8C7A6B] hover:bg-white/50"
                      }`}
                    >
                      {slot}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6 pt-6 border-t border-[#D1C7BD]">
              <Label className="text-xs font-medium tracking-widest text-[#8C7A6B] uppercase">4. Sus Datos</Label>
              
              <div className="space-y-4">
                <Input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre completo" 
                  className="bg-transparent border-[#D1C7BD] border-b text-[#3E362E] placeholder:text-[#A3988E] h-12 rounded-none focus-visible:ring-0 focus-visible:border-[#3E362E] px-0 shadow-none"
                />
                <Input 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                  placeholder="Teléfono (WhatsApp)" 
                  className="bg-transparent border-[#D1C7BD] border-b text-[#3E362E] placeholder:text-[#A3988E] h-12 rounded-none focus-visible:ring-0 focus-visible:border-[#3E362E] px-0 shadow-none"
                />
                <Input 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Correo electrónico (Opcional)" 
                  className="bg-transparent border-[#D1C7BD] border-b text-[#3E362E] placeholder:text-[#A3988E] h-12 rounded-none focus-visible:ring-0 focus-visible:border-[#3E362E] px-0 shadow-none"
                />
              </div>
            </div>

            <Button 
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="w-full h-14 bg-[#3E362E] text-[#F7F5F0] hover:bg-[#5C5146] rounded-none text-sm font-bold tracking-widest uppercase transition-colors mt-8 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Procesando..." : "Confirmar Reserva (Pago QR)"}
            </Button>

          </div>
        </div>
      </div>
    </section>
  );
}