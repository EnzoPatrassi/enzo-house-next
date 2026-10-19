"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { toast } from "react-hot-toast"; 
import { motion, AnimatePresence } from "framer-motion";

export default function Catalogo() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(false);
  
  const [filtroCategoria, setFiltroCategoria] = useState(null);
  const [orden, setOrden] = useState("defecto");
  const [busqueda, setBusqueda] = useState(""); 
  const [visorImagen, setVisorImagen] = useState(null);
  const [agregados, setAgregados] = useState({});

  useEffect(() => {
    if (!filtroCategoria) {
      setProductos([]);
      return;
    }

    const cargarProductosPorCategoria = async (cat) => {
      setCargando(true);
      try {
        const q = query(collection(db, "productos"), where("categoria", "==", cat));
        const querySnapshot = await getDocs(q);
        const lista = [];
        querySnapshot.forEach((documento) => {
          lista.push({ id: documento.id, ...documento.data() });
        });
        setProductos(lista);
      } catch (error) {
        console.error("Error cargando el catálogo:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarProductosPorCategoria(filtroCategoria);
  }, [filtroCategoria]);

  let productosFiltrados = productos.filter((p) => {
    const coincideBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
    return coincideBusqueda;
  });

  if (orden === "precio-menor") productosFiltrados.sort((a, b) => parseInt(String(a.precio).replace(/\./g, "")) - parseInt(String(b.precio).replace(/\./g, "")));
  else if (orden === "precio-mayor") productosFiltrados.sort((a, b) => parseInt(String(b.precio).replace(/\./g, "")) - parseInt(String(a.precio).replace(/\./g, "")));
  else if (orden === "az") productosFiltrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
  else if (orden === "za") productosFiltrados.sort((a, b) => b.nombre.localeCompare(a.nombre));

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
    
    toast.success("EQUIPO AÑADIDO"); 
    
    setAgregados({ ...agregados, [producto.nombre]: true });
    setTimeout(() => setAgregados((prev) => ({ ...prev, [producto.nombre]: false })), 1000);
  };

  const renderizarImagen = (imgSrc) => {
    if (!imgSrc) return "";
    return imgSrc.includes('data:image') || imgSrc.includes('http') ? imgSrc : `/images/${imgSrc}`;
  };

  const contenedorGrid = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const animacionTarjeta = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  const categoriasDisponibles = [
    { id: "auriculares", nombre: "AURICULARES", icono: "fa-headphones-simple" },
    { id: "smartwatchs", nombre: "SMARTWATCHES", icono: "fa-clock" },
    { id: "manoslibres", nombre: "MANOS LIBRES", icono: "fa-headset" },
    { id: "parlantes", nombre: "PARLANTES", icono: "fa-volume-high" },
    { id: "informatica", nombre: "INFORMÁTICA", icono: "fa-laptop" },
  ];

  return (
    <div className="flex flex-col w-full pb-16 bg-[#FFFFFF] text-[#0D0D0D] min-h-screen">
      <section className="max-w-7xl mx-auto px-4 py-8 w-full">
          
          <h1 className="text-3xl md:text-4xl font-black text-center mb-8 uppercase tracking-widest text-[#0D0D0D]">
            {filtroCategoria ? filtroCategoria : "SELECCIONA UNA CATEGORÍA"}
          </h1>

          {filtroCategoria && (
            <div className="flex justify-center mb-10">
              <button 
                onClick={() => { setFiltroCategoria(null); setBusqueda(""); }} 
                className="bg-[#0D0D0D] text-[#FFFFFF] border-2 border-[#0D0D0D] px-6 py-2 rounded-lg text-sm font-black uppercase tracking-widest hover:bg-[#FFFFFF] hover:text-[#0D0D0D] transition-colors"
              >
                VOLVER A CATEGORÍAS
              </button>
            </div>
          )}

          {!filtroCategoria && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 max-w-6xl mx-auto my-8"
            >
              {categoriasDisponibles.map((cat) => (
                <motion.div
                  key={cat.id}
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFiltroCategoria(cat.id)}
                  className="tech-panel p-6 md:p-8 text-center cursor-pointer flex flex-col items-center justify-center gap-4 aspect-square group"
                >
                  <i className={`fa-solid ${cat.icono} text-4xl md:text-5xl group-hover:scale-110 transition-transform`}></i>
                  <span className="font-black text-sm md:text-base tracking-widest uppercase text-[#0D0D0D]">{cat.nombre}</span>
                </motion.div>
              ))}
            </motion.div>
          )}

          {filtroCategoria && (
            <>
              <div className="w-full max-w-2xl mx-auto mb-8 relative flex gap-2">
                  <input
                    type="text"
                    placeholder="BUSCAR EQUIPO..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-4 rounded-lg text-base font-black text-[#0D0D0D] outline-none uppercase placeholder-[#0D0D0D]/40"
                  />
                  {busqueda && (
                    <button onClick={() => setBusqueda("")} className="bg-[#0D0D0D] text-[#FFFFFF] font-black uppercase tracking-widest px-6 rounded-lg border-2 border-[#0D0D0D] hover:bg-[#FFFFFF] hover:text-[#0D0D0D] transition-colors">
                      BORRAR
                    </button>
                  )}
              </div>

              <div className="flex flex-col md:flex-row justify-between items-center mb-10 max-w-6xl mx-auto w-full gap-4">
                  <p className="font-black text-[#0D0D0D] text-sm uppercase tracking-widest">
                    MOSTRANDO {productosFiltrados.length} RESULTADOS
                  </p>
                  <select value={orden} onChange={(e) => setOrden(e.target.value)} className="bg-[#FFFFFF] text-[#0D0D0D] border-2 border-[#0D0D0D] font-black text-sm uppercase tracking-widest px-4 py-3 rounded-lg outline-none cursor-pointer w-full md:w-auto text-center md:text-left">
                      <option value="defecto">ORDENAR POR...</option>
                      <option value="precio-menor">MENOR PRECIO</option>
                      <option value="precio-mayor">MAYOR PRECIO</option>
                      <option value="az">NOMBRE (A - Z)</option>
                      <option value="za">NOMBRE (Z - A)</option>
                  </select>
              </div>
            </>
          )}
      </section>

      {/* ESTADOS DE CARGA Y GRILLA DE PRODUCTOS */}
      {cargando ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
           <p className="font-black tracking-widest uppercase text-xl text-[#0D0D0D]">CARGANDO BASE DE DATOS...</p>
        </div>
      ) : filtroCategoria && productosFiltrados.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20">
          <h3 className="text-3xl font-black text-[#0D0D0D] mb-4 uppercase">SIN EXISTENCIAS</h3>
          <p className="font-bold text-[#0D0D0D]/60 text-sm uppercase">NO ENCONTRAMOS EQUIPOS CON ESOS TÉRMINOS.</p>
        </motion.div>
      ) : filtroCategoria && (
        <motion.div 
            variants={contenedorGrid} 
            initial="hidden" 
            animate="show" 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-7xl mx-auto px-4"
          >
          <AnimatePresence>
            {productosFiltrados.map((p) => (
              <motion.article 
                layout
                key={p.id} 
                variants={animacionTarjeta}
                className="tech-panel flex flex-col relative group overflow-hidden"
              >
                <div className="absolute top-4 left-4 z-20">
                  <span className="tech-badge">25% OFF 2DA UNID</span>
                </div>

                <div className="h-60 bg-[#FFFFFF] p-6 border-b-2 border-[#0D0D0D] flex items-center justify-center relative cursor-pointer" onClick={() => setVisorImagen(p)}>
                  <img src={renderizarImagen(p.imagen)} alt={p.nombre} className={`max-h-full object-contain group-hover:scale-110 transition duration-500 ${p.agotado ? 'grayscale opacity-30' : ''}`} />
                  <div className="absolute inset-0 bg-[#FFFFFF]/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 z-10 backdrop-blur-[2px]">
                    <span className="bg-[#0D0D0D] text-[#FFFFFF] font-black uppercase tracking-widest px-4 py-2 rounded-lg border-2 border-[#0D0D0D]">VER DETALLES</span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow">
                  <h2 className="font-black text-[#0D0D0D] text-sm md:text-base mb-3 leading-snug line-clamp-2 min-h-[48px] uppercase tracking-wide">{p.nombre}</h2>
                  
                  {p.caracteristicas && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {p.caracteristicas.map((carac, i) => (
                        <span key={i} className="bg-[#FFFFFF] text-[#0D0D0D] font-black text-[10px] uppercase tracking-wider px-2 py-1 rounded border-2 border-[#0D0D0D]">
                          {carac}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  <div className="mt-auto pt-4 flex items-center justify-between border-t-2 border-[#0D0D0D]">
                    <p className="font-black text-2xl text-[#0D0D0D]">${p.precio}</p>
                    
                    {p.agotado ? (
                      <div className="bg-[#0D0D0D] text-[#FFFFFF] border-2 border-[#0D0D0D] font-black text-xs uppercase tracking-widest px-3 py-2 rounded-lg">
                        AGOTADO
                      </div>
                    ) : (
                      <motion.button 
                        whileTap={{ scale: 0.9 }} 
                        onClick={() => agregarAlCarrito(p)} 
                        className="tech-btn px-4 py-2 text-xs"
                      >
                        {agregados[p.nombre] ? "LISTO" : "AGREGAR"}
                      </motion.button>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* VISOR DE IMAGEN LIGHTBOX (SIN ICONOS) */}
      <AnimatePresence>
        {visorImagen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#FFFFFF]/95 backdrop-blur-md px-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className="tech-panel p-6 max-w-4xl w-full relative flex flex-col shadow-2xl"
            >
              <button onClick={() => setVisorImagen(null)} className="absolute top-6 right-6 text-[#FFFFFF] bg-[#0D0D0D] border-2 border-[#0D0D0D] px-4 py-2 font-black uppercase tracking-widest text-xs rounded-lg hover:bg-[#FFFFFF] hover:text-[#0D0D0D] transition-colors z-20">
                CERRAR
              </button>
              
              <div className="flex flex-col md:flex-row gap-8 items-center mt-12 md:mt-0">
                <div className="bg-[#FFFFFF] border-2 border-[#0D0D0D] rounded-xl p-8 flex-1 flex items-center justify-center min-h-[40vh] md:min-h-[60vh] w-full relative overflow-hidden">
                  <img src={renderizarImagen(visorImagen.imagen)} className="max-w-full max-h-[40vh] md:max-h-[60vh] object-contain relative z-10" />
                </div>
                
                <div className="flex-1 w-full flex flex-col justify-center">
                  <span className="text-[#0D0D0D] text-xs font-black uppercase tracking-widest mb-2 block">{visorImagen.categoria}</span>
                  <h3 className="text-3xl font-black text-[#0D0D0D] mb-6 leading-tight uppercase">{visorImagen.nombre}</h3>
                  
                  <div className="mb-8 space-y-4">
                    {visorImagen.caracteristicas?.map((carac, i) => (
                      <div key={i} className="flex items-center gap-3 border-b-2 border-[#0D0D0D] pb-3">
                         <span className="text-[#0D0D0D] font-black text-sm uppercase">{carac}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between flex-wrap gap-4 mt-auto bg-[#FFFFFF] p-6 rounded-xl border-2 border-[#0D0D0D]">
                    <p className="text-4xl font-black text-[#0D0D0D]">${visorImagen.precio}</p>
                    <button 
                      onClick={() => { agregarAlCarrito(visorImagen); setVisorImagen(null); }}
                      className="tech-btn px-3 py-2 text-xs flex items-center gap-2"
                    >
                      AÑADIR AL CARRITO
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}