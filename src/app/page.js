"use client";
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { toast } from "react-hot-toast";

export default function Home() {
  const [emblaRef] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000 })]);
  
  const [topProductos, setTopProductos] = useState([]);
  const [agregados, setAgregados] = useState({});

  const agregarAlCarrito = (producto) => {
    let carrito = JSON.parse(localStorage.getItem("enzoCarrito")) || [];
    const itemExistente = carrito.find((item) => item.nombre === producto.nombre);
    
    if (itemExistente) {
      itemExistente.cantidad++;
    } else {
      carrito.push({ 
        nombre: producto.nombre, 
        precio: parseInt(String(producto.precio).replace(/\./g, "")), 
        imagen: producto.imagen, 
        cantidad: 1, 
        promoActiva: true 
      });
    }
    
    localStorage.setItem("enzoCarrito", JSON.stringify(carrito));
    window.dispatchEvent(new Event("carritoActualizado"));
    toast.success("AGREGADO AL CARRITO"); 
    
    setAgregados({ ...agregados, [producto.nombre]: true });
    setTimeout(() => setAgregados((prev) => ({ ...prev, [producto.nombre]: false })), 1000);
  };

  const renderizarImagen = (imgSrc) => {
    if (!imgSrc) return "";
    return imgSrc.includes('data:image') || imgSrc.includes('http') ? imgSrc : `/images/${imgSrc}`;
  };

  return (
    <div className="flex flex-col w-full items-center text-[#0D0D0D] bg-[#FFFFFF] pb-12">

      <div className="w-full flex flex-col items-center">
        
        {/* HERO SECTION */}
        <header className="w-full max-w-7xl mx-auto mt-4 mb-16 px-4">
          <div className="overflow-hidden rounded-2xl border-2 border-[#0D0D0D]" ref={emblaRef}>
            <div className="flex">
              
              {/* Slide 1 - Principal */}
              <div className="flex-[0_0_100%] min-w-0 flex flex-col items-center justify-center py-24 px-8 text-center bg-[#FFFFFF]">
                <span className="text-[#0D0D0D] font-black tracking-widest uppercase text-sm mb-4 block">
                  <i className="fa-solid fa-bolt text-[#D4FF3F] mr-2 drop-shadow-[1px_1px_0_#0D0D0D]"></i>
                  Nueva Generación
                </span>
                <h2 className="text-5xl md:text-7xl font-black mb-6 leading-tight text-[#0D0D0D] uppercase">
                  Tus accesorios <br/><span className="text-[#E63946]">favoritos.</span>
                </h2>
                <p className="text-lg text-[#0D0D0D]/80 font-bold mb-10 max-w-md mx-auto uppercase">
                  Auriculares, smartwatches y accesorios diseñados para tu vida.
                </p>
                <Link href="/productos" className="inline-block tech-btn px-10 py-4 text-lg">
                  <i className="fa-solid fa-magnifying-glass mr-2"></i> EXPLORAR CATÁLOGO
                </Link>
              </div>

              {/* Slide 2 - Promo */}
              <div className="flex-[0_0_100%] min-w-0 flex flex-col items-center justify-center py-24 px-8 text-center bg-[#E63946] text-[#0D0D0D]">
                <span className="tech-badge mb-4 inline-block bg-[#0D0D0D] text-[#FFFFFF]">PROMOCIÓN</span>
                <h2 className="text-5xl md:text-7xl font-black mb-6 leading-tight text-[#0D0D0D]">
                  25% OFF <br/><span className="text-white text-4xl">EN LA 2DA UNIDAD.</span>
                </h2>
                <p className="text-lg font-bold mb-10 max-w-md mx-auto uppercase">
                  Aprovecha este descuento exclusivo llevando dos artículos o más de nuestro catálogo.
                </p>
                <Link href="/productos" className="inline-block tech-btn px-10 py-4 text-lg bg-[#FFFFFF] text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#FFFFFF]">
                  <i className="fa-solid fa-tags mr-2"></i> VER OFERTAS
                </Link>
              </div>

            </div>
          </div>
        </header>

        {/* CATEGORÍAS EN FORMATO LISTA BRUTALISTA */}
        <section className="max-w-5xl mx-auto px-4 mb-24 w-full">
          <div className="mb-8 flex items-center justify-between border-b-[4px] border-[#0D0D0D] pb-4">
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-[#0D0D0D]">CATEGORÍAS</h2>
            <i className="fa-solid fa-list-ul text-4xl text-[#E63946]"></i>
          </div>
          
          <div className="flex flex-col border-t-[4px] border-[#0D0D0D]">
            {/* Lista Item 1: Auriculares */}
            <Link href="/productos" className="group flex items-center justify-between py-8 border-b-2 border-[#0D0D0D] hover:bg-[#D4FF3F] hover:px-6 transition-all duration-300">
              <div className="flex items-center gap-6 md:gap-10">
                <i className="fa-solid fa-headphones-simple text-4xl md:text-6xl text-[#0D0D0D] group-hover:scale-110 transition-transform"></i>
                <h3 className="font-black text-3xl md:text-5xl tracking-wide uppercase text-[#0D0D0D]">AURICULARES</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-3xl md:text-4xl text-[#0D0D0D] opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all"></i>
            </Link>
            
            {/* Lista Item 2: SmartWatches */}
            <Link href="/productos" className="group flex items-center justify-between py-8 border-b-2 border-[#0D0D0D] hover:bg-[#E63946] hover:text-[#FFFFFF] hover:px-6 transition-all duration-300">
              <div className="flex items-center gap-6 md:gap-10">
                <i className="fa-solid fa-clock text-4xl md:text-6xl text-[#0D0D0D] group-hover:text-[#FFFFFF] group-hover:scale-110 transition-all"></i>
                <h3 className="font-black text-3xl md:text-5xl tracking-wide uppercase text-[#0D0D0D] group-hover:text-[#FFFFFF]">SMARTWATCHES</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-3xl md:text-4xl text-[#FFFFFF] opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all"></i>
            </Link>

            {/* Lista Item 3: Manos Libres */}
            <Link href="/productos" className="group flex items-center justify-between py-8 border-b-2 border-[#0D0D0D] hover:bg-[#D4FF3F] hover:px-6 transition-all duration-300">
              <div className="flex items-center gap-6 md:gap-10">
                <i className="fa-solid fa-headset text-4xl md:text-6xl text-[#0D0D0D] group-hover:scale-110 transition-transform"></i>
                <h3 className="font-black text-3xl md:text-5xl tracking-wide uppercase text-[#0D0D0D]">MANOS LIBRES</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-3xl md:text-4xl text-[#0D0D0D] opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all"></i>
            </Link>

            {/* Lista Item 4: Parlantes */}
            <Link href="/productos" className="group flex items-center justify-between py-8 border-b-2 border-[#0D0D0D] hover:bg-[#E63946] hover:text-[#FFFFFF] hover:px-6 transition-all duration-300">
              <div className="flex items-center gap-6 md:gap-10">
                <i className="fa-solid fa-volume-high text-4xl md:text-6xl text-[#0D0D0D] group-hover:text-[#FFFFFF] group-hover:scale-110 transition-all"></i>
                <h3 className="font-black text-3xl md:text-5xl tracking-wide uppercase text-[#0D0D0D] group-hover:text-[#FFFFFF]">PARLANTES</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-3xl md:text-4xl text-[#FFFFFF] opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all"></i>
            </Link>

            {/* Lista Item 5: Informática */}
            <Link href="/productos" className="group flex items-center justify-between py-8 border-b-2 border-[#0D0D0D] hover:bg-[#D4FF3F] hover:px-6 transition-all duration-300">
              <div className="flex items-center gap-6 md:gap-10">
                <i className="fa-solid fa-laptop text-4xl md:text-6xl text-[#0D0D0D] group-hover:scale-110 transition-transform"></i>
                <h3 className="font-black text-3xl md:text-5xl tracking-wide uppercase text-[#0D0D0D]">INFORMÁTICA</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-3xl md:text-4xl text-[#0D0D0D] opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all"></i>
            </Link>
          </div>
        </section>

        {/* TOP VENTAS */}
        {topProductos.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 mb-24 w-full">
            <div className="flex justify-between items-end mb-10 border-b-2 border-[#0D0D0D]/10 pb-4">
              <div className="flex items-center gap-4 flex-grow">
                <i className="fa-solid fa-fire text-3xl text-[#E63946]"></i>
                <h2 className="text-3xl font-black uppercase tracking-wide text-[#0D0D0D]">DESTACADOS</h2>
              </div>
              <Link href="/productos" className="hidden md:inline-flex items-center gap-2 text-[#E63946] text-sm font-black uppercase tracking-widest hover:text-[#0D0D0D] transition-colors">
                VER CATÁLOGO <i className="fa-solid fa-arrow-right"></i>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {topProductos.map((p) => (
                <motion.article key={p.id} className="tech-panel flex flex-col relative overflow-hidden bg-[#E63946]">
                  <div className="absolute top-4 left-4 z-10"><span className="tech-badge">TOP</span></div>
                  
                  <Link href="/productos" className="h-56 bg-white p-6 flex items-center justify-center relative border-b-2 border-[#0D0D0D]">
                    <img src={renderizarImagen(p.imagen)} alt={p.nombre} className="max-h-full object-contain transition duration-500 hover:scale-105" />
                  </Link>
                  
                  <div className="p-6 flex flex-col flex-grow">
                    <h2 className="font-black leading-snug mb-4 text-sm line-clamp-2 h-10 text-[#0D0D0D] uppercase">{p.nombre}</h2>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <p className="font-black text-2xl text-[#0D0D0D]">${p.precio}</p>
                      <button onClick={() => agregarAlCarrito(p)} className="tech-btn px-4 py-2 text-xs flex items-center gap-2">
                        {agregados[p.nombre] ? <><i className="fa-solid fa-check"></i> LISTO</> : <><i className="fa-solid fa-plus"></i> AGREGAR</>}
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
            <Link href="/productos" className="md:hidden flex justify-center items-center gap-2 mt-8 text-[#E63946] text-sm font-black uppercase tracking-widest">
              VER CATÁLOGO <i className="fa-solid fa-arrow-right"></i>
            </Link>
          </section>
        )}

      </div>
    </div>
  );
}