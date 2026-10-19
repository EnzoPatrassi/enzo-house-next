"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function Header() {
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const actualizarContador = () => {
      const carrito = JSON.parse(localStorage.getItem("enzoCarrito")) || [];
      const total = carrito.reduce((acc, item) => acc + item.cantidad, 0);
      setCantidadCarrito(total);
    };

    actualizarContador();
    window.addEventListener("carritoActualizado", actualizarContador);
    return () => window.removeEventListener("carritoActualizado", actualizarContador);
  }, []);

  return (
    <>
      <header className="bg-[#FFFFFF] border-b-[3px] border-[#0D0D0D] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
          
          <Link href="/" className="flex items-center gap-3 group">
            <i className="fa-solid fa-house text-2xl text-[#E63946] group-hover:scale-110 transition-transform"></i>
            <span className="text-2xl md:text-3xl font-black tracking-widest text-[#0D0D0D] uppercase">ENZO HOUSE</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 ml-auto">
            <Link href="/" className="relative font-black uppercase tracking-widest text-sm group">
              <span className={`transition-colors ${pathname === '/' ? 'text-[#E63946]' : 'text-[#0D0D0D] hover:text-[#E63946]'}`}>Inicio</span>
            </Link>
            
            <Link href="/productos" className="relative font-black uppercase tracking-widest text-sm group">
              <span className={`transition-colors ${pathname === '/productos' ? 'text-[#E63946]' : 'text-[#0D0D0D] hover:text-[#E63946]'}`}>Catálogo</span>
            </Link>

            <Link href="/carrito">
              <motion.div 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }}
                className="tech-btn px-6 py-2 flex items-center gap-3"
              >
                <i className="fa-solid fa-cart-shopping"></i>
                <span>CARRITO</span>
                
                <AnimatePresence>
                  {cantidadCarrito > 0 && (
                    <motion.span 
                      key={cantidadCarrito}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="bg-[#E63946] text-[#FFFFFF] text-xs px-2 py-0.5 border-2 border-[#0D0D0D]"
                    >
                      {cantidadCarrito}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          </nav>
        </div>
      </header>

      {/* Menú Móvil Inferior con Íconos */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-[#FFFFFF] border-t-[3px] border-[#0D0D0D] z-[100] flex justify-around items-center h-16 pb-safe">
        
        <Link href="/" className="flex flex-col items-center justify-center w-full h-full relative group">
          <motion.div whileTap={{ scale: 0.8 }} className={`flex flex-col items-center font-black transition-colors ${pathname === '/' ? 'text-[#E63946]' : 'text-[#0D0D0D]'}`}>
            <i className="fa-solid fa-house text-xl mb-1"></i>
            <span className="text-[10px] uppercase tracking-widest">INICIO</span>
          </motion.div>
        </Link>
        
        <Link href="/productos" className="flex flex-col items-center justify-center w-full h-full relative group border-l-[3px] border-r-[3px] border-[#0D0D0D]">
          <motion.div whileTap={{ scale: 0.8 }} className={`flex flex-col items-center font-black transition-colors ${pathname === '/productos' ? 'text-[#E63946]' : 'text-[#0D0D0D]'}`}>
            <i className="fa-solid fa-box-open text-xl mb-1"></i>
            <span className="text-[10px] uppercase tracking-widest">CATÁLOGO</span>
          </motion.div>
        </Link>

        <Link href="/carrito" className="flex flex-col items-center justify-center w-full h-full relative group">
          <motion.div whileTap={{ scale: 0.8 }} className={`flex flex-col items-center font-black transition-colors ${pathname === '/carrito' ? 'text-[#E63946]' : 'text-[#0D0D0D]'}`}>
            <div className="relative">
              <i className="fa-solid fa-cart-shopping text-xl mb-1 block text-center"></i>
               <AnimatePresence>
                {cantidadCarrito > 0 && (
                  <motion.span 
                    key={cantidadCarrito}
                    initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    className="absolute -top-2 -right-3 bg-[#D4FF3F] text-[#0D0D0D] border-[2px] border-[#0D0D0D] text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full"
                  >
                    {cantidadCarrito}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <span className="text-[10px] uppercase tracking-widest">CARRITO</span>
          </motion.div>
        </Link>

      </nav>
    </>
  );
}