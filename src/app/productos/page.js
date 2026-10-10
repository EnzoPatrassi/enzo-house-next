"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { toast } from "react-hot-toast"; 

export default function Catalogo() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  
  const [filtroCategoria, setFiltroCategoria] = useState("todos");
  const [orden, setOrden] = useState("defecto");
  const [busqueda, setBusqueda] = useState(""); 
  const [visorImagen, setVisorImagen] = useState(null);
  const [agregados, setAgregados] = useState({});
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "productos"));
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
    cargarProductos();
  }, []);

  let productosFiltrados = productos.filter((p) => {
    const coincideCategoria = filtroCategoria === "todos" || p.categoria === filtroCategoria;
    const coincideBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
    return coincideCategoria && coincideBusqueda;
  });

  if (orden === "precio-menor") productosFiltrados.sort((a, b) => parseInt(String(a.precio).replace(/\./g, "")) - parseInt(String(b.precio).replace(/\./g, "")));
  else if (orden === "precio-mayor") productosFiltrados.sort((a, b) => parseInt(String(b.precio).replace(/\./g, "")) - parseInt(String(a.precio).replace(/\./g, "")));
  else if (orden === "az") productosFiltrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
  else if (orden === "za") productosFiltrados.sort((a, b) => b.nombre.localeCompare(a.nombre));

  const agregarAlCarrito = (producto) => {
    let carrito = JSON.parse(localStorage.getItem("enzoCarrito")) || [];
    const itemExistente = carrito.find((item) => item.nombre === producto.nombre);
    
    if (itemExistente) {
      // Como ya no está el Havit, sumamos la cantidad sin restricciones
      itemExistente.cantidad++;
    } else {
      carrito.push({ 
        nombre: producto.nombre, 
        precio: parseInt(String(producto.precio).replace(/\./g, "")), 
        imagen: producto.imagen, 
        cantidad: 1, 
        promoActiva: producto.categoria !== "adaptadores" 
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

  if (cargando) {
    return <div className="text-center mt-20 comic-font text-4xl text-azul animate-pulse">Cargando catálogo...</div>;
  }

  return (
    <div className="flex flex-col w-full">
      <section className="max-w-7xl mx-auto px-4 py-8 w-full">
          <div className="w-full max-w-2xl mx-auto mb-8 relative">
              <input
                type="text"
                placeholder="Buscar producto..."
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

          <div className="flex justify-center w-full mb-6 md:hidden">
              <button onClick={() => setMenuAbierto(!menuAbierto)} className="bg-white text-azul comic-btn px-4 py-2 hover:bg-turquesa hover:text-white w-full">
                  <i className="fa-solid fa-bars mr-2"></i> Categorías
              </button>
          </div>
          
          <nav className={`${menuAbierto ? 'flex' : 'hidden'} md:flex flex-row flex-wrap justify-center items-center gap-x-3 gap-y-4 w-full max-w-2xl mx-auto transition-all mb-8`}>
            {["todos", "auriculares", "smartwatchs", "manoslibres", "parlantes", "adaptadores", "informatica"].map((cat) => (
              <button key={cat} onClick={() => {setFiltroCategoria(cat); setBusqueda("");}} className={`comic-btn px-6 py-2 font-bold capitalize ${filtroCategoria === cat ? "bg-turquesa text-white" : "bg-white text-azul hover:bg-turquesa hover:text-white"}`}>
                {cat === "todos" ? "Todos" : cat === "smartwatchs" ? "Smart Watchs" : cat === "manoslibres" ? "Manos Libres" : cat === "informatica" ? "Informática" : cat}
              </button>
            ))}
          </nav>
          
          <div className="flex justify-between items-center mb-6">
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
      </section>

      {productosFiltrados.length === 0 ? (
        <div className="text-center py-20">
          <i className="fa-solid fa-face-frown-open text-6xl text-azul/30 mb-4"></i>
          <h3 className="comic-font text-3xl text-azul/60">No encontramos productos</h3>
          <p className="font-bold text-azul/60 mt-2">Intenta buscar con otra palabra o quita los filtros.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full px-4 md:px-0">
          {productosFiltrados.map((p) => (
            <article key={p.id} className="bg-white overflow-hidden comic-panel flex flex-col relative group">
              
              {/* CARTEL DE PROMO (Oculto solo para adaptadores) */}
              {p.categoria !== "adaptadores" && (
                <div className="absolute top-2 -left-2 bg-coral text-white comic-btn text-xs sm:text-sm px-3 py-1 z-20 transform -rotate-6 shadow-[2px_2px_0px_0px_#202B65]">
                  ¡50% OFF 2da Unid!
                </div>
              )}

              <div className="h-52 bg-white p-4 border-b-4 border-azul flex items-center justify-center relative cursor-pointer pt-8" onClick={() => setVisorImagen(p)}>
                <img src={renderizarImagen(p.imagen)} alt={p.nombre} className="max-h-full object-contain group-hover:scale-105 transition duration-300" />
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
                  <button onClick={() => agregarAlCarrito(p)} className={`w-full text-white comic-btn py-2 text-xl transition ${agregados[p.nombre] ? "bg-green-500" : "bg-turquesa hover:bg-[#1CA8A8]"}`}>
                    {agregados[p.nombre] ? <><i className="fa-solid fa-check mr-1"></i> ¡Agregado!</> : <><i className="fa-solid fa-cart-plus mr-1"></i> Agregar</>}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {visorImagen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-azul/90 backdrop-blur-sm px-4">
          <div className="comic-panel bg-crema p-4 max-w-3xl w-full relative flex flex-col animate-bounce-short">
            <button onClick={() => setVisorImagen(null)} className="absolute -top-5 -right-5 bg-coral text-white comic-btn w-12 h-12 flex items-center justify-center rounded-full text-2xl hover:bg-red-700 z-10 shadow-[4px_4px_0px_0px_#202B65]">
              <i className="fa-solid fa-xmark"></i>
            </button>
            <h3 className="comic-font text-3xl md:text-4xl text-azul mb-3 text-center">{visorImagen.nombre}</h3>
            <div className="bg-white border-4 border-azul p-4 flex-grow flex items-center justify-center min-h-[50vh] md:min-h-[70vh]">
              <img src={renderizarImagen(visorImagen.imagen)} className="max-w-full max-h-[50vh] md:max-h-[70vh] object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}