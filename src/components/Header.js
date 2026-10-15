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
      <header className="bg-azul border-b-4 border-turquesa sticky top-0 z-50 shadow-[0px_8px_0px_0px_#202B65] transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
          
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div whileHover={{ rotate: -15, scale: 1.1 }} transition={{ type: "spring", stiffness: 300 }}>
               <i className="fa-solid fa-house text-2xl text-crema group-hover:text-turquesa transition-colors"></i>
            </motion.div>
            <span className="comic-font text-3xl tracking-widest text-crema group-hover:text-white transition-colors">ENZO HOUSE</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 ml-auto">
            <Link href="/" className="relative font-black text-lg group">
              <span className={`transition-colors ${pathname === '/' ? 'text-turquesa' : 'text-crema group-hover:text-white'}`}>Inicio</span>
              {pathname === '/' && (
                <motion.div layoutId="underline" className="absolute -bottom-2 left-0 w-full h-1 bg-turquesa" />
              )}
            </Link>
            
            <Link href="/productos" className="relative font-black text-lg group">
              <span className={`transition-colors ${pathname === '/productos' ? 'text-turquesa' : 'text-crema group-hover:text-white'}`}>Catálogo</span>
              {pathname === '/productos' && (
                <motion.div layoutId="underline" className="absolute -bottom-2 left-0 w-full h-1 bg-turquesa" />
              )}
            </Link>

            <Link href="/carrito">
              <motion.div 
                whileHover={{ scale: 1.05, y: -2 }} 
                whileTap={{ scale: 0.95 }}
                className="bg-turquesa text-white comic-btn px-6 py-2 shadow-[4px_4px_0px_0px_#141b41] flex items-center gap-3 group-hover:bg-[#1CA8A8]"
              >
                <i className="fa-solid fa-cart-shopping text-xl"></i>
                <span className="text-lg">Mi Carrito</span>
                
                <AnimatePresence>
                  {cantidadCarrito > 0 && (
                    <motion.span 
                      key={cantidadCarrito}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="bg-coral text-white text-sm font-black px-2 py-0.5 border-2 border-azul animate-bounce-short"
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

      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-azul border-t-4 border-turquesa z-[100] flex justify-around items-center h-16 shadow-[0_-4px_10px_rgba(32,43,101,0.5)]">
        
        <Link href="/" className="flex flex-col items-center justify-center w-full h-full relative group">
          <motion.div whileTap={{ scale: 0.8 }} className={`flex flex-col items-center transition-colors ${pathname === '/' ? 'text-turquesa' : 'text-crema group-hover:text-white'}`}>
            <i className="fa-solid fa-home text-xl mb-1"></i>
            <span className="text-[10px] font-black uppercase tracking-wider">Inicio</span>
          </motion.div>
          {pathname === '/' && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-turquesa"></div>}
        </Link>
        
        <Link href="/productos" className="flex flex-col items-center justify-center w-full h-full relative group">
          <motion.div whileTap={{ scale: 0.8 }} className={`flex flex-col items-center transition-colors ${pathname === '/productos' ? 'text-turquesa' : 'text-crema group-hover:text-white'}`}>
            <i className="fa-solid fa-box-open text-xl mb-1"></i>
            <span className="text-[10px] font-black uppercase tracking-wider">Catálogo</span>
          </motion.div>
          {pathname === '/productos' && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-turquesa"></div>}
        </Link>

        <Link href="/carrito" className="flex flex-col items-center justify-center w-full h-full relative group">
          <motion.div whileTap={{ scale: 0.8 }} className={`flex flex-col items-center transition-colors ${pathname === '/carrito' ? 'text-turquesa' : 'text-crema group-hover:text-white'}`}>
            <i className="fa-solid fa-cart-shopping text-xl mb-1 relative">
               <AnimatePresence>
                {cantidadCarrito > 0 && (
                  <motion.span 
                    key={cantidadCarrito}
                    initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    className="absolute -top-2 -right-3 bg-coral text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border border-azul"
                  >
                    {cantidadCarrito}
                  </motion.span>
                )}
              </AnimatePresence>
            </i>
            <span className="text-[10px] font-black uppercase tracking-wider mt-1">Carrito</span>
          </motion.div>
          {pathname === '/carrito' && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-turquesa"></div>}
        </Link>

      </nav>
    </>
  );
}