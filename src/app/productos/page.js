"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { toast } from "react-hot-toast"; 
import { motion, AnimatePresence } from "framer-motion";

export default function Catalogo() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(false);
  
  // Arranca en null para que NO cargue nada al entrar y ahorremos lecturas
  const [filtroCategoria, setFiltroCategoria] = useState(null);
  const [orden, setOrden] = useState("defecto");
  const [busqueda, setBusqueda] = useState(""); 
  const [visorImagen, setVisorImagen] = useState(null);
  const [agregados, setAgregados] = useState({});
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Solo consulta a Firebase cuando el usuario elige una categoría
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
    
    toast.success("¡Agregado al carrito!"); 
    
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
    { id: "auriculares", nombre: "Auriculares", icono: "fa-headphones" },
    { id: "smartwatchs", nombre: "Smart Watchs", icono: "fa-clock" },
    { id: "manoslibres", nombre: "Manos Libres", icono: "fa-headset" },
    { id: "parlantes", nombre: "Parlantes", icono: "fa-volume-high" },
    { id: "informatica", nombre: "Informática", icono: "fa-laptop" },
  ];

  return (
    <div className="flex flex-col w-full pb-16">
      <section className="max-w-7xl mx-auto px-4 py-8 w-full">
          <h1 className="comic-font text-4xl md:text-5xl text-center text-azul mb-6 tracking-wider">
            {filtroCategoria ? `Categoría: ${filtroCategoria.toUpperCase()}` : "Selecciona una Categoría"}
          </h1>

          {/* Botón para volver a elegir categoría si ya está viendo productos */}
          {filtroCategoria && (
            <div className="flex justify-center mb-6">
              <button 
                onClick={() => { setFiltroCategoria(null); setBusqueda(""); }} 
                className="bg-coral text-white comic-btn px-6 py-2 hover:bg-red-700 shadow-[4px_4px_0px_0px_#202B65]"
              >
                <i className="fa-solid fa-arrow-left mr-2"></i> Cambiar de Categoría
              </button>
            </div>
          )}

          {/* Si NO hay categoría seleccionada, mostramos tarjetas grandes para elegir */}
          {!filtroCategoria && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto my-8"
            >
              {categoriasDisponibles.map((cat) => (
                <motion.div
                  key={cat.id}
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFiltroCategoria(cat.id)}
                  className="bg-white comic-panel p-8 text-center cursor-pointer flex flex-col items-center justify-center gap-4 hover:bg-turquesa hover:text-white group transition-colors"
                >
                  <i className={`fa-solid ${cat.icono} text-5xl text-turquesa group-hover:text-white transition-colors`}></i>
                  <span className="comic-font text-2xl text-azul group-hover:text-white transition-colors">{cat.nombre}</span>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Barra de búsqueda y filtros solo visibles cuando ya eligió categoría */}
          {filtroCategoria && (
            <>
              <div className="w-full max-w-2xl mx-auto mb-8 relative">
                  <input
                    type="text"
                    placeholder="Buscar en esta categoría..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full border-4 border-azul p-3 md:p-4 text-lg font-black text-azul text-center outline-none focus:bg-white bg-crema shadow-[4px_4px_0px_0px_#202B65] pl-12 pr-12 transition-colors"
                  />
                  <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 transform -translate-y-1/2 text-azul text-xl"></i>
                  {busqueda && (
                    <button onClick={() => setBusqueda("")} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-coral hover:text-red-700">
                      <i className="fa-solid fa-xmark text-2xl"></i>
                    </button>
                  )}
              </div>

              <div className="flex justify-between items-center mb-6 max-w-6xl mx-auto w-full px-4 md:px-0">
                  <p className="font-black text-azul/60 text-sm hidden md:block">
                    {productosFiltrados.length} {productosFiltrados.length === 1 ? 'producto encontrado' : 'productos encontrados'}
                  </p>
                  <select value={orden} onChange={(e) => setOrden(e.target.value)} className="bg-white text-azul font-black text-sm md:text-base border-4 border-azul uppercase px-4 py-2 rounded-none shadow-[4px_4px_0px_0px_#202B65] cursor-pointer hover:bg-crema transition w-full md:w-auto outline-none ml-auto">
                      <option value="defecto">Ordenar por...</option>
                      <option value="precio-menor">Menor Precio</option>
                      <option value="precio-mayor">Mayor Precio</option>
                      <option value="az">Nombre (A - Z)</option>
                      <option value="za">Nombre (Z - A)</option>
                  </select>
              </div>
            </>
          )}
      </section>

      {/* ESTADOS DE CARGA Y GRILLA DE PRODUCTOS */}
      {cargando ? (
        <div className="text-center py-20 comic-font text-4xl text-azul animate-pulse">Cargando productos...</div>
      ) : filtroCategoria && productosFiltrados.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20">
          <i className="fa-solid fa-face-frown-open text-6xl text-azul/30 mb-4"></i>
          <h3 className="comic-font text-3xl text-azul/60">No hay productos en esta categoría</h3>
          <p className="font-bold text-azul/60 mt-2">Prueba seleccionando otra categoría arriba.</p>
        </motion.div>
      ) : filtroCategoria && (
        <motion.div 
            variants={contenedorGrid} 
            initial="hidden" 
            animate="show" 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-6xl mx-auto px-4 md:px-0"
          >
          <AnimatePresence>
            {productosFiltrados.map((p) => (
              <motion.article 
                layout
                key={p.id} 
                variants={animacionTarjeta}
                whileHover={{ y: -8, boxShadow: "8px 12px 0px 0px #202B65" }}
                className="bg-white overflow-hidden comic-panel flex flex-col relative group transition-colors"
              >
                <div className="absolute top-2 -left-2 bg-coral text-white comic-btn text-xs sm:text-sm px-3 py-1 z-20 transform -rotate-6 shadow-[2px_2px_0px_0px_#202B65]">
                  ¡50% OFF 2da Unid!
                </div>

                <div className="h-52 bg-white p-4 border-b-4 border-azul flex items-center justify-center relative cursor-pointer pt-8" onClick={() => setVisorImagen(p)}>
                  <img src={renderizarImagen(p.imagen)} alt={p.nombre} className={`max-h-full object-contain group-hover:scale-105 transition duration-300 ${p.agotado ? 'grayscale' : ''}`} />
                  <div className="absolute inset-0 bg-turquesa/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 z-10">
                    <i className="fa-solid fa-magnifying-glass-plus text-5xl text-white drop-shadow-[2px_2px_0px_#202B65]" style={{ WebkitTextStroke: "2px #202B65" }}></i>
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-grow text-center bg-crema/50">
                  <h2 className="comic-font text-2xl text-azul mb-1 leading-tight tracking-wide">{p.nombre}</h2>
                  {p.caracteristicas && (
                    <div className="flex flex-wrap justify-center gap-2 mb-3 mt-2">
                      {p.caracteristicas.map((carac, i) => <span key={i} className="bg-lavanda text-azul comic-btn text-[10px] px-2 py-1 border-2 rounded-none">{carac}</span>)}
                    </div>
                  )}
                  <div className="mt-auto pt-4">
                    <p className="comic-font text-4xl text-coral mb-4 tracking-wide">${p.precio}</p>
                    
                    {p.agotado ? (
                      <div className="w-full bg-gray-500 text-white comic-font text-xl py-2 text-center border-4 border-gray-600 cursor-not-allowed uppercase tracking-widest rounded-none">
                        Agotado
                      </div>
                    ) : (
                      <motion.button 
                        whileTap={{ scale: 0.9 }} 
                        onClick={() => agregarAlCarrito(p)} 
                        className={`w-full text-white comic-btn py-2 text-xl transition ${agregados[p.nombre] ? "bg-green-500" : "bg-turquesa hover:bg-[#1CA8A8]"}`}
                      >
                        {agregados[p.nombre] ? <><i className="fa-solid fa-check mr-1"></i> ¡Agregado!</> : <><i className="fa-solid fa-cart-plus mr-1"></i> Agregar</>}
                      </motion.button>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* VISOR DE IMAGEN ANIMADO */}
      <AnimatePresence>
        {visorImagen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] flex items-center justify-center bg-azul/90 backdrop-blur-sm px-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.8, y: 50, opacity: 0 }} 
              className="comic-panel bg-crema p-4 max-w-3xl w-full relative flex flex-col"
            >
              <button onClick={() => setVisorImagen(null)} className="absolute -top-5 -right-5 bg-coral text-white comic-btn w-12 h-12 flex items-center justify-center rounded-full text-2xl hover:bg-red-700 z-10 shadow-[4px_4px_0px_0px_#202B65]">
                <i className="fa-solid fa-xmark"></i>
              </button>
              <h3 className="comic-font text-3xl md:text-4xl text-azul mb-3 text-center">{visorImagen.nombre}</h3>
              <div className="bg-white border-4 border-azul p-4 flex-grow flex items-center justify-center min-h-[50vh] md:min-h-[70vh]">
                <img src={renderizarImagen(visorImagen.imagen)} className="max-w-full max-h-[50vh] md:max-h-[70vh] object-contain" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}