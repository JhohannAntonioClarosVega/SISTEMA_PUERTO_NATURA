"use client";

import { useState } from "react";
import { format, isToday, isThisWeek, isThisMonth, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Users, Calendar as CalendarIcon, Clock, Lock, CheckCircle2, AlertCircle, MessageCircle, LogOut, Gift, CheckCircle, Unlock, QrCode, Settings, Key, Shield } from "lucide-react";
import Image from "next/image";
import { updateStatus, blockTimeSlot, logoutAdmin, updateQR, unblockTimeSlot, updateCredentials } from '@/app/actions';
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// ============================================================================
// 1. COMPONENTE PRINCIPAL (EL ORQUESTADOR)
// ============================================================================
export default function AdminUI({ appointments, uniqueClients }: any) {
  const [activeTab, setActiveTab] = useState<'agenda' | 'clientes'>('agenda');
  const [calendarView, setCalendarView] = useState<'todas' | 'diaria' | 'semanal' | 'mensual'>('todas');
  
  // ESTADOS PARA MODALES
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [qrSuccessModal, setQrSuccessModal] = useState(false);
  const [blockSuccessData, setBlockSuccessData] = useState<{reason: string, start: string, end: string} | null>(null);

  const filteredAppointments = appointments?.filter((app: any) => {
    if (calendarView === 'todas') return true;
    const date = parseISO(app.appointment_date);
    if (calendarView === 'diaria') return isToday(date);
    if (calendarView === 'semanal') return isThisWeek(date, { weekStartsOn: 1 });
    if (calendarView === 'mensual') return isThisMonth(date);
    return true;
  });

  const clientsDB = appointments?.reduce((acc: any, app: any) => {
    if (app.client_name === 'SISTEMA') return acc;
    const uniqueKey = `${app.client_name.toLowerCase().trim()}-${app.client_phone}`;
    if (!acc[uniqueKey]) {
      acc[uniqueKey] = { name: app.client_name, phone: app.client_phone, visits: 0 };
    }
    acc[uniqueKey].visits += 1;
    return acc;
  }, {});
  const clientsList = Object.values(clientsDB || {}).sort((a: any, b: any) => b.visits - a.visits);

  return (
    <div className="min-h-screen bg-[#F7F5F0] font-sans text-slate-900 pb-20">
      <NavBar setIsLogoutOpen={setIsLogoutOpen} setIsSettingsOpen={setIsSettingsOpen} />

      <main className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#3E362E]">Dashboard de Gestión</h1>
          <p className="text-[#8C7A6B] text-sm mt-1">Control total de tu spa.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GestorDisponibilidad setBlockSuccessData={setBlockSuccessData} />
          <GestorQR setQrSuccessModal={setQrSuccessModal} />
        </div>

    {/* CÓDIGO CORREGIDO: Le pasamos la longitud real de la lista, no la del servidor */}
        <TabNavigation 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          totalClients={clientsList.length} 
        />

        {activeTab === 'agenda' && (
          <VistaAgenda filteredAppointments={filteredAppointments} calendarView={calendarView} setCalendarView={setCalendarView} />
        )}

        {activeTab === 'clientes' && (
          <VistaClientes clientsList={clientsList} />
        )}
      </main>

      {/* RENDERIZADO DE MODALES GLOBALES */}
      {isLogoutOpen && <ModalLogout setIsLogoutOpen={setIsLogoutOpen} />}
      {isSettingsOpen && <ModalSettings setIsSettingsOpen={setIsSettingsOpen} />}
      {qrSuccessModal && <ModalExitoQR setQrSuccessModal={setQrSuccessModal} />}
      {blockSuccessData && <ModalExitoBloqueo data={blockSuccessData} setBlockSuccessData={setBlockSuccessData} />}
    </div>
  );
}

// ============================================================================
// 2. SUB-COMPONENTES DE LA INTERFAZ
// ============================================================================

function NavBar({ setIsLogoutOpen, setIsSettingsOpen }: any) {
  return (
    <nav className="bg-[#3E362E] px-8 py-4 mb-8 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* CÓDIGO CORREGIDO: Logo más grande (h-10 en celulares, h-14 en PC) */}
        <Image 
          src="/images/logo_natura1.png" 
          alt="Logo Puerto Natura" 
          width={200} 
          height={60} 
          className="h-10 md:h-14 w-auto brightness-0 invert" 
          priority 
        />
        <div className="flex items-center gap-4 md:gap-6">
          <button onClick={() => setIsSettingsOpen(true)} className="text-white/60 hover:text-white text-[10px] md:text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors">
            Configuración <Settings size={16} />
          </button>
          <button onClick={() => setIsLogoutOpen(true)} className="text-white/60 hover:text-red-400 text-[10px] md:text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors border-l border-white/20 pl-4 md:pl-6">
            Salir <LogOut size={16} />
          </button>
        </div>
      </div>
    </nav>
  );
}

function GestorDisponibilidad({ setBlockSuccessData }: any) {
  const [blockDate, setBlockDate] = useState<Date | undefined>(new Date());
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [reason, setReason] = useState<string>("Mantenimiento del Sauna");
  const [isBlocking, setIsBlocking] = useState(false);
  
  // NUEVO: Estado para mostrar los errores en pantalla (A prueba de QA)
  const [localError, setLocalError] = useState<string | null>(null);

  const handleBlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null); // Limpiamos errores antiguos

    // Validaciones
    if (!blockDate) return setLocalError("Debes seleccionar una fecha en el calendario.");
    if (!startTime || !endTime) return setLocalError("Debes seleccionar hora de inicio y fin.");
    
    const startHour = parseInt(startTime.split(':')[0]);
    const endHour = parseInt(endTime.split(':')[0]);
    if (startHour >= endHour) return setLocalError("La hora de fin debe ser posterior a la de inicio.");

    setIsBlocking(true);
    const formData = new FormData();
    formData.append("date", format(blockDate, "yyyy-MM-dd"));
    formData.append("startTime", startTime);
    formData.append("endTime", endTime);
    formData.append("reason", reason);

    try {
      const res = await blockTimeSlot(formData);
      // Si el servidor (Supabase) rechaza el bloqueo por choque de horarios:
      if (res?.error) {
        setLocalError(res.error);
        toast.error(res.error);
      } else {
        // ÉXITO: Lanzamos el modal y limpiamos todo
        setBlockSuccessData({ reason, start: startTime, end: endTime });
        setStartTime(""); 
        setEndTime("");
      }
    } catch (error) {
      setLocalError("Error de conexión. El servidor no respondió.");
    } finally {
      setIsBlocking(false);
    }
  };

  return (
    <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#D1C7BD] shadow-sm flex flex-col justify-between">
      <p className="text-xs font-bold text-[#8C7A6B] uppercase mb-4 flex items-center gap-2">
        <Lock size={14}/> Gestor de Disponibilidad
      </p>
      
      <form onSubmit={handleBlockSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Popover>
            <PopoverTrigger asChild>
              {/* BUG CORREGIDO: Le agregamos type="button" explícitamente */}
              <Button type="button" variant={"outline"} className={cn("w-full sm:w-[240px] justify-start text-left font-normal h-12 rounded-xl border-[#D1C7BD]", !blockDate && "text-muted-foreground")}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {blockDate ? format(blockDate, "PPP", { locale: es }) : <span>Elegir fecha</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 border-[#D1C7BD] rounded-2xl shadow-xl">
              <Calendar mode="single" selected={blockDate} onSelect={setBlockDate} initialFocus locale={es} disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))} />
            </PopoverContent>
          </Popover>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select onValueChange={setStartTime} value={startTime}>
              <SelectTrigger className="w-[110px] h-12 bg-white border-[#D1C7BD] rounded-xl text-sm"><SelectValue placeholder="Inicio" /></SelectTrigger>
              <SelectContent className="bg-white border-[#D1C7BD] rounded-xl">
                {["13:30","14:30","15:30","16:30","17:30","18:30","19:30"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            <span className="text-xs font-bold text-[#8C7A6B]">A</span>
            <Select onValueChange={setEndTime} value={endTime}>
              <SelectTrigger className="w-[110px] h-12 bg-white border-[#D1C7BD] rounded-xl text-sm"><SelectValue placeholder="Fin" /></SelectTrigger>
              <SelectContent className="bg-white border-[#D1C7BD] rounded-xl">
                {["14:30","15:30","16:30","17:30","18:30","19:30","20:30"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <Select onValueChange={setReason} value={reason}>
            <SelectTrigger className="w-full sm:w-[180px] h-12 bg-white border-[#D1C7BD] rounded-xl text-sm text-red-600 font-medium">
              <SelectValue placeholder="Motivo..." />
            </SelectTrigger>
            <SelectContent className="bg-white border-[#D1C7BD] rounded-xl">
              <SelectItem value="Mantenimiento del Sauna" className="text-red-600 font-medium">Mantenimiento</SelectItem>
              <SelectItem value="Descanso del Personal" className="text-red-600 font-medium">Descanso Staff</SelectItem>
              <SelectItem value="Cerrado temporalmente" className="text-red-600 font-medium">Cerrado General</SelectItem>
            </SelectContent>
          </Select>
          
          <Button type="submit" disabled={isBlocking} className="h-12 bg-[#3E362E] text-white rounded-xl text-xs font-bold hover:bg-black transition-all w-full sm:w-auto shadow-md">
            {isBlocking ? "..." : "Bloquear"}
          </Button>
        </div>

        {/* TEXTO DE ERROR VISIBLE PARA EL USUARIO */}
        {localError && (
          <p className="text-xs text-red-500 font-bold flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1">
            <AlertCircle size={14} /> {localError}
          </p>
        )}
      </form>
    </div>
  );
}

function GestorQR({ setQrSuccessModal }: any) {
  const [isUploadingQR, setIsUploadingQR] = useState(false);

 const handleQRFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUploadingQR(true);
    const file = (new FormData(e.currentTarget)).get("qrFile") as File;
    
    if (file && file.size > 0) {
      // 1. Validación de formato (Solo imágenes)
      if (!file.type.startsWith('image/')) {
        setIsUploadingQR(false); 
        return toast.error("Solo puedes subir imágenes.");
      }

      // 2. Validación de peso (Máximo 4MB)
      // 4 * 1024 * 1024 = 4,194,304 bytes = 4MB
      if (file.size > 4 * 1024 * 1024) {
        setIsUploadingQR(false); 
        return toast.error("La imagen es muy pesada. El tamaño máximo es 4MB.");
      }

      // 3. Procesamiento si todo está correcto
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        await updateQR(reader.result as string);
        setQrSuccessModal(true); // Lanzamos el modal de éxito
        setIsUploadingQR(false);
        (e.target as HTMLFormElement).reset(); // Limpiamos el input
      };
    } else {
      setIsUploadingQR(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-[#D1C7BD] shadow-sm flex flex-col justify-between group hover:border-[#8C7A6B] transition-colors">
      <div>
        <h3 className="text-xs font-bold text-[#3E362E] flex items-center gap-2 mb-2 uppercase tracking-widest"><QrCode size={16}/> QR Dinámico de Pago</h3>
        <p className="text-xs text-[#8C7A6B] mb-4">Sube un nuevo QR si cambiaste de cuenta.</p>
      </div>
      <form onSubmit={handleQRFormSubmit} className="flex flex-col gap-2">
        <input type="file" name="qrFile" accept="image/*" required className="text-xs w-full border border-[#D1C7BD] p-2 rounded-xl text-[#8C7A6B] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#F7F5F0] file:text-[#3E362E] hover:file:bg-[#E8E4D9]" />
        <Button type="submit" disabled={isUploadingQR} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md h-10">
          {isUploadingQR ? "Actualizando..." : "Actualizar QR"}
        </Button>
      </form>
    </div>
  );
}

// ============================================================================
// 3. SECCIÓN DE MODALES FLOTANTES (QA & UX)
// ============================================================================

function ModalExitoQR({ setQrSuccessModal }: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-[2rem] w-full max-w-sm p-8 text-center shadow-2xl animate-in zoom-in-95">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-500">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="text-2xl font-bold text-[#3E362E] mb-2">¡QR Actualizado!</h3>
        <p className="text-[#8C7A6B] text-sm mb-8 leading-relaxed">
          El código QR se subió exitosamente. Los clientes ahora verán esta nueva imagen al confirmar su reserva.
        </p>
        <Button onClick={() => setQrSuccessModal(false)} className="w-full h-12 bg-emerald-500 text-white rounded-full font-bold uppercase tracking-widest text-[10px] shadow-lg hover:bg-emerald-600">
          Entendido
        </Button>
      </div>
    </div>
  );
}

function ModalExitoBloqueo({ data, setBlockSuccessData }: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-[2rem] w-full max-w-sm p-8 text-center shadow-2xl animate-in zoom-in-95">
        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-500">
          <Lock size={28} />
        </div>
        <h3 className="text-2xl font-bold text-[#3E362E] mb-2">Horario Bloqueado</h3>
        <p className="text-[#8C7A6B] text-sm mb-6 leading-relaxed">
          El sistema ya no recibirá reservas en este bloque.
        </p>
        <div className="bg-[#F7F5F0] p-4 rounded-xl border border-[#D1C7BD] mb-8 text-left">
          <p className="text-xs text-[#8C7A6B] uppercase font-bold tracking-widest mb-1">Detalles:</p>
          <p className="text-sm font-medium text-[#3E362E]">• Motivo: <span className="text-red-600">{data.reason}</span></p>
          <p className="text-sm font-medium text-[#3E362E]">• Desde: {data.start}</p>
          <p className="text-sm font-medium text-[#3E362E]">• Hasta: {data.end}</p>
        </div>
        <Button onClick={() => setBlockSuccessData(null)} className="w-full h-12 bg-[#3E362E] text-white rounded-full font-bold uppercase tracking-widest text-[10px] shadow-lg hover:bg-black">
          Cerrar
        </Button>
      </div>
    </div>
  );
}

function ModalSettings({ setIsSettingsOpen }: any) {
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPass = formData.get('newPass') as string;
    const confirmPass = formData.get('confirmPass') as string;

    // Validación lado del cliente (QA)
    if (newPass !== confirmPass) {
      return toast.error("Las nuevas contraseñas no coinciden.");
    }

    setIsSaving(true);
    const res = await updateCredentials(formData);
    setIsSaving(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("¡Credenciales actualizadas correctamente!");
      setIsSettingsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-[#E8E4D9] rounded-full flex items-center justify-center text-[#3E362E]"><Shield size={20} /></div>
          <div>
            <h3 className="text-xl font-bold text-[#3E362E]">Seguridad</h3>
            <p className="text-[#8C7A6B] text-xs">Cambia tus credenciales de acceso.</p>
          </div>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[#8C7A6B]">Contraseña Actual</label>
            <input type="password" name="currentPass" required className="w-full text-sm p-3 rounded-xl border border-[#D1C7BD] bg-[#F7F5F0] focus:ring-1 focus:ring-[#8C7A6B] focus:outline-none" placeholder="Requerido por seguridad" />
          </div>
          
          <div className="pt-4 border-t border-[#E8E4D9] space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8C7A6B]">Nuevo Usuario</label>
              <input type="text" name="newUsername" required className="w-full text-sm p-3 rounded-xl border border-[#D1C7BD] focus:ring-1 focus:ring-[#8C7A6B] focus:outline-none" placeholder="Ej: admin_natura" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8C7A6B]">Nueva Contraseña</label>
              <input type="password" name="newPass" required className="w-full text-sm p-3 rounded-xl border border-[#D1C7BD] focus:ring-1 focus:ring-[#8C7A6B] focus:outline-none" placeholder="Mínimo 6 caracteres" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8C7A6B]">Confirmar Nueva Contraseña</label>
              <input type="password" name="confirmPass" required className="w-full text-sm p-3 rounded-xl border border-[#D1C7BD] focus:ring-1 focus:ring-[#8C7A6B] focus:outline-none" placeholder="Repite la contraseña" />
            </div>
          </div>

          <div className="flex gap-3 pt-6">
            <Button type="button" onClick={() => setIsSettingsOpen(false)} variant="outline" className="flex-1 h-12 rounded-xl font-bold uppercase tracking-widest text-[10px] border-[#D1C7BD] text-[#8C7A6B]">Cancelar</Button>
            <Button type="submit" disabled={isSaving} className="flex-1 h-12 bg-[#3E362E] text-white rounded-xl font-bold uppercase tracking-widest text-[10px] shadow-lg">
              {isSaving ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// CÓDIGO CORREGIDO: Recibimos totalClients
function TabNavigation({ activeTab, setActiveTab, totalClients }: any) {
  return (
    <div className="flex gap-6 border-b border-[#D1C7BD] overflow-x-auto pb-1">
      <button onClick={() => setActiveTab('agenda')} className={`pb-3 text-sm font-bold tracking-widest uppercase transition-colors whitespace-nowrap ${activeTab === 'agenda' ? 'text-[#3E362E] border-b-2 border-[#3E362E]' : 'text-[#8C7A6B] hover:text-[#3E362E]'}`}>
        <CalendarIcon size={16} className="inline mr-2 mb-1"/> Agenda y Calendario
      </button>
      <button onClick={() => setActiveTab('clientes')} className={`pb-3 text-sm font-bold tracking-widest uppercase transition-colors whitespace-nowrap ${activeTab === 'clientes' ? 'text-[#3E362E] border-b-2 border-[#3E362E]' : 'text-[#8C7A6B] hover:text-[#3E362E]'}`}>
        {/* AQUÍ CAMBIAMOS A totalClients */}
        <Users size={16} className="inline mr-2 mb-1"/> Base de Clientes ({totalClients})
      </button>
    </div>
  );
}

function VistaAgenda({ filteredAppointments, calendarView, setCalendarView }: any) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex flex-wrap gap-2">
        {(['todas', 'diaria', 'semanal', 'mensual'] as const).map((view) => (
          <button key={view} onClick={() => setCalendarView(view)} className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${calendarView === view ? 'bg-[#3E362E] text-white shadow-md' : 'bg-white text-[#8C7A6B] border border-[#D1C7BD] hover:bg-[#F7F5F0]'}`}>
            {view === 'todas' ? 'Todas las citas' : `Vista ${view}`}
          </button>
        ))}
      </div>
      <div className="bg-white rounded-3xl border border-[#D1C7BD] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-spacing-0">
            <thead>
              <tr className="text-[10px] text-[#8C7A6B] font-bold uppercase tracking-widest bg-[#F7F5F0]/50 border-b border-[#D1C7BD]">
                <th className="px-6 py-5">Fecha y Hora</th><th className="px-6 py-5">Cliente</th><th className="px-6 py-5">Servicio</th><th className="px-6 py-5">Estado</th><th className="px-6 py-5">Gestión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D1C7BD]">
              {filteredAppointments?.length === 0 && (<tr><td colSpan={5} className="text-center py-12 text-[#8C7A6B]">No hay horarios registrados en esta vista.</td></tr>)}
              {filteredAppointments?.map((app: any) => (
                <tr key={app.id} className={`hover:bg-[#F7F5F0]/50 transition-colors ${app.status === 'bloqueado' ? 'bg-red-50/20' : ''}`}>
                  <td className="px-6 py-5">
                    <div className="font-bold text-[#3E362E] text-sm capitalize">{format(parseISO(app.appointment_date), "EEEE d MMM", { locale: es })}</div>
                    <div className="text-[#8C7A6B] font-black text-lg">{app.appointment_time}</div>
                  </td>
                  <td className="px-6 py-5">
                    {app.status === 'bloqueado' ? (
                      <div className="flex items-center gap-2 text-red-600 font-bold text-sm bg-red-50 p-2 rounded-lg w-fit"><Lock size={16} /> {app.notes || 'Bloqueado'}</div>
                    ) : (
                      <div className="flex flex-col"><span className="font-bold text-[#3E362E] uppercase text-sm">{app.client_name}</span><span className="text-xs text-[#8C7A6B]">{app.client_phone}</span></div>
                    )}
                  </td>
                  <td className="px-6 py-5">{app.status !== 'bloqueado' && <span className="text-xs font-bold text-[#8C7A6B]">{app.service}</span>}</td>
                  <td className="px-6 py-5"><StatusBadge status={app.status} /></td>
                  <td className="px-6 py-5">
                    {app.status === 'bloqueado' ? (
                      <form action={async () => {
                        const res = await unblockTimeSlot(app.id);
                        if (res?.error) toast.error(res.error); else toast.success("Spa reabierto.");
                      }}>
                        <Button type="submit" variant="outline" className="h-9 text-[10px] font-bold bg-emerald-100 border-emerald-200 text-emerald-700 rounded-xl hover:bg-emerald-200 transition-all flex items-center gap-1"><Unlock size={14}/> REABRIR</Button>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <a href={`https://wa.me/${app.client_phone.replace(/\D/g,'')}?text=Hola ${app.client_name}...`} target="_blank" className="p-2 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] rounded-xl transition-colors shadow-sm"><MessageCircle size={18} /></a>
                        {app.status === 'pendiente' && (
                          <form action={async () => { await updateStatus(app.id, 'confirmada'); toast.success("Confirmada."); }}>
                            <Button type="submit" className="h-9 text-[10px] font-bold bg-[#3E362E] text-white rounded-xl hover:bg-black transition-all shadow-sm">CONFIRMAR</Button>
                          </form>
                        )}
                        {app.status === 'confirmada' && (
                          <form action={async () => { await updateStatus(app.id, 'completada'); toast.success("Completada."); }}>
                            <Button type="submit" variant="outline" className="h-9 text-[10px] font-bold bg-blue-50 border-blue-200 text-blue-700 rounded-xl hover:bg-blue-100 transition-all flex items-center gap-1 shadow-sm"><CheckCircle size={14}/> FINALIZAR</Button>
                          </form>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function VistaClientes({ clientsList }: { clientsList: any[] }) {
  return (
    <div className="bg-white rounded-3xl border border-[#D1C7BD] shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
      <div className="p-6 md:p-8 border-b border-[#D1C7BD] bg-[#F7F5F0]/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#3E362E]">Historial de Visitantes</h3>
          <p className="text-sm text-[#8C7A6B] mt-1">Identifica clientes recurrentes y realiza campañas de fidelización.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-[#D1C7BD] text-xs font-bold text-[#3E362E] shadow-sm">Total Registrados: {clientsList.length}</div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-spacing-0">
          <thead>
            <tr className="text-[10px] text-[#8C7A6B] font-bold uppercase tracking-widest border-b border-[#D1C7BD]">
              <th className="px-6 py-5">Nombre del Cliente</th><th className="px-6 py-5">Teléfono / Contacto</th><th className="px-6 py-5 text-center">Total de Visitas</th><th className="px-6 py-5">Campañas (Marketing)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D1C7BD]">
            {clientsList.map((client: any, i: number) => (
              <tr key={i} className="hover:bg-[#F7F5F0]/50 transition-colors">
                <td className="px-6 py-5 font-bold text-[#3E362E] uppercase text-sm flex items-center gap-3">
                  {client.visits >= 2 ? <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-[8px] font-black tracking-widest border border-amber-200">VIP</span> : <span className="w-7 h-7 rounded-full bg-[#E8E4D9] flex items-center justify-center text-[#8C7A6B] text-xs">{client.name.charAt(0)}</span>} {client.name}
                </td>
                <td className="px-6 py-5 text-sm text-[#8C7A6B] font-medium">{client.phone}</td>
                <td className="px-6 py-5 text-center"><span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-black ${client.visits >= 2 ? 'bg-amber-500 text-white shadow-md' : 'bg-[#F7F5F0] text-[#8C7A6B]'}`}>{client.visits}</span></td>
                <td className="px-6 py-5"><a href={`https://wa.me/${client.phone.replace(/\D/g,'')}?text=¡Hola ${client.name}!...`} target="_blank" className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-3 py-2.5 rounded-xl hover:bg-indigo-100 transition-colors flex items-center gap-1.5 shadow-sm w-fit"><Gift size={14} /> ENVIAR PROMO</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ModalLogout({ setIsLogoutOpen }: { setIsLogoutOpen: (v: boolean) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-sm p-8 text-center shadow-2xl">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500"><LogOut size={28} /></div>
        <h3 className="text-2xl font-bold text-[#3E362E] mb-2">¿Cerrar Sesión?</h3>
        <p className="text-[#8C7A6B] text-sm mb-8">Tendrás que volver a ingresar tu contraseña para ver la agenda.</p>
        <div className="flex gap-3">
          <Button onClick={() => setIsLogoutOpen(false)} variant="outline" className="flex-1 h-12 rounded-full font-bold uppercase tracking-widest text-[10px] border-[#D1C7BD] text-[#8C7A6B] hover:bg-[#F7F5F0]">Cancelar</Button>
          <Button onClick={() => logoutAdmin()} className="flex-1 h-12 bg-red-500 text-white rounded-full font-bold uppercase tracking-widest text-[10px] shadow-lg hover:bg-red-600">Salir del Panel</Button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  let colorClass = ''; let icon = <AlertCircle size={12}/>;
  switch(status) {
    case 'confirmada': colorClass = 'bg-emerald-50 border-emerald-200 text-emerald-700'; icon = <CheckCircle2 size={12}/>; break;
    case 'completada': colorClass = 'bg-blue-50 border-blue-200 text-blue-700'; icon = <CheckCircle size={12}/>; break;
    case 'bloqueado': colorClass = 'bg-red-50 border-red-200 text-red-700'; icon = <Lock size={12}/>; break;
    default: colorClass = 'bg-amber-50 border-amber-200 text-amber-700';
  }
  return <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full w-fit border shadow-sm ${colorClass}`}>{icon}<span className="text-[10px] font-bold uppercase tracking-wider">{status}</span></div>;
}