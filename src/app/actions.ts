"use server"

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache';
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function createBooking(formData: FormData) {
  // 1. SOLUCIÓN AL ERROR: Extraemos los datos con los nombres exactos que manda el formulario
  const client_name = formData.get('name') as string;
  const client_phone = formData.get('phone') as string;
  const client_email = formData.get('email') as string;
  const service = formData.get('service') as string;
  const appointment_date = formData.get('date') as string;
  const appointment_time = formData.get('time') as string;

  const { error } = await supabase
    .from('appointments')
    .insert([{ 
      client_name, 
      client_phone, 
      client_email, 
      service, 
      appointment_date, 
      appointment_time,
      status: 'pendiente'
    }]);

  if (error) {
    if (error.code === '23505') {
      throw new Error('Lo sentimos, este horario acaba de ser reservado.');
    }
    throw new Error(error.message);
  }
  
  revalidatePath('/admin');
}



// 2. NUEVAS FUNCIONES PARA EL QR
export async function getQR() {
  const { data } = await supabase.from('spa_settings').select('qr_image').eq('id', 1).single();
  return data?.qr_image || '/qr_pago.png';
}

export async function updateQR(base64Image: string) {
  await supabase.from('spa_settings').update({ qr_image: base64Image }).eq('id', 1);
  revalidatePath('/admin');
}
export async function updateStatus(id: string, newStatus: string) {
  const { error } = await supabase
    .from('appointments')
    .update({ status: newStatus })
    .eq('id', id);

  if (error) {
    console.error("Error actualizando:", error);
    throw new Error('Error al actualizar el estado');
  }
  

  // Esto hace que Next.js recargue la tabla del Admin instantáneamente
  revalidatePath('/admin');
}

// Función para bloquear un horario desde el Admin
// 1. FUNCIÓN MEJORADA PARA BLOQUEAR POR RANGOS CON VALIDACIÓN
export async function blockTimeSlot(formData: FormData) {
  const date = formData.get('date') as string;
  const startTime = formData.get('startTime') as string;
  const endTime = formData.get('endTime') as string;
  const reason = formData.get('reason') as string;

  const startHour = parseInt(startTime.split(':')[0]);
  const endHour = parseInt(endTime.split(':')[0]);

  // Validamos que el rango tenga sentido
  if (startHour >= endHour) {
    return { error: "La hora de fin debe ser mayor a la hora de inicio." };
  }

  // Generamos los horarios a bloquear (ej. 13:30 a 15:30 -> ['13:30', '14:30'])
  const slotsToBlock = [];
  for (let h = startHour; h < endHour; h++) {
    slotsToBlock.push(`${h}:30`);
  }

  // Buscamos si ya hay citas en esos horarios
  const { data: existingAppointments } = await supabase
    .from('appointments')
    .select('appointment_time, client_name')
    .eq('appointment_date', date)
    .in('appointment_time', slotsToBlock);

  // SI HAY CONFLICTO, DETENEMOS TODO Y AVISAMOS AL PANEL
  if (existingAppointments && existingAppointments.length > 0) {
    return { error: `¡Choque de horarios! Ya existe un registro a las ${existingAppointments[0].appointment_time}.` };
  }

  // Si está libre, insertamos todos los bloqueos
  const inserts = slotsToBlock.map(time => ({
    client_name: 'SISTEMA',
    client_phone: '00000000',
    client_email: 'sistema@puertonatura.com',
    service: 'BLOQUEO',
    appointment_date: date,
    appointment_time: time,
    status: 'bloqueado',
    notes: reason
  }));

  const { error } = await supabase.from('appointments').insert(inserts);

  if (error) return { error: error.message };
  
  revalidatePath('/admin');
  return { success: true };
}

// 2. NUEVA FUNCIÓN PARA REABRIR EL SPA
export async function unblockTimeSlot(id: string) {
  const { error } = await supabase.from('appointments').delete().eq('id', id);
  if (error) return { error: error.message };
  
  revalidatePath('/admin');
  return { success: true };
}

// Función para que el cliente sepa qué horas ya no están disponibles
export async function getBookedTimes(date: string) {
  const { data, error } = await supabase
    .from('appointments')
    .select('appointment_time')
    .eq('appointment_date', date);
    
  if (error) return [];
  return data.map(app => app.appointment_time);
}



export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_session');
  redirect('/login');
}


export async function updateCredentials(formData: FormData) {
  const currentPass = formData.get('currentPass') as string;
  const newUsername = formData.get('newUsername') as string;
  const newPass = formData.get('newPass') as string;

  // 1. Verificamos que la contraseña actual sea correcta
  const { data } = await supabase.from('spa_settings').select('admin_pass').eq('id', 1).single();
  
  if (data?.admin_pass !== currentPass) {
    return { error: "La contraseña actual es incorrecta. Por seguridad, no se guardaron los cambios." };
  }

  // 2. Si es correcta, actualizamos las credenciales
  const { error } = await supabase.from('spa_settings').update({ 
    admin_user: newUsername, 
    admin_pass: newPass 
  }).eq('id', 1);

  if (error) return { error: error.message };

  return { success: true };
}
