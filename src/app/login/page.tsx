import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link"; // Agregado para el botón de volver
import { Lock, User, AlertCircle, ArrowLeft } from "lucide-react"; // Agregamos ArrowLeft
import { createClient } from "@supabase/supabase-js";

// Conexión
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  
  async function handleLogin(formData: FormData) {
    "use server";
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    // Buscamos las credenciales reales en Supabase
    const { data } = await supabase.from('spa_settings').select('admin_user, admin_pass').eq('id', 1).single();

    if (username === data?.admin_user && password === data?.admin_pass) {
      const cookieStore = await cookies();
      cookieStore.set("admin_session", "true", { httpOnly: true, secure: true });
      redirect("/admin"); 
    } else {
      redirect("/login?error=1"); // Enviamos un error en la URL si falla
    }
  }

  // Esperamos los parámetros de búsqueda de forma asíncrona (Next.js 15+)
  const params = await searchParams;

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row font-sans relative">
      
      {/* BOTÓN PARA VOLVER A LA LANDING */}
     <a 
  href="/" 
  className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 text-white/60 hover:text-white text-xs font-bold tracking-widest uppercase transition-colors z-50"
>
  <ArrowLeft size={16} />
  Volver al inicio
</a>

      <div className="w-full md:w-5/12 bg-[#3E362E] min-h-[30vh] md:min-h-screen p-8 md:p-12 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white blur-3xl"></div>
          <div className="absolute bottom-0 -right-10 w-64 h-64 rounded-full bg-white blur-3xl"></div>
        </div>
        <div className="relative z-10 flex flex-col items-center text-center mt-8 md:mt-0">
          {/* EL LOGO CORREGIDO (Quitamos el style y pusimos w-56 md:w-64 h-auto) */}
          <Image 
            src="/images/logo_natura1.png" 
            alt="Logo" 
            width={280} 
            height={100} 
            className="w-56 md:w-64 h-auto brightness-0 invert mb-12" 
            priority 
          />
          <h2 className="text-3xl md:text-4xl font-light text-white mb-4">Bienvenido</h2>
          <p className="text-sm md:text-base text-white/70 max-w-sm leading-relaxed">Sistema integral de gestión de reservas y administración.</p>
        </div>
      </div>

      <div className="w-full md:w-7/12 bg-white min-h-[70vh] md:min-h-screen flex flex-col justify-center items-center p-8 md:p-16 lg:p-24">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-[#3E362E] mb-3">Iniciar Sesión</h1>
            <p className="text-[#8C7A6B] text-base">Ingresa tus credenciales para acceder al panel.</p>
          </div>

          {/* MENSAJE DE ERROR DE CREDENCIALES */}
          {params.error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center gap-3 text-sm font-medium animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={18} /> Usuario o contraseña incorrectos.
            </div>
          )}

          <form action={handleLogin} className="space-y-8">
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#8C7A6B] uppercase tracking-widest ml-1">Usuario</label>
              <div className="relative">
                <User className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8C7A6B]" size={20} />
                <input type="text" name="username" required className="w-full bg-transparent border-b-2 border-[#D1C7BD] text-[#3E362E] text-lg pl-9 pr-4 py-3 focus:outline-none focus:border-[#3E362E] transition-colors" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#8C7A6B] uppercase tracking-widest ml-1">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8C7A6B]" size={20} />
                <input type="password" name="password" required className="w-full bg-transparent border-b-2 border-[#D1C7BD] text-[#3E362E] text-lg pl-9 pr-4 py-3 focus:outline-none focus:border-[#3E362E] transition-colors" />
              </div>
            </div>
            <div className="pt-6">
              <button type="submit" className="w-full bg-[#3E362E] text-white py-5 rounded-full text-sm font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg hover:-translate-y-1">
                Ingresar al Sistema
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}