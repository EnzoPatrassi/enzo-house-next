"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Header() {
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const pathname = usePathname(); // Nos sirve para pintar de otro color la sección donde estamos

  useEffect(() => {
    const actualizarContador = () => {
      const carrito = JSON.parse(localStorage.getItem("enzoCarrito")) || [];
      const total = carrito.reduce((acc, item) => acc + item.cantidad, 0);
      setCantidadCarrito(total);
    };

    // Calculamos al cargar y escuchamos si hay cambios
    actualizarContador();
    window.addEventListener("carritoActualizado", actualizarContador);
    return () => window.removeEventListener("carritoActualizado", actualizarContador);
  }, []);

  return (
    <>
      {/* HEADER TOP (Visible en todas las pantallas, pero en móvil solo muestra el Logo) */}
      <header className="bg-azul border-b-8 border-turquesa sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between md:justify-start gap-8">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 text-crema hover:text-white transition mx-auto md:mx-0">
            <i className="fa-solid fa-house text-2xl text-crema"></i>
            <span className="comic-font text-3xl tracking-wider">ENZO HOUSE</span>
          </Link>

          {/* Navegación Escritorio (Oculta en celulares) */}
          <nav className="hidden md:flex items-center gap-6 ml-auto">
            <Link href="/" className={`font-black text-lg transition ${pathname === '/' ? 'text-turquesa' : 'text-crema hover:text-white'}`}>
              Inicio
            </Link>
            <Link href="/productos" className={`font-black text-lg transition ${pathname === '/productos' ? 'text-turquesa' : 'text-crema hover:text-white'}`}>
              Catálogo
            </Link>
            <Link href="/carrito" className="bg-turquesa text-white comic-btn px-5 py-2 hover:bg-[#1CA8A8] flex items-center gap-2">
              <i className="fa-solid fa-cart-shopping"></i> Carrito
              {cantidadCarrito > 0 && (
                <span className="bg-coral text-white text-xs font-black px-2 py-1 ml-1 border-2 border-azul animate-bounce-short">
                  {cantidadCarrito}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </header>

      {/* BARRA DE NAVEGACIÓN INFERIOR (Solo visible en celulares) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-azul border-t-4 border-turquesa z-[100] flex justify-around items-center h-16 shadow-[0_-4px_10px_rgba(0,0,0,0.3)]">
        <Link href="/" className={`flex flex-col items-center justify-center w-full h-full transition ${pathname === '/' ? 'text-turquesa' : 'text-crema'}`}>
          <i className="fa-solid fa-home text-xl mb-1"></i>
          <span className="text-[10px] font-black uppercase">Inicio</span>
        </Link>
        
        <Link href="/productos" className={`flex flex-col items-center justify-center w-full h-full transition ${pathname === '/productos' ? 'text-turquesa' : 'text-crema'}`}>
          <i className="fa-solid fa-box-open text-xl mb-1"></i>
          <span className="text-[10px] font-black uppercase">Catálogo</span>
        </Link>

        <Link href="/carrito" className={`flex flex-col items-center justify-center w-full h-full relative transition ${pathname === '/carrito' ? 'text-turquesa' : 'text-crema'}`}>
          <i className="fa-solid fa-cart-shopping text-xl mb-1"></i>
          <span className="text-[10px] font-black uppercase">Carrito</span>
          
          {/* Burbuja contadora del carrito para móvil */}
          {cantidadCarrito > 0 && (
            <span className="absolute top-1 right-6 bg-coral text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-azul animate-bounce-short">
              {cantidadCarrito}
            </span>
          )}
        </Link>
      </nav>
    </>
  );
}