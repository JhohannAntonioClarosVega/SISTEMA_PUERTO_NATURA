import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from '@supabase/supabase-js'
import { format } from 'date-fns'
import AdminUI from "../../components/admin/AdminUI";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export default async function AdminDashboard() {
  const cookieStore = await cookies();
  if (cookieStore.get("admin_session")?.value !== "true") {
    redirect("/login");
  }

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*')
    .order('appointment_date', { ascending: false });

  const uniqueClients = [...new Set(appointments?.map(a => a.client_phone))];
  const todayString = format(new Date(), "yyyy-MM-dd");
  const isMaintenanceToday = appointments?.some(
    app => app.appointment_date === todayString && app.status === 'bloqueado'
  );

  return (
    <AdminUI 
      appointments={appointments} 
      uniqueClients={uniqueClients.length} 
      isMaintenanceToday={isMaintenanceToday} 
    />
  );
}