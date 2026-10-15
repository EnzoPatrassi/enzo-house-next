"use client";
import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase"; 
import { collection, getDocs, deleteDoc, doc, updateDoc, addDoc } from "firebase/firestore";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion"; // <-- Importamos Framer Motion

export default function AdminPanel() {
  const [usuario, setUsuario] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargandoAuth, setCargandoAuth] = useState(true);

  const [tabActivo, setTabActivo] = useState("inventario"); 
  
  const [productos, setProductos] = useState([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [nuevoProd, setNuevoProd] = useState({ nombre: "", precio: "", categoria: "auriculares" });
  const [bateria, setBateria] = useState("");
  const [potencia, setPotencia] = useState("");
  const [estuche, setEstuche] = useState("");
  const [auric, setAuric] = useState("");
  const [archivoImg, setArchivoImg] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [editDatos, setEditDatos] = useState({ nombre: "", precio: "" });
  const [prodAEliminar, setProdAEliminar] = useState(null); // Nuevo estado para confirmación de eliminación

  const [pedidos, setPedidos] = useState([]);
  const [generandoLink, setGenerandoLink] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
      setCargandoAuth(false);
      if (user) {
        cargarProductos();
        cargarPedidos();
      }
    });
    return () => unsubscribe();
  }, []);

  const login = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("¡Bienvenido, Enzo!");
    } catch (error) {
      toast.error("Credenciales incorrectas.");
    }
  };

  const logout = async () => {
    await signOut(auth);
    toast.success("Sesión cerrada.");
  };

  const cargarProductos = async () => {
    const querySnapshot = await getDocs(collection(db, "productos"));
    const lista = [];
    querySnapshot.forEach((documento) => {
      lista.push({ id: documento.id, ...documento.data() });
    });
    lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
    setProductos(lista);
  };

  const comprimirYConvertirABase64 = (archivo) => {
    return new Promise((resolve, reject) => {
      const lector = new FileReader();
      lector.readAsDataURL(archivo);
      lector.onload = (evento) => {
        const img = new Image();
        img.src = evento.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_ANCHO = 800;
          const MAX_ALTO = 800;
          let ancho = img.width;
          let alto = img.height;
          if (ancho > alto) {
            if (ancho > MAX_ANCHO) { alto *= MAX_ANCHO / ancho; ancho = MAX_ANCHO; }
          } else {
            if (alto > MAX_ALTO) { ancho *= MAX_ALTO / alto; alto = MAX_ALTO; }
          }
          canvas.width = ancho; canvas.height = alto;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, ancho, alto);
          resolve(canvas.toDataURL("image/jpeg", 0.8)); 
        };
        img.onerror = (error) => reject(error);
      };
      lector.onerror = (error) => reject(error);
    });
  };

  const guardarNuevoProducto = async (e) => {
    e.preventDefault();
    if (!archivoImg) { toast.error("Falta seleccionar una imagen"); return; }
    
    setSubiendo(true);
    toast.loading("Subiendo producto...", { id: "cargaProducto" }); 
    
    try {
      const imagenTextoBase64 = await comprimirYConvertirABase64(archivoImg);
      
      // Creamos las características dinámicas según la categoría
      const caracteristicasFinales = [
        bateria ? `Batería: ${bateria}` : null,
        potencia ? `Potencia: ${potencia}` : null,
        estuche ? `Estuche: ${estuche}` : null,
        auric ? `Auric: ${auric}` : null,
      ].filter(Boolean);

      await addDoc(collection(db, "productos"), {
        nombre: nuevoProd.nombre, 
        precio: nuevoProd.precio, 
        categoria: nuevoProd.categoria,
        imagen: imagenTextoBase64, 
        estado: "Nuevo",
        caracteristicas: caracteristicasFinales,
      });
      
      toast.success("¡Producto agregado!", { id: "cargaProducto" }); 
      setMostrarForm(false); 
      setNuevoProd({ nombre: "", precio: "", categoria: "auriculares" }); 
      setBateria(""); setPotencia(""); setEstuche(""); setAuric("");
      setArchivoImg(null);
      cargarProductos();
    } catch (error) {
      toast.error("Error al subir el producto.", { id: "cargaProducto" });
    }
    setSubiendo(false);
  };

  const confirmarEliminacion = async () => {
    if(!prodAEliminar) return;
    try {
      await deleteDoc(doc(db, "productos", prodAEliminar.id)); 
      cargarProductos();
      toast.success("Producto eliminado");
    } catch(error) {
      toast.error("Error al eliminar");
    } finally {
      setProdAEliminar(null);
    }
  };

  const iniciarEdicion = (producto) => {
    setEditandoId(producto.id); setEditDatos({ nombre: producto.nombre, precio: producto.precio });
  };

  const cancelarEdicion = () => {
    setEditandoId(null); setEditDatos({ nombre: "", precio: "" });
  };

  const toggleAgotado = async (producto) => {
    const toastId = toast.loading("Actualizando stock...");
    try {
      const productoRef = doc(db, "productos", producto.id);
      const nuevoEstado = !producto.agotado; 
      
      await updateDoc(productoRef, { agotado: nuevoEstado });
      cargarProductos(); // Recarga la lista para mostrar el cambio
      toast.success(nuevoEstado ? "Marcado como Agotado" : "Stock devuelto", { id: toastId });
    } catch (error) {
      toast.error("Error al cambiar el stock", { id: toastId });
    }
  };

  const renderizarImagen = (imgSrc) => {
    if (!imgSrc) return "";
    return imgSrc.includes('data:image') || imgSrc.includes('http') ? imgSrc : `/images/${imgSrc}`;
  };

  const cargarPedidos = async () => {
    const querySnapshot = await getDocs(collection(db, "pedidos"));
    const lista = [];
    querySnapshot.forEach((documento) => {
      lista.push({ id: documento.id, ...documento.data() });
    });
    lista.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    setPedidos(lista);
  };

  const cambiarEstadoPedido = async (id, nuevoEstado) => {
    const toastId = toast.loading("Actualizando pedido...");
    try {
      await updateDoc(doc(db, "pedidos", id), { estado: nuevoEstado });
      cargarPedidos();
      toast.success(`Pedido ${nuevoEstado.toLowerCase()}`, { id: toastId });
    } catch(e) {
      toast.error("Error al actualizar", { id: toastId });
    }
  };
  const generarLinkPago = async (pedido) => {
    setGenerandoLink(true);
    const toastId = toast.loading("Generando link de Mercado Pago...");
    
    try {
      const response = await fetch("/api/mercadopago", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idPedido: pedido.id,
          nombreCliente: pedido.clienteNombre,
          total: pedido.total
        })
      });
      
      const data = await response.json();
      
      if (data.link) {
        // Copiamos el link al portapapeles automáticamente
        await navigator.clipboard.writeText(data.link);
        toast.success("¡Link copiado al portapapeles!", { id: toastId });
      } else {
        toast.error("No se pudo generar el link.", { id: toastId });
      }
    } catch (error) {
      toast.error("Error de conexión.", { id: toastId });
    }
    setGenerandoLink(false);
  };

  const pedidosEntregados = pedidos.filter(p => p.estado === "Entregado");
  const ingresosTotales = pedidosEntregados.reduce((acc, p) => acc + p.total, 0);
  const totalProductosVendidos = pedidosEntregados.reduce((acc, p) => {
    return acc + p.productos.reduce((sum, prod) => sum + prod.cantidad, 0);
  }, 0);
  const ticketPromedio = pedidosEntregados.length > 0 ? Math.round(ingresosTotales / pedidosEntregados.length) : 0;
  const pedidosPendientes = pedidos.filter(p => p.estado === "Pendiente").length;

  if (cargandoAuth) return <div className="text-center mt-20 comic-font text-4xl text-azul animate-pulse">Verificando Credenciales...</div>;

  if (!usuario) {
    return (
      <div className="flex justify-center items-center mt-10 px-4">
        <motion.form 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
          onSubmit={login} className="bg-white comic-panel p-8 max-w-sm w-full space-y-6"
        >
          <h2 className="comic-font text-4xl text-azul text-center mb-4"><i className="fa-solid fa-lock text-coral mr-2"></i> Acceso Admin</h2>
          <div>
            <label className="block font-black text-azul mb-1">Correo Electrónico</label>
            <input type="email" required onChange={(e) => setEmail(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-crema transition-colors" />
          </div>
          <div>
            <label className="block font-black text-azul mb-1">Contraseña</label>
            <input type="password" required onChange={(e) => setPassword(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-crema transition-colors" />
          </div>
          <motion.button whileTap={{ scale: 0.95 }} type="submit" className="w-full bg-turquesa text-white comic-btn py-3 text-xl hover:bg-[#1CA8A8]">Entrar</motion.button>
          <Link href="/" className="block text-center text-sm font-bold text-azul underline mt-4 hover:text-turquesa transition-colors">Volver a la tienda</Link>
        </motion.form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pt-8 relative">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col mb-8 bg-white comic-panel p-4 gap-4 sticky top-4 z-40 shadow-lg">
        <div className="flex flex-col sm:flex-row justify-between items-center border-b-4 border-azul pb-4 gap-4">
          <h2 className="comic-font text-3xl md:text-4xl text-azul"><i className="fa-solid fa-user-shield text-coral mr-2"></i>Admin: Enzo House</h2>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={logout} className="bg-coral text-white comic-btn px-4 py-2 hover:bg-red-700">Salir</motion.button>
        </div>
        
        <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-2">
          {["inventario", "pedidos", "estadisticas"].map((tab) => (
             <button key={tab} onClick={() => setTabActivo(tab)} className={`comic-btn px-6 py-2 text-lg font-bold capitalize transition-colors relative ${tabActivo === tab ? "bg-turquesa text-white" : "bg-crema text-azul hover:bg-turquesa/20"}`}>
               {tab === "inventario" && <i className="fa-solid fa-box mr-2"></i>}
               {tab === "pedidos" && <i className="fa-solid fa-clipboard-list mr-2"></i>}
               {tab === "estadisticas" && <i className="fa-solid fa-chart-line mr-2"></i>}
               {tab === "pedidos" ? "Pedidos" : tab === "inventario" ? "Catálogo" : "Estadísticas"}
               {tab === "pedidos" && pedidosPendientes > 0 && (
                  <span className="absolute -top-2 -right-2 bg-coral text-white w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 border-azul animate-bounce-short">{pedidosPendientes}</span>
               )}
             </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {tabActivo === "inventario" && (
          <motion.div key="inventario" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="flex justify-end mb-6">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setMostrarForm(true)} className="bg-turquesa text-white comic-btn px-6 py-3 text-xl hover:bg-[#1CA8A8] shadow-[4px_4px_0px_0px_#202B65]">
                <i className="fa-solid fa-plus mr-2"></i> Nuevo Producto
              </motion.button>
            </div>

            {/* Modal de Nuevo Producto Flotante */}
            <AnimatePresence>
              {mostrarForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-azul/80 backdrop-blur-sm">
                  <motion.form 
                    initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
                    onSubmit={guardarNuevoProducto} className="bg-crema border-4 border-azul p-6 shadow-[8px_8px_0px_0px_#202B65] max-w-2xl w-full relative"
                  >
                    <button type="button" onClick={() => setMostrarForm(false)} className="absolute -top-5 -right-5 bg-coral text-white comic-btn w-10 h-10 flex items-center justify-center rounded-full text-xl hover:bg-red-700 shadow-[2px_2px_0px_0px_#202B65]">
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                    <h3 className="comic-font text-3xl text-azul mb-4 border-b-4 border-azul pb-2">Agregar Nuevo Producto</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block font-black text-azul">Nombre</label>
                        <input type="text" required value={nuevoProd.nombre} onChange={(e) => setNuevoProd({...nuevoProd, nombre: e.target.value})} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                      </div>
                      <div>
                        <label className="block font-black text-azul">Precio (con punto)</label>
                        <input type="text" required value={nuevoProd.precio} onChange={(e) => setNuevoProd({...nuevoProd, precio: e.target.value})} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                      </div>
                      <div>
                        <label className="block font-black text-azul">Categoría</label>
                        <select 
                          value={nuevoProd.categoria} 
                          onChange={(e) => {
                            setNuevoProd({...nuevoProd, categoria: e.target.value});
                            // Limpiamos los campos al cambiar de categoría
                            setBateria(""); setPotencia(""); setEstuche(""); setAuric("");
                          }} 
                          className="w-full border-3 border-azul p-2 outline-none focus:bg-white cursor-pointer"
                        >
                          <option value="auriculares">Auriculares</option>
                          <option value="manoslibres">Manos Libres</option>
                          <option value="parlantes">Parlantes</option>
                          <option value="smartwatchs">Smart Watchs</option>
                          <option value="informatica">Informática</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-black text-azul">Foto del Producto</label>
                        <input type="file" accept="image/*" required onChange={(e) => setArchivoImg(e.target.files[0])} className="w-full font-bold text-azul bg-white border-3 border-azul p-1" />
                      </div>

                      {/* CAMPOS CONDICIONALES SEGÚN LA CATEGORÍA */}

                      {/* Auriculares: Solo Batería */}
                      {nuevoProd.categoria === "auriculares" && (
                        <div className="md:col-span-2">
                          <label className="block font-black text-azul">Duración de Batería</label>
                          <input type="text" placeholder="Ej: 24hs continuas" value={bateria} onChange={(e) => setBateria(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                        </div>
                      )}

                      {/* Parlantes: Potencia y Batería */}
                      {nuevoProd.categoria === "parlantes" && (
                        <>
                          <div>
                            <label className="block font-black text-azul">Potencia</label>
                            <input type="text" placeholder="Ej: 10W" value={potencia} onChange={(e) => setPotencia(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                          </div>
                          <div>
                            <label className="block font-black text-azul">Batería</label>
                            <input type="text" placeholder="Ej: 6hs" value={bateria} onChange={(e) => setBateria(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                          </div>
                        </>
                      )}

                      {/* Manos Libres: Estuche y Auric */}
                      {nuevoProd.categoria === "manoslibres" && (
                        <>
                          <div>
                            <label className="block font-black text-azul">Estuche</label>
                            <input type="text" placeholder="Ej: Estuche de carga rígido" value={estuche} onChange={(e) => setEstuche(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                          </div>
                          <div>
                            <label className="block font-black text-azul">Auric (Auricular)</label>
                            <input type="text" placeholder="Ej: In-ear ergonómico" value={auric} onChange={(e) => setAuric(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                          </div>
                        </>
                      )}

                      {/* Smartwatchs: Solo Batería */}
                      {nuevoProd.categoria === "smartwatchs" && (
                        <div className="md:col-span-2">
                          <label className="block font-black text-azul">Duración de Batería</label>
                          <input type="text" placeholder="Ej: 7 días en uso normal" value={bateria} onChange={(e) => setBateria(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-white" />
                        </div>
                      )}
                    </div>
                    <motion.button whileTap={{ scale: 0.95 }} type="submit" disabled={subiendo} className={`w-full text-white comic-btn py-3 text-xl flex justify-center items-center gap-2 ${subiendo ? 'bg-gray-500' : 'bg-verde hover:bg-green-700'}`}>
                      {subiendo ? <><i className="fa-solid fa-spinner fa-spin"></i> Guardando...</> : <><i className="fa-solid fa-floppy-disk"></i> Guardar Producto</>}
                    </motion.button>
                  </motion.form>
                </div>
              )}
            </AnimatePresence>

            {/* Grid Animado de Productos */}
            <motion.div initial="hidden" animate="show" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 }}}} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
              <AnimatePresence>
                {productos.map((p) => {
                  const esEditando = editandoId === p.id;
                  const confirmarBorrar = prodAEliminar?.id === p.id;
                  
                  return (
                    <motion.div layout variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 }}} exit={{ opacity: 0, scale: 0.8 }} key={p.id} className="bg-white comic-panel p-4 flex flex-col justify-between group hover:shadow-[6px_6px_0px_0px_#202B65] transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-lavanda text-azul font-black text-[10px] px-2 py-1 border-2 border-azul uppercase">{p.categoria}</span>
                      </div>
                      <div className="h-24 flex items-center justify-center mb-3">
                        <img src={renderizarImagen(p.imagen)} alt={p.nombre} className="max-h-full object-contain group-hover:scale-105 transition-transform" />
                      </div>
                      
                      {esEditando ? (
                        <div className="flex flex-col gap-2 flex-grow">
                          <input type="text" value={editDatos.nombre} onChange={(e) => setEditDatos({ ...editDatos, nombre: e.target.value })} className="w-full border-2 border-azul p-1 text-sm font-black text-azul outline-none focus:bg-crema" placeholder="Nombre" />
                          <input type="text" value={editDatos.precio} onChange={(e) => setEditDatos({ ...editDatos, precio: e.target.value })} className="w-full border-2 border-azul p-1 text-sm comic-font text-coral outline-none focus:bg-crema" placeholder="Precio" />
                        </div>
                      ) : (
                        <div className="flex flex-col flex-grow">
                          <h3 className="font-black text-azul leading-tight text-sm mb-1">{p.nombre}</h3>
                          <p className="comic-font text-2xl text-coral">${p.precio}</p>
                        </div>
                      )}
                      
                      <div className="flex gap-2 mt-3 pt-3 border-t-2 border-azul border-dashed overflow-hidden">
                        {esEditando ? (
                          <>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={() => guardarCambios(p.id)} className="flex-1 bg-verde text-white comic-btn py-2 hover:bg-green-700 text-xs text-center"><i className="fa-solid fa-check"></i></motion.button>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={cancelarEdicion} className="flex-1 bg-crema text-azul border-2 border-azul font-black py-2 hover:bg-white text-xs transition"><i className="fa-solid fa-xmark"></i></motion.button>
                          </>
                        ) : confirmarBorrar ? (
                          <>
                            <motion.button initial={{ x: -20 }} animate={{ x: 0 }} onClick={confirmarEliminacion} className="flex-1 bg-red-800 text-white comic-btn py-1 text-xs hover:bg-red-900 shadow-inner">¿Seguro?</motion.button>
                            <motion.button initial={{ x: 20 }} animate={{ x: 0 }} onClick={() => setProdAEliminar(null)} className="flex-1 bg-crema text-azul border-2 border-azul py-1 text-xs font-black">Cancelar</motion.button>
                          </>
                        ) : (
                          <>
                            <motion.button 
                              whileTap={{ scale: 0.9 }}
                              onClick={() => toggleAgotado(p)} 
                              className={`flex-1 text-white comic-btn py-1 text-xs shadow-inner ${p.agotado ? 'bg-verde hover:bg-green-700' : 'bg-gray-800 hover:bg-black'}`}
                            >
                              <i className={`fa-solid ${p.agotado ? 'fa-check' : 'fa-ban'} mr-1`}></i> 
                              {p.agotado ? 'Hay Stock' : 'Agotado'}
                            </motion.button>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={() => iniciarEdicion(p)} className="flex-1 bg-turquesa text-white comic-btn py-1 hover:bg-[#1CA8A8] text-xs"><i className="fa-solid fa-pen mr-1"></i> Editar</motion.button>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setProdAEliminar(p)} className="bg-coral text-white comic-btn px-3 hover:bg-red-700"><i className="fa-solid fa-trash"></i></motion.button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}

        {tabActivo === "pedidos" && (
          <motion.div key="pedidos" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
            {pedidos.length === 0 ? (
               <div className="text-center py-10 comic-font text-2xl text-azul/60">No hay pedidos registrados aún.</div>
            ) : (
              <AnimatePresence>
                {pedidos.map((pedido) => (
                  <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={pedido.id} className="bg-white comic-panel p-6 border-l-8 border-l-azul hover:border-l-turquesa transition-colors">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 border-b-4 border-azul pb-4 gap-4">
                      <div>
                        <h3 className="comic-font text-3xl text-azul leading-none">{pedido.clienteNombre}</h3>
                        <p className="font-black text-azul/70 mt-1"><i className="fa-regular fa-calendar mr-1"></i> {new Date(pedido.fecha).toLocaleDateString("es-AR", { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      
                      <div className="flex gap-2">
                        {pedido.estado === "Pendiente de Stock" && (
                          <>
                            {/* Botón para generar link de MP */}
                            <motion.button 
                              whileTap={{ scale: 0.95 }} 
                              onClick={() => generarLinkPago(pedido)} 
                              disabled={generandoLink}
                              className="bg-azul text-white comic-btn px-4 py-2 text-sm hover:bg-turquesa shadow-[2px_2px_0px_0px_#202B65] mr-2"
                            >
                              <i className="fa-solid fa-link mr-1"></i> Link de Pago
                            </motion.button>
                            <a 
                              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`¡Hola ${pedido.clienteNombre}! Ya separé tu pedido en Enzo House 🏠.\nAcá te dejo el link seguro de Mercado Pago para abonar: `)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-[#25D366] text-white comic-btn px-4 py-2 text-sm hover:bg-[#1DA851] shadow-[2px_2px_0px_0px_#202B65] mr-2 inline-flex items-center"
                            >
                              <i className="fa-brands fa-whatsapp text-lg mr-1"></i> Enviar WhatsApp
                            </a>
                            
                            <motion.button whileTap={{ scale: 0.95 }} onClick={() => cambiarEstadoPedido(pedido.id, "Entregado")} className="bg-verde text-white comic-btn px-4 py-2 text-sm hover:bg-green-700 shadow-[2px_2px_0px_0px_#202B65] mr-2"><i className="fa-solid fa-check mr-1"></i> Entregar</motion.button>
                            <motion.button whileTap={{ scale: 0.95 }} onClick={() => cambiarEstadoPedido(pedido.id, "Cancelado")} className="bg-coral text-white comic-btn px-4 py-2 text-sm hover:bg-red-700 shadow-[2px_2px_0px_0px_#202B65]"><i className="fa-solid fa-xmark mr-1"></i> Cancelar</motion.button>
                          </>
                      )}
                        {pedido.estado === "Entregado" && <span className="bg-verde text-white font-black px-4 py-2 border-3 border-verde flex items-center"><i className="fa-solid fa-check-double mr-2"></i> Entregado</span>}
                        {pedido.estado === "Cancelado" && <span className="bg-coral text-white font-black px-4 py-2 border-3 border-coral flex items-center opacity-70"><i className="fa-solid fa-ban mr-2"></i> Cancelado</span>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-black text-azul mb-2 underline">Detalle de Compra</h4>
                        <ul className="space-y-2 mb-4">
                          {pedido.productos.map((prod, index) => (
                            <li key={index} className="text-sm font-bold text-azul flex items-center">
                              <span className="bg-turquesa text-white px-2 py-0.5 border-2 border-azul mr-2">{prod.cantidad}x</span> 
                              {prod.nombre} <span className="text-coral ml-auto font-black">(${prod.subtotalAplicado.toLocaleString("es-AR")})</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-crema p-4 border-2 border-azul flex flex-col justify-center">
                        <p className="font-bold text-azul mb-1 flex justify-between"><span>DNI:</span> <span className="font-black">{pedido.clienteDni}</span></p>
                        <p className="font-bold text-azul mb-3 flex justify-between"><span>Pago:</span> <span className="font-black">{pedido.metodoPago}</span></p>
                        <p className="comic-font text-3xl text-coral flex justify-between items-center border-t-2 border-azul border-dashed pt-2 mt-auto"><span>Total:</span> <span>${pedido.total.toLocaleString("es-AR")}</span></p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        )}

        {tabActivo === "estadisticas" && (
          <motion.div key="estadisticas" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-8">
            <div className="bg-white comic-panel p-6 mb-6 border-l-8 border-l-turquesa">
              <h3 className="comic-font text-3xl text-azul mb-2">¡Hola, Enzo!</h3>
              <p className="font-bold text-azul">Aquí tienes el resumen de tu negocio. Recuerda que las ganancias y productos vendidos <b>solo contabilizan los pedidos marcados como "Entregados"</b>.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div whileHover={{ y: -5 }} className="bg-verde text-white comic-panel p-6 flex flex-col items-center justify-center text-center shadow-[6px_6px_0px_0px_#202B65]">
                <i className="fa-solid fa-sack-dollar text-5xl mb-4"></i>
                <h4 className="font-black uppercase tracking-widest text-sm mb-1">Ingresos Totales</h4>
                <p className="comic-font text-5xl">${ingresosTotales.toLocaleString("es-AR")}</p>
              </motion.div>
              
              <motion.div whileHover={{ y: -5 }} className="bg-turquesa text-white comic-panel p-6 flex flex-col items-center justify-center text-center shadow-[6px_6px_0px_0px_#202B65]">
                <i className="fa-solid fa-box-open text-5xl mb-4"></i>
                <h4 className="font-black uppercase tracking-widest text-sm mb-1">Equipos Vendidos</h4>
                <p className="comic-font text-5xl">{totalProductosVendidos}</p>
              </motion.div>

              <motion.div whileHover={{ y: -5 }} className="bg-rosa text-azul comic-panel p-6 flex flex-col items-center justify-center text-center shadow-[6px_6px_0px_0px_#202B65]">
                <i className="fa-solid fa-receipt text-5xl mb-4"></i>
                <h4 className="font-black uppercase tracking-widest text-sm mb-1">Ticket Promedio</h4>
                <p className="comic-font text-5xl">${ticketPromedio.toLocaleString("es-AR")}</p>
              </motion.div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white comic-panel p-6">
                <h4 className="comic-font text-2xl text-azul mb-4 border-b-4 border-azul pb-2">Resumen Operativo</h4>
                <ul className="space-y-4 font-bold text-azul">
                  <li className="flex justify-between items-center bg-crema p-3 border-2 border-azul hover:bg-turquesa/10 transition-colors">
                    <span>Total Pedidos Recibidos:</span><span className="comic-font text-2xl">{pedidos.length}</span>
                  </li>
                  <li className="flex justify-between items-center bg-crema p-3 border-2 border-azul hover:bg-turquesa/10 transition-colors">
                    <span>Pedidos Entregados:</span><span className="comic-font text-2xl text-verde">{pedidosEntregados.length}</span>
                  </li>
                  <li className="flex justify-between items-center bg-crema p-3 border-2 border-azul hover:bg-turquesa/10 transition-colors">
                    <span>Pendientes por Entregar:</span><span className="comic-font text-2xl text-turquesa">{pedidosPendientes}</span>
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}