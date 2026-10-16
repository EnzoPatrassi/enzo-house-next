"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { db } from "@/lib/firebase";
import { collection, getDocs, query, limit } from "firebase/firestore";
import { toast } from "react-hot-toast";

export default function Home() {
  const [emblaRef] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 4000 })]);
  
  // Estados para Top Ventas
  const [topProductos, setTopProductos] = useState([]);
  const [agregados, setAgregados] = useState({});
  
  // Nuevo estado: ahora incluye días
  const [tiempo, setTiempo] = useState({ dias: 0, horas: 0, minutos: 0, segundos: 0 });

  useEffect(() => {
    // Definimos la fecha límite exacta: 18 de octubre de este año a las 00:00:00
    const añoActual = new Date().getFullYear();
    const fechaLimite = new Date(`${añoActual}-10-19T00:00:00`).getTime();

    const timer = setInterval(() => {
      const ahora = new Date().getTime();
      const diferencia = fechaLimite - ahora;

      if (diferencia > 0) {
        setTiempo({
          dias: Math.floor(diferencia / (1000 * 60 * 60 * 24)),
          horas: Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutos: Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60)),
          segundos: Math.floor((diferencia % (1000 * 60)) / 1000)
        });
      } else {
        // Cuando llegue al 18 de octubre, se clava en cero
        setTiempo({ dias: 0, horas: 0, minutos: 0, segundos: 0 });
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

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
    toast.success("¡Agregado al carrito!"); 
    
    setAgregados({ ...agregados, [producto.nombre]: true });
    setTimeout(() => setAgregados((prev) => ({ ...prev, [producto.nombre]: false })), 1000);
  };

  const renderizarImagen = (imgSrc) => {
    if (!imgSrc) return "";
    return imgSrc.includes('data:image') || imgSrc.includes('http') ? imgSrc : `/images/${imgSrc}`;
  };

  const fadeInItem = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, type: "spring" } }
  };

  return (
    <div className="flex flex-col w-full items-center relative">
      
      {/* ELEMENTOS FLOTANTES DE FONDO (Parallax simulado) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-20">
        <motion.i animate={{ y: [0, -30, 0], rotate: [0, 10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="fa-solid fa-gamepad text-6xl text-turquesa absolute top-20 left-10"></motion.i>
        <motion.i animate={{ y: [0, 40, 0], rotate: [0, -15, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="fa-solid fa-bolt text-8xl text-coral absolute top-[30%] right-10"></motion.i>
        <motion.i animate={{ y: [0, -50, 0], rotate: [0, 20, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} className="fa-solid fa-music text-7xl text-azul absolute top-[60%] left-20"></motion.i>
        <motion.i animate={{ y: [0, 30, 0], rotate: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="fa-solid fa-ghost text-6xl text-rosa absolute bottom-40 right-20"></motion.i>
      </div>

      <div className="w-full relative z-10 flex flex-col items-center">
        {/* HERO SECTION */}
        <header className="max-w-5xl mx-auto mt-8 mb-12 px-4 w-full cursor-grab active:cursor-grabbing">
          <div className="overflow-hidden comic-panel bg-white relative shadow-[8px_8px_0px_0px_#202B65]" ref={emblaRef}>
            <div className="flex">
              <div className="flex-[0_0_100%] min-w-0 flex flex-col md:flex-row items-center justify-center text-center md:text-left py-16 px-8 gap-8">
                <div className="flex-1">
                  <h2 className="comic-font text-5xl md:text-7xl mb-6 text-azul">
                    Tu nueva tecnología <br/><span className="text-turquesa">en un solo universo 🚀</span>
                  </h2>
                  <p className="text-xl font-black text-azul/80 mb-8">Equipos de alta calidad. Precios heroicos 💥</p>
                  <Link href="/productos" className="inline-block bg-turquesa text-white comic-btn text-2xl px-10 py-4 hover:bg-[#1CA8A8] transition-transform hover:scale-105 shadow-[4px_4px_0px_0px_#202B65]">
                    Ver Catálogo 🛒
                  </Link>
                </div>
                <div className="hidden md:flex flex-1 justify-center">
                  <i className="fa-solid fa-rocket text-[120px] text-coral drop-shadow-[8px_8px_0px_#202B65] animate-bounce-short"></i>
                </div>
              </div>

              <div className="flex-[0_0_100%] min-w-0 flex flex-col md:flex-row items-center justify-center text-center md:text-left py-16 px-8 bg-crema gap-8">
                <div className="hidden md:flex flex-1 justify-center">
                  <i className="fa-solid fa-fire text-[120px] text-coral drop-shadow-[8px_8px_0px_#202B65] animate-pulse"></i>
                </div>
                <div className="flex-1">
                  <h2 className="comic-font text-5xl md:text-7xl mb-6 text-coral">
                    ¡50% OFF! 🔥<br/><span className="text-azul">En la 2da Unidad</span>
                  </h2>
                  <p className="text-xl font-black text-azul/80 mb-8">Llevate más pagando menos en productos seleccionados. 🎁</p>
                  <Link href="/productos" className="inline-block bg-coral text-white comic-btn text-2xl px-10 py-4 hover:bg-red-700 transition-transform hover:scale-105 shadow-[4px_4px_0px_0px_#202B65]">
                    Aprovechar Promo ⚡
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* MARQUEE DE BENEFICIOS */}
        <div className="w-full bg-azul border-y-4 border-turquesa py-5 mb-12 overflow-hidden relative flex shadow-lg">
          <motion.div 
            className="flex whitespace-nowrap gap-12 px-6 items-center"
            animate={{ x: ["0%", "-50%"] }} transition={{ repeat: Infinity, ease: "linear", duration: 25 }}
          >
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-12 items-center text-crema text-2xl md:text-3xl font-black tracking-widest comic-font opacity-90">
                <span>⚡ RETIRO EN 48HS</span><i className="fa-solid fa-star text-turquesa text-xl"></i>
                <span>🎧 EL MEJOR AUDIO</span><i className="fa-solid fa-star text-turquesa text-xl"></i>
                <span>💥 PRECIOS HEROICOS</span><i className="fa-solid fa-star text-turquesa text-xl"></i>
                <span>🚀 STOCK LOCAL</span><i className="fa-solid fa-star text-turquesa text-xl"></i>
                <span>💳 PAGO SEGURO</span><i className="fa-solid fa-star text-turquesa text-xl"></i>
              </div>
            ))}
          </motion.div>
        </div>

        {/* NUEVO: CUENTA REGRESIVA FOMO */}
        <section className="max-w-4xl mx-auto px-4 mb-20 w-full">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} className="comic-panel bg-white p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[8px_8px_0px_0px_#202B65] border-4 border-azul">
            <div className="flex items-center gap-4 text-center md:text-left">
              <i className="fa-solid fa-bomb text-5xl md:text-6xl animate-pulse text-coral"></i>
              <div>
                <h3 className="comic-font text-3xl md:text-4xl text-azul">¡OFERTA RELÁMPAGO!</h3>
                <p className="font-black text-azul/80 text-sm md:text-base">La promo del 50% en la 2da unidad explota en:</p>
              </div>
            </div>
            
            {/* Cuadros de la cuenta regresiva invertidos para mejor contraste */}
            <div className="flex gap-2 md:gap-3 text-white comic-font text-2xl md:text-4xl justify-center">
              
              <div className="bg-coral px-2 md:px-4 py-2 border-4 border-azul shadow-[2px_2px_0px_0px_#202B65] flex flex-col items-center">
                <span>{tiempo.dias.toString().padStart(2, '0')}</span><span className="text-[10px] uppercase font-black tracking-widest -mt-1 md:-mt-2 text-white/90">Días</span>
              </div>
              <span className="text-azul self-center pb-2 md:pb-4 font-black">:</span>
              
              <div className="bg-coral px-2 md:px-4 py-2 border-4 border-azul shadow-[2px_2px_0px_0px_#202B65] flex flex-col items-center">
                <span>{tiempo.horas.toString().padStart(2, '0')}</span><span className="text-[10px] uppercase font-black tracking-widest -mt-1 md:-mt-2 text-white/90">Horas</span>
              </div>
              <span className="text-azul self-center pb-2 md:pb-4 font-black">:</span>
              
              <div className="bg-coral px-2 md:px-4 py-2 border-4 border-azul shadow-[2px_2px_0px_0px_#202B65] flex flex-col items-center">
                <span>{tiempo.minutos.toString().padStart(2, '0')}</span><span className="text-[10px] uppercase font-black tracking-widest -mt-1 md:-mt-2 text-white/90">Min</span>
              </div>
              <span className="text-azul self-center pb-2 md:pb-4 font-black">:</span>
              
              <div className="bg-coral px-2 md:px-4 py-2 border-4 border-azul shadow-[2px_2px_0px_0px_#202B65] flex flex-col items-center">
                <motion.span key={tiempo.segundos} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="block">
                  {tiempo.segundos.toString().padStart(2, '0')}
                </motion.span>
                <span className="text-[10px] uppercase font-black tracking-widest -mt-1 md:-mt-2 text-white/90">Seg</span>
              </div>
              
            </div>
          </motion.div>
        </section>

        {/* CATEGORÍAS DESTACADAS */}
        <section className="max-w-6xl mx-auto px-4 mb-20 w-full">
          <div className="text-center mb-10">
            <h2 className="comic-font text-5xl text-azul inline-block relative">
              Explora el Universo <i className="fa-solid fa-meteor text-turquesa absolute -top-4 -right-8"></i>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <Link href="/productos" className="bg-lavanda comic-panel p-6 flex flex-col items-center justify-center group hover:-translate-y-2 transition-transform shadow-[4px_4px_0px_0px_#202B65]">
              <div className="bg-white p-4 rounded-full border-4 border-azul mb-4 group-hover:scale-110 transition-transform"><i className="fa-solid fa-headphones-simple text-4xl text-azul"></i></div>
              <h3 className="comic-font text-2xl text-azul">Auriculares</h3>
            </Link>
            <Link href="/productos" className="bg-turquesa/30 comic-panel p-6 flex flex-col items-center justify-center group hover:-translate-y-2 transition-transform shadow-[4px_4px_0px_0px_#202B65]">
              <div className="bg-white p-4 rounded-full border-4 border-azul mb-4 group-hover:scale-110 transition-transform"><i className="fa-regular fa-clock text-4xl text-azul"></i></div>
              <h3 className="comic-font text-2xl text-azul">Smartwatchs</h3>
            </Link>
            <Link href="/productos" className="bg-rosa/30 comic-panel p-6 flex flex-col items-center justify-center group hover:-translate-y-2 transition-transform shadow-[4px_4px_0px_0px_#202B65]">
              <div className="bg-white p-4 rounded-full border-4 border-azul mb-4 group-hover:scale-110 transition-transform"><i className="fa-solid fa-volume-high text-4xl text-azul"></i></div>
              <h3 className="comic-font text-2xl text-azul">Parlantes</h3>
            </Link>
            <Link href="/productos" className="bg-crema comic-panel p-6 flex flex-col items-center justify-center group hover:-translate-y-2 transition-transform shadow-[4px_4px_0px_0px_#202B65]">
              <div className="bg-white p-4 rounded-full border-4 border-azul mb-4 group-hover:scale-110 transition-transform"><i className="fa-solid fa-laptop text-4xl text-azul"></i></div>
              <h3 className="comic-font text-2xl text-azul">Informática</h3>
            </Link>
          </div>
        </section>

        {/* NUEVO: TOP VENTAS (Extraídos de Firestore) */}
        {topProductos.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 mb-20 w-full">
            <div className="flex justify-between items-end mb-8 border-b-8 border-turquesa pb-2">
              <h2 className="comic-font text-4xl md:text-5xl text-azul">Lo Más Llevado 🔥</h2>
              <Link href="/productos" className="hidden md:inline-block comic-font text-xl text-coral hover:text-red-700 underline">Ver todo el catálogo</Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {topProductos.map((p) => (
                <motion.article whileHover={{ y: -8, boxShadow: "8px 12px 0px 0px #202B65" }} key={p.id} className="bg-white comic-panel flex flex-col relative group transition-all">
                  <div className="absolute top-2 -left-2 bg-coral text-white comic-btn text-xs px-3 py-1 z-20 transform -rotate-6 shadow-[2px_2px_0px_0px_#202B65]">¡TOP! ⭐</div>
                  
                  <Link href="/productos" className="h-48 bg-white p-4 border-b-4 border-azul flex items-center justify-center relative pt-8">
                    <img src={renderizarImagen(p.imagen)} alt={p.nombre} className="max-h-full object-contain group-hover:scale-105 transition duration-300" />
                  </Link>
                  
                  <div className="p-4 flex flex-col flex-grow text-center bg-crema/50">
                    <h2 className="font-black text-azul leading-tight mb-2 text-sm line-clamp-2">{p.nombre}</h2>
                    <div className="mt-auto pt-2">
                      <p className="comic-font text-3xl text-coral mb-3">${p.precio}</p>
                      <motion.button whileTap={{ scale: 0.9 }} onClick={() => agregarAlCarrito(p)} className={`w-full text-white comic-btn py-2 transition ${agregados[p.nombre] ? "bg-green-500" : "bg-turquesa hover:bg-[#1CA8A8]"}`}>
                        {agregados[p.nombre] ? <><i className="fa-solid fa-check mr-1"></i> ¡Listo!</> : <><i className="fa-solid fa-cart-plus mr-1"></i> Agregar</>}
                      </motion.button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
            <Link href="/productos" className="md:hidden block text-center mt-6 comic-font text-xl text-coral underline">Ver todo el catálogo</Link>
          </section>
        )}

        {/* NUEVO: PLAN DE ACCIÓN (Cómo comprar) */}
        <section className="w-full bg-azul py-16 px-4 mb-20 border-y-8 border-coral text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 opacity-10 pointer-events-none"><i className="fa-solid fa-map-location-dot text-[300px] -mr-10 -mt-10"></i></div>
          <div className="max-w-6xl mx-auto relative z-10">
            <h2 className="comic-font text-4xl md:text-5xl mb-12 text-center shadow-text text-crema">¿Cómo equiparte en Enzo House? 🕹️</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 relative">
              {/* Línea conectora solo visible en PC */}
              <div className="hidden md:block absolute top-12 left-1/6 w-2/3 h-2 bg-turquesa/30 border-y-2 border-dashed border-turquesa z-0"></div>
              
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative z-10 flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-crema border-4 border-turquesa flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[4px_4px_0px_0px_#1CA8A8]">
                  <span className="comic-font text-5xl text-azul">1</span>
                </div>
                <h3 className="comic-font text-2xl text-turquesa mb-2">Elegí tu equipo</h3>
                <p className="font-bold text-crema/80 text-sm px-4">Llená tu carrito con la mejor tecnología y envianos el detalle por WhatsApp.</p>
              </motion.div>
              
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="relative z-10 flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-crema border-4 border-rosa flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[4px_4px_0px_0px_#D53F8C]">
                  <span className="comic-font text-5xl text-azul">2</span>
                </div>
                <h3 className="comic-font text-2xl text-rosa mb-2">Transferí Seguro</h3>
                <p className="font-bold text-crema/80 text-sm px-4">Te confirmamos stock, pasamos el Alias y abonas tu compra sin complicaciones.</p>
              </motion.div>
              
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }} className="relative z-10 flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-crema border-4 border-verde flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[4px_4px_0px_0px_#10B981]">
                  <span className="comic-font text-5xl text-azul">3</span>
                </div>
                <h3 className="comic-font text-2xl text-verde mb-2">Retirá en 48hs</h3>
                <p className="font-bold text-crema/80 text-sm px-4">Una vez verificado el pago, preparamos tu pedido. En 48hs hábiles pasás a buscarlo.</p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* REVIEWS / SOCIAL PROOF */}
        <section className="w-full bg-crema border-y-8 border-azul py-16 px-4 mb-16 overflow-hidden">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="comic-font text-4xl md:text-5xl text-azul">Lo que dicen nuestros héroes 🦸‍♂️</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white comic-panel p-6 relative shadow-[4px_4px_0px_0px_#202B65]">
                <i className="fa-solid fa-quote-right absolute top-4 right-4 text-4xl text-turquesa/20"></i>
                <div className="flex text-coral mb-3 text-lg"><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i></div>
                <p className="font-bold text-azul/80 mb-4">"Compré mis auriculares y la calidad es tremenda. La atención un 10."</p>
                <p className="comic-font text-xl text-azul">— Marcos 🎮</p>
              </div>
              
              <div className="bg-white comic-panel p-6 relative shadow-[4px_4px_0px_0px_#202B65]">
                <i className="fa-solid fa-quote-right absolute top-4 right-4 text-4xl text-rosa/20"></i>
                <div className="flex text-coral mb-3 text-lg"><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i></div>
                <p className="font-bold text-azul/80 mb-4">"Encargué un smartwatch un martes, mandé el comprobante y el jueves ya lo estaba pasando a buscar. Muy confiables."</p>
                <p className="comic-font text-xl text-azul">— Julieta ✨</p>
              </div>

              <div className="bg-white comic-panel p-6 relative shadow-[4px_4px_0px_0px_#202B65]">
                <i className="fa-solid fa-quote-right absolute top-4 right-4 text-4xl text-verde/20"></i>
                <div className="flex text-coral mb-3 text-lg"><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i></div>
                <p className="font-bold text-azul/80 mb-4">"Aproveché la promo del 50% en la segunda unidad para regalarle algo a mi hermano. Excelentes precios."</p>
                <p className="comic-font text-xl text-azul">— Tomás 🚀</p>
              </div>
            </div>
          </div>
        </section>

        {/* BANNER CALL TO ACTION INSTAGRAM */}
        <section className="max-w-5xl mx-auto px-4 mb-10 w-full">
          <div className="comic-panel bg-turquesa p-8 md:p-12 flex flex-col md:flex-row items-center justify-between text-center md:text-left gap-8 shadow-[8px_8px_0px_0px_#202B65]">
            <div>
              <h2 className="comic-font text-4xl md:text-5xl text-white mb-2 shadow-text">¡Únete a la comunidad! 📸</h2>
              <p className="font-black text-azul text-lg">Seguinos en Instagram para enterarte de los nuevos ingresos, sorteos y promos relámpago antes que nadie.</p>
            </div>
            <a href="https://instagram.com/tienda.enzohouse" target="_blank" rel="noopener noreferrer" className="shrink-0 bg-white text-azul comic-btn text-2xl px-8 py-4 hover:bg-rosa transition-transform hover:-translate-y-2 flex items-center gap-3 shadow-[6px_6px_0px_0px_#202B65]">
              <i className="fa-brands fa-instagram text-3xl text-coral"></i> ¡Seguir!
            </a>
          </div>
        </section>
      </div>

    </div>
  );
}
