import { createClient } from '@supabase/supabase-js';

export default async function SpaStatus() {
  // Conectamos a Supabase (Seguro porque es Server Component)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // 1. Obtener la hora EXACTA en Bolivia (Sin importar dónde esté el servidor)
  const boliviaTime = new Date(new Date().toLocaleString("en-US", {timeZone: "America/La_Paz"}));
  const year = boliviaTime.getFullYear();
  const month = String(boliviaTime.getMonth() + 1).padStart(2, '0');
  const day = String(boliviaTime.getDate()).padStart(2, '0');
  const todayString = `${year}-${month}-${day}`;

  const dayOfWeek = boliviaTime.getDay(); // 0 = Domingo, 1 = Lunes...
  const currentHour = boliviaTime.getHours();
  const currentMinute = boliviaTime.getMinutes();
  const timeInMinutes = currentHour * 60 + currentMinute;

  // 2. ¿Está dentro del horario comercial?
  // L-V: 13:30 (810) - 20:30 (1230)
  // S-D: 10:00 (600) - 21:00 (1260)
  let isOpen = false;
  if (dayOfWeek >= 1 && dayOfWeek <= 5) {
    if (timeInMinutes >= 810 && timeInMinutes <= 1230) isOpen = true;
  } else {
    if (timeInMinutes >= 600 && timeInMinutes <= 1260) isOpen = true;
  }

  // 3. Buscar si el Administrador bloqueó HORARIOS PARA HOY
  const { data: blocks } = await supabase
    .from('appointments')
    .select('notes, appointment_time')
    .eq('appointment_date', todayString)
    .eq('status', 'bloqueado');

  let currentBlockReason = null;

  if (blocks && blocks.length > 0) {
    // Revisamos si la hora actual choca exactamente con la hora bloqueada (Turnos de 1 hora)
    for (const block of blocks) {
      const [h, m] = block.appointment_time.split(':').map(Number);
      const blockStart = h * 60 + m;
      const blockEnd = blockStart + 60; // El bloqueo dura 60 minutos

      if (timeInMinutes >= blockStart && timeInMinutes < blockEnd) {
        currentBlockReason = block.notes; // Capturamos el motivo (ej. Mantenimiento)
        isOpen = false;
        break;
      }
    }
  }

  // ==========================================
  // 4. RENDERIZADO VISUAL DEL BADGE
  // ==========================================
  
  // CASO 1: El administrador lo bloqueó manualmente en este momento
  if (currentBlockReason) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 border border-red-500/30 backdrop-blur-md text-red-100 text-xs font-bold uppercase tracking-widest shadow-lg mb-6">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
        </span>
        Cerrado: {currentBlockReason}
      </div>
    );
  }

  // CASO 2: Es de madrugada o fuera de horario
  if (!isOpen) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/40 border border-white/20 backdrop-blur-md text-white/80 text-xs font-bold uppercase tracking-widest shadow-lg mb-6">
        <span className="w-2.5 h-2.5 rounded-full bg-gray-400"></span>
        Cerrado (Fuera de horario)
      </div>
    );
  }

  // CASO 3: Abierto y listo para recibir reservas
  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-500/30 backdrop-blur-md text-emerald-100 text-xs font-bold uppercase tracking-widest shadow-lg mb-6">
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
      </span>
      Abierto Ahora
    </div>
  );
}