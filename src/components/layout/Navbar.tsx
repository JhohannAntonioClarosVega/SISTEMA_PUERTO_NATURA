"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react"; // Importamos los íconos para el celular

export function Navbar() {
  // Estado para saber si el menú del celular está abierto o cerrado
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="absolute top-0 left-0 z-50 w-full bg-transparent px-6 py-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between relative">
        
        {/* LOGO (Se queda siempre arriba de todo, incluso si el menú se abre) */}
        <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105 z-50">
          <Image 
            src="/images/logo_natura1.png" 
            alt="Puerto Natura Logo" 
            width={400} 
            height={120} 
            priority 
            // En celular (w-32) es un poco más pequeño, en PC (md:w-40) vuelve a su tamaño
            className="w-32 md:w-40 h-auto object-contain object-left brightness-0 invert opacity-90" 
          />
        </Link>
        
        {/* ========================================================
            VISTA PC (Se oculta en celular)
            ======================================================== */}
        <nav className="hidden md:flex items-center gap-10 text-xs font-bold tracking-[0.2em] text-white/90 uppercase">
          <Link href="#servicios" className="hover:text-[#8C7A6B] transition-colors">Servicios</Link>
          <Link href="#instalaciones" className="hover:text-[#8C7A6B] transition-colors">Instalaciones</Link>
          <Link href="#contacto" className="hover:text-[#8C7A6B] transition-colors">Contacto</Link>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button asChild variant="ghost" className="text-white/60 hover:text-white hover:bg-white/10 rounded-full h-11 px-5 tracking-widest uppercase text-[10px] font-bold transition-all">
            <Link href="/login">Personal</Link>
          </Button>
          <Button asChild className="bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 hover:scale-105 rounded-full h-11 px-8 tracking-widest uppercase text-xs font-bold transition-all shadow-lg">
            <Link href="#reservas">Agendar Cita</Link>
          </Button>
        </div>

        {/* ========================================================
            VISTA CELULAR (Botón Hamburguesa)
            ======================================================== */}
        <button 
          className="md:hidden z-50 text-white p-2"
          onClick={() => setIsOpen(!isOpen)}
        >
          {/* Si está abierto muestra la "X", si está cerrado muestra las 3 rayitas */}
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        {/* ========================================================
            EL MENÚ DESPLEGABLE DEL CELULAR (Pantalla completa)
            ======================================================== */}
        <div className={`
          fixed inset-0 bg-[#3E362E]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-8 transition-all duration-300 md:hidden z-40
          ${isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}
        `}>
          <nav className="flex flex-col items-center gap-8 text-sm font-bold tracking-[0.2em] text-white uppercase mt-12">
            <Link href="#servicios" onClick={() => setIsOpen(false)} className="hover:text-[#8C7A6B] transition-colors">Servicios</Link>
            <Link href="#instalaciones" onClick={() => setIsOpen(false)} className="hover:text-[#8C7A6B] transition-colors">Instalaciones</Link>
            <Link href="#contacto" onClick={() => setIsOpen(false)} className="hover:text-[#8C7A6B] transition-colors">Contacto</Link>
          </nav>

          <div className="flex flex-col items-center gap-4 mt-8 w-full px-12">
            {/* El botón de Agendar destaca en blanco */}
            <Button asChild className="w-full bg-white text-[#3E362E] hover:bg-gray-200 rounded-full h-14 tracking-widest uppercase text-xs font-bold transition-all shadow-lg">
              <Link href="#reservas" onClick={() => setIsOpen(false)}>Agendar Cita</Link>
            </Button>
            
            <Button asChild variant="ghost" className="w-full text-white/60 hover:text-white hover:bg-white/10 rounded-full h-12 tracking-widest uppercase text-[10px] font-bold transition-all">
              <Link href="/login" onClick={() => setIsOpen(false)} target="_blank">Acceso Personal</Link>
            </Button>
          </div>
        </div>

      </div>
    </header>
  );
}