"use client";
import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase"; 
import { collection, getDocs, deleteDoc, doc, updateDoc, addDoc } from "firebase/firestore";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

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
  const [prodAEliminar, setProdAEliminar] = useState(null);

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
      toast.success("ACCESO CONCEDIDO");
    } catch (error) {
      toast.error("CREDENCIALES INCORRECTAS");
    }
  };

  const logout = async () => {
    await signOut(auth);
    toast.success("SESIÓN CERRADA");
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
    if (!archivoImg) { toast.error("FALTA SELECCIONAR UNA IMAGEN"); return; }
    
    setSubiendo(true);
    toast.loading("SUBIENDO PRODUCTO...", { id: "cargaProducto" }); 
    
    try {
      const imagenTextoBase64 = await comprimirYConvertirABase64(archivoImg);
      
      const caracteristicasFinales = [
        bateria ? `BATERÍA: ${bateria}` : null,
        potencia ? `POTENCIA: ${potencia}` : null,
        estuche ? `ESTUCHE: ${estuche}` : null,
        auric ? `AURIC: ${auric}` : null,
      ].filter(Boolean);

      await addDoc(collection(db, "productos"), {
        nombre: nuevoProd.nombre.toUpperCase(), 
        precio: nuevoProd.precio, 
        categoria: nuevoProd.categoria.toUpperCase(),
        imagen: imagenTextoBase64, 
        estado: "NUEVO",
        caracteristicas: caracteristicasFinales,
      });
      
      toast.success("PRODUCTO AGREGADO", { id: "cargaProducto" }); 
      setMostrarForm(false); 
      setNuevoProd({ nombre: "", precio: "", categoria: "auriculares" }); 
      setBateria(""); setPotencia(""); setEstuche(""); setAuric("");
      setArchivoImg(null);
      cargarProductos();
    } catch (error) {
      toast.error("ERROR AL SUBIR EL PRODUCTO", { id: "cargaProducto" });
    }
    setSubiendo(false);
  };

  const confirmarEliminacion = async () => {
    if(!prodAEliminar) return;
    try {
      await deleteDoc(doc(db, "productos", prodAEliminar.id)); 
      cargarProductos();
      toast.success("PRODUCTO ELIMINADO");
    } catch(error) {
      toast.error("ERROR AL ELIMINAR");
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

  const guardarCambios = async (id) => {
    const toastId = toast.loading("GUARDANDO...");
    try {
      await updateDoc(doc(db, "productos", id), {
        nombre: editDatos.nombre.toUpperCase(),
        precio: editDatos.precio
      });
      cargarProductos();
      cancelarEdicion();
      toast.success("CAMBIOS GUARDADOS", { id: toastId });
    } catch (error) {
      toast.error("ERROR AL GUARDAR", { id: toastId });
    }
  };

  const toggleAgotado = async (producto) => {
    const toastId = toast.loading("ACTUALIZANDO STOCK...");
    try {
      const productoRef = doc(db, "productos", producto.id);
      const nuevoEstado = !producto.agotado; 
      
      await updateDoc(productoRef, { agotado: nuevoEstado });
      cargarProductos(); 
      toast.success(nuevoEstado ? "MARCADO COMO AGOTADO" : "STOCK DEVUELTO", { id: toastId });
    } catch (error) {
      toast.error("ERROR AL CAMBIAR STOCK", { id: toastId });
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
    const toastId = toast.loading("ACTUALIZANDO PEDIDO...");
    try {
      await updateDoc(doc(db, "pedidos", id), { estado: nuevoEstado });
      cargarPedidos();
      toast.success(`PEDIDO ${nuevoEstado.toUpperCase()}`, { id: toastId });
    } catch(e) {
      toast.error("ERROR AL ACTUALIZAR", { id: toastId });
    }
  };
  
  const generarLinkPago = async (pedido) => {
    setGenerandoLink(true);
    const toastId = toast.loading("GENERANDO LINK DE MERCADO PAGO...");
    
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
        await navigator.clipboard.writeText(data.link);
        toast.success("LINK COPIADO AL PORTAPAPELES", { id: toastId });
      } else {
        toast.error("NO SE PUDO GENERAR EL LINK", { id: toastId });
      }
    } catch (error) {
      toast.error("ERROR DE CONEXIÓN", { id: toastId });
    }
    setGenerandoLink(false);
  };

  const pedidosEntregados = pedidos.filter(p => p.estado === "Entregado");
  const ingresosTotales = pedidosEntregados.reduce((acc, p) => acc + p.total, 0);
  const totalProductosVendidos = pedidosEntregados.reduce((acc, p) => {
    return acc + p.productos.reduce((sum, prod) => sum + prod.cantidad, 0);
  }, 0);
  const ticketPromedio = pedidosEntregados.length > 0 ? Math.round(ingresosTotales / pedidosEntregados.length) : 0;
  const pedidosPendientes = pedidos.filter(p => p.estado === "Pendiente de Stock").length;

  if (cargandoAuth) return <div className="text-center mt-20 text-2xl font-black text-[#0D0D0D] uppercase">VERIFICANDO CREDENCIALES...</div>;

  if (!usuario) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#FFFFFF] px-4">
        <motion.form 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
          onSubmit={login} className="tech-panel p-8 max-w-sm w-full space-y-6"
        >
          <h2 className="text-3xl font-black text-[#0D0D0D] text-center mb-4 uppercase">ADMINISTRADOR</h2>
          <div>
            <label className="block font-black text-[#0D0D0D] mb-1 text-sm uppercase tracking-widest">CORREO ELECTRÓNICO</label>
            <input type="email" required onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg text-[#0D0D0D] outline-none font-black" />
          </div>
          <div>
            <label className="block font-black text-[#0D0D0D] mb-1 text-sm uppercase tracking-widest">CONTRASEÑA</label>
            <input type="password" required onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg text-[#0D0D0D] outline-none font-black" />
          </div>
          <motion.button whileTap={{ scale: 0.95 }} type="submit" className="w-full tech-btn py-3 text-lg mt-4">ACCEDER</motion.button>
          <Link href="/" className="block text-center text-sm font-black text-[#0D0D0D] hover:underline uppercase mt-4">VOLVER A LA TIENDA</Link>
        </motion.form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 pt-8 relative text-[#0D0D0D] bg-[#FFFFFF] min-h-screen pb-20">
      
      {/* Header Admin */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col mb-8 bg-[#FFFFFF] border-[3px] border-[#0D0D0D] rounded-xl p-6 gap-6 sticky top-24 z-40">
        <div className="flex flex-col sm:flex-row justify-between items-center border-b-2 border-[#0D0D0D] pb-4 gap-4">
          <h2 className="text-3xl font-black text-[#0D0D0D] uppercase">PANEL DE CONTROL</h2>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={logout} className="bg-[#0D0D0D] text-[#FFFFFF] px-6 py-2 font-black uppercase tracking-widest text-sm rounded-lg hover:bg-[#E63946] border-2 border-[#0D0D0D] transition-colors">SALIR</motion.button>
        </div>
        
        <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
          {["inventario", "pedidos", "estadisticas"].map((tab) => (
             <button key={tab} onClick={() => setTabActivo(tab)} className={`px-6 py-3 text-sm font-black uppercase tracking-widest rounded-lg border-2 border-[#0D0D0D] transition-all relative ${tabActivo === tab ? "bg-[#D4FF3F] text-[#0D0D0D]" : "bg-[#FFFFFF] text-[#0D0D0D] hover:bg-[#D4FF3F]/50"}`}>
               {tab === "pedidos" ? "PEDIDOS" : tab === "inventario" ? "CATÁLOGO" : "MÉTRICAS"}
               {tab === "pedidos" && pedidosPendientes > 0 && (
                  <span className="absolute -top-3 -right-3 bg-[#E63946] text-[#0D0D0D] w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 border-[#0D0D0D]">{pedidosPendientes}</span>
               )}
             </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        
        {/* INVENTARIO */}
        {tabActivo === "inventario" && (
          <motion.div key="inventario" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="flex justify-end mb-8">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }} onClick={() => setMostrarForm(true)} className="tech-btn px-8 py-3 text-sm">
                NUEVO EQUIPO
              </motion.button>
            </div>

            {/* Modal de Nuevo Producto */}
            <AnimatePresence>
              {mostrarForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#FFFFFF]/90 backdrop-blur-sm">
                  <motion.form 
                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                    onSubmit={guardarNuevoProducto} className="tech-panel p-8 max-w-2xl w-full relative"
                  >
                    <button type="button" onClick={() => setMostrarForm(false)} className="absolute top-4 right-4 text-[#0D0D0D] bg-[#FFFFFF] border-2 border-[#0D0D0D] font-black px-4 py-2 text-xs uppercase hover:bg-[#0D0D0D] hover:text-[#FFFFFF] transition-colors rounded-lg">
                      CERRAR
                    </button>
                    <h3 className="text-2xl font-black text-[#0D0D0D] mb-6 border-b-2 border-[#0D0D0D] pb-4 uppercase">ALTA DE PRODUCTO</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                      <div>
                        <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">NOMBRE</label>
                        <input type="text" required value={nuevoProd.nombre} onChange={(e) => setNuevoProd({...nuevoProd, nombre: e.target.value})} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black uppercase" />
                      </div>
                      <div>
                        <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">PRECIO (CON PUNTO)</label>
                        <input type="text" required value={nuevoProd.precio} onChange={(e) => setNuevoProd({...nuevoProd, precio: e.target.value})} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black" />
                      </div>
                      <div>
                        <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">CATEGORÍA</label>
                        <select 
                          value={nuevoProd.categoria} 
                          onChange={(e) => {
                            setNuevoProd({...nuevoProd, categoria: e.target.value});
                            setBateria(""); setPotencia(""); setEstuche(""); setAuric("");
                          }} 
                          className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black cursor-pointer uppercase"
                        >
                          <option value="auriculares">AURICULARES</option>
                          <option value="manoslibres">MANOS LIBRES</option>
                          <option value="parlantes">PARLANTES</option>
                          <option value="smartwatchs">SMARTWATCHES</option>
                          <option value="informatica">INFORMÁTICA</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">FOTO</label>
                        <input type="file" accept="image/*" required onChange={(e) => setArchivoImg(e.target.files[0])} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-2 rounded-lg text-sm text-[#0D0D0D] font-black" />
                      </div>

                      {/* CAMPOS CONDICIONALES */}
                      {nuevoProd.categoria === "auriculares" && (
                        <div className="md:col-span-2">
                          <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">DURACIÓN DE BATERÍA</label>
                          <input type="text" placeholder="EJ: 24HS CONTINUAS" value={bateria} onChange={(e) => setBateria(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black uppercase" />
                        </div>
                      )}
                      {nuevoProd.categoria === "parlantes" && (
                        <>
                          <div>
                            <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">POTENCIA</label>
                            <input type="text" placeholder="EJ: 10W" value={potencia} onChange={(e) => setPotencia(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black uppercase" />
                          </div>
                          <div>
                            <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">BATERÍA</label>
                            <input type="text" placeholder="EJ: 6HS" value={bateria} onChange={(e) => setBateria(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black uppercase" />
                          </div>
                        </>
                      )}
                      {nuevoProd.categoria === "manoslibres" && (
                        <>
                          <div>
                            <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">ESTUCHE</label>
                            <input type="text" placeholder="EJ: CARGA RÍGIDO" value={estuche} onChange={(e) => setEstuche(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black uppercase" />
                          </div>
                          <div>
                            <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">AURICULAR</label>
                            <input type="text" placeholder="EJ: IN-EAR" value={auric} onChange={(e) => setAuric(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black uppercase" />
                          </div>
                        </>
                      )}
                      {nuevoProd.categoria === "smartwatchs" && (
                        <div className="md:col-span-2">
                          <label className="block font-black text-[#0D0D0D] mb-1 text-xs uppercase tracking-widest">BATERÍA</label>
                          <input type="text" placeholder="EJ: 7 DÍAS" value={bateria} onChange={(e) => setBateria(e.target.value)} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-3 rounded-lg outline-none text-[#0D0D0D] font-black uppercase" />
                        </div>
                      )}
                    </div>
                    
                    <motion.button whileTap={{ scale: 0.95 }} type="submit" disabled={subiendo} className={`w-full tech-btn py-4 flex justify-center items-center gap-2 ${subiendo ? 'opacity-50' : ''}`}>
                      {subiendo ? 'GUARDANDO...' : 'CONFIRMAR PRODUCTO'}
                    </motion.button>
                  </motion.form>
                </div>
              )}
            </AnimatePresence>

            {/* Grid Productos */}
            <motion.div initial="hidden" animate="show" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 }}}} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
              <AnimatePresence>
                {productos.map((p) => {
                  const esEditando = editandoId === p.id;
                  const confirmarBorrar = prodAEliminar?.id === p.id;
                  
                  return (
                    <motion.div layout variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 }}} exit={{ opacity: 0, scale: 0.8 }} key={p.id} className="tech-panel p-5 flex flex-col justify-between group">
                      <div className="flex justify-between items-start mb-4">
                        <span className="bg-[#0D0D0D] text-[#FFFFFF] font-black text-[10px] px-2 py-1 rounded uppercase tracking-widest">{p.categoria}</span>
                      </div>
                      <div className="h-28 flex items-center justify-center mb-6 bg-[#FFFFFF] rounded-lg p-2 border-2 border-[#0D0D0D]">
                        <img src={renderizarImagen(p.imagen)} alt={p.nombre} className="max-h-full object-contain" />
                      </div>
                      
                      {esEditando ? (
                        <div className="flex flex-col gap-3 flex-grow">
                          <input type="text" value={editDatos.nombre} onChange={(e) => setEditDatos({ ...editDatos, nombre: e.target.value })} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-2 text-sm text-[#0D0D0D] font-black rounded outline-none" placeholder="NOMBRE" />
                          <input type="text" value={editDatos.precio} onChange={(e) => setEditDatos({ ...editDatos, precio: e.target.value })} className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] p-2 text-sm font-black text-[#0D0D0D] rounded outline-none" placeholder="PRECIO" />
                        </div>
                      ) : (
                        <div className="flex flex-col flex-grow">
                          <h3 className="font-black text-[#0D0D0D] leading-snug text-sm mb-2 uppercase">{p.nombre}</h3>
                          <p className="font-black text-2xl text-[#0D0D0D]">${p.precio}</p>
                        </div>
                      )}
                      
                      <div className="flex gap-2 mt-4 pt-4 border-t-2 border-[#0D0D0D]">
                        {esEditando ? (
                          <>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={() => guardarCambios(p.id)} className="flex-1 bg-[#0D0D0D] text-[#D4FF3F] font-black rounded-lg py-2 text-xs border-2 border-[#0D0D0D]">OK</motion.button>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={cancelarEdicion} className="flex-1 bg-[#FFFFFF] text-[#0D0D0D] border-2 border-[#0D0D0D] font-black rounded-lg py-2 text-xs">X</motion.button>
                          </>
                        ) : confirmarBorrar ? (
                          <>
                            <motion.button initial={{ x: -10 }} animate={{ x: 0 }} onClick={confirmarEliminacion} className="flex-1 bg-[#0D0D0D] text-[#FFFFFF] font-black rounded-lg py-2 text-xs border-2 border-[#0D0D0D]">BORRAR</motion.button>
                            <motion.button initial={{ x: 10 }} animate={{ x: 0 }} onClick={() => setProdAEliminar(null)} className="flex-1 bg-[#FFFFFF] text-[#0D0D0D] border-2 border-[#0D0D0D] font-black rounded-lg py-2 text-xs">CANC</motion.button>
                          </>
                        ) : (
                          <>
                            <motion.button 
                              whileTap={{ scale: 0.9 }}
                              onClick={() => toggleAgotado(p)} 
                              className={`flex-1 font-black rounded-lg py-2 text-[10px] uppercase tracking-widest border-2 border-[#0D0D0D] ${p.agotado ? 'bg-[#FFFFFF] text-[#0D0D0D]' : 'bg-[#0D0D0D] text-[#FFFFFF]'}`}
                            >
                              {p.agotado ? 'EN STOCK' : 'AGOTADO'}
                            </motion.button>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={() => iniciarEdicion(p)} className="flex-1 bg-[#FFFFFF] text-[#0D0D0D] border-2 border-[#0D0D0D] font-black rounded-lg py-2 text-xs">EDIT</motion.button>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setProdAEliminar(p)} className="bg-[#FFFFFF] text-[#0D0D0D] border-2 border-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-[#FFFFFF] font-black rounded-lg px-3 py-2 transition-colors">DEL</motion.button>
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

        {/* PEDIDOS */}
        {tabActivo === "pedidos" && (
          <motion.div key="pedidos" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
            {pedidos.length === 0 ? (
               <div className="text-center py-20 text-[#0D0D0D] font-black uppercase tracking-widest">NO HAY PEDIDOS REGISTRADOS.</div>
            ) : (
              <AnimatePresence>
                {pedidos.map((pedido) => (
                  <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={pedido.id} className="tech-panel p-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b-2 border-[#0D0D0D] pb-6 gap-4">
                      <div>
                        <h3 className="text-2xl font-black text-[#0D0D0D] uppercase">{pedido.clienteNombre}</h3>
                        <p className="font-bold text-[#0D0D0D] mt-1 text-sm uppercase">{new Date(pedido.fecha).toLocaleDateString("es-AR", { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {pedido.estado === "Pendiente de Stock" && (
                          <>
                            <motion.button 
                              whileTap={{ scale: 0.95 }} 
                              onClick={() => generarLinkPago(pedido)} 
                              disabled={generandoLink}
                              className="bg-[#FFFFFF] text-[#0D0D0D] font-black text-xs uppercase tracking-widest px-4 py-2 rounded-lg border-2 border-[#0D0D0D]"
                            >
                              LINK MP
                            </motion.button>
                            <a 
                              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`HOLA ${pedido.clienteNombre.toUpperCase()}. YA SEPARÉ TU EQUIPO EN ENZO HOUSE.\nACÁ TE DEJO EL LINK SEGURO DE MERCADO PAGO PARA ABONAR: `)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-[#0D0D0D] text-[#FFFFFF] font-black text-xs uppercase tracking-widest px-4 py-2 rounded-lg border-2 border-[#0D0D0D] inline-flex items-center"
                            >
                              AVISAR
                            </a>
                            
                            <motion.button whileTap={{ scale: 0.95 }} onClick={() => cambiarEstadoPedido(pedido.id, "Entregado")} className="bg-[#D4FF3F] text-[#0D0D0D] font-black text-xs uppercase tracking-widest px-4 py-2 rounded-lg border-2 border-[#0D0D0D]">ENTREGAR</motion.button>
                            <motion.button whileTap={{ scale: 0.95 }} onClick={() => cambiarEstadoPedido(pedido.id, "Cancelado")} className="bg-[#FFFFFF] text-[#0D0D0D] font-black text-xs uppercase tracking-widest px-4 py-2 rounded-lg border-2 border-[#0D0D0D]">CANCELAR</motion.button>
                          </>
                      )}
                        {pedido.estado === "Entregado" && <span className="text-[#0D0D0D] bg-[#D4FF3F] font-black text-xs uppercase tracking-widest px-4 py-2 rounded-lg border-2 border-[#0D0D0D]">ENTREGADO</span>}
                        {pedido.estado === "Cancelado" && <span className="text-[#FFFFFF] bg-[#0D0D0D] font-black text-xs uppercase tracking-widest px-4 py-2 border-2 border-[#0D0D0D] rounded-lg">CANCELADO</span>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="font-black text-[#0D0D0D] uppercase tracking-widest text-xs mb-4">DETALLE DE COMPRA</h4>
                        <ul className="space-y-3">
                          {pedido.productos.map((prod, index) => (
                            <li key={index} className="text-sm font-black text-[#0D0D0D] flex items-center bg-[#FFFFFF] p-3 rounded-lg border-2 border-[#0D0D0D] uppercase">
                              <span className="text-[#0D0D0D] font-black mr-3 px-2 py-1 bg-[#D4FF3F] rounded-md border-2 border-[#0D0D0D]">{prod.cantidad}X</span> 
                              {prod.nombre} <span className="text-[#0D0D0D] ml-auto font-black">${prod.subtotalAplicado.toLocaleString("es-AR")}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-[#FFFFFF] p-6 rounded-xl border-2 border-[#0D0D0D] flex flex-col justify-center">
                        <p className="font-black text-[#0D0D0D] mb-2 flex justify-between text-sm uppercase"><span>DNI:</span> <span>{pedido.clienteDni}</span></p>
                        <p className="font-black text-[#0D0D0D] mb-4 flex justify-between text-sm uppercase"><span>PAGO:</span> <span>{pedido.metodoPago}</span></p>
                        <div className="pt-4 border-t-2 border-[#0D0D0D] mt-auto">
                          <p className="text-sm font-black text-[#0D0D0D] uppercase tracking-widest flex justify-between items-end">
                            <span>TOTAL</span> 
                            <span className="text-3xl font-black text-[#0D0D0D]">${pedido.total.toLocaleString("es-AR")}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        )}

        {/* ESTADÍSTICAS */}
        {tabActivo === "estadisticas" && (
          <motion.div key="estadisticas" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="tech-panel p-8 mb-8">
              <h3 className="text-3xl font-black text-[#0D0D0D] mb-2 uppercase">MÉTRICAS DE LA TIENDA</h3>
              <p className="font-bold text-[#0D0D0D] uppercase">SÓLO SE CONTABILIZAN LOS PEDIDOS MARCADOS COMO ENTREGADOS.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div whileHover={{ y: -5 }} className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-8 flex flex-col items-center justify-center text-center rounded-xl">
                <h4 className="font-black uppercase tracking-widest text-xs text-[#0D0D0D] mb-2">INGRESOS TOTALES</h4>
                <p className="font-black text-4xl text-[#0D0D0D]">${ingresosTotales.toLocaleString("es-AR")}</p>
              </motion.div>
              
              <motion.div whileHover={{ y: -5 }} className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-8 flex flex-col items-center justify-center text-center rounded-xl">
                <h4 className="font-black uppercase tracking-widest text-xs text-[#0D0D0D] mb-2">EQUIPOS VENDIDOS</h4>
                <p className="font-black text-4xl text-[#0D0D0D]">{totalProductosVendidos}</p>
              </motion.div>

              <motion.div whileHover={{ y: -5 }} className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-8 flex flex-col items-center justify-center text-center rounded-xl">
                <h4 className="font-black uppercase tracking-widest text-xs text-[#0D0D0D] mb-2">TICKET PROMEDIO</h4>
                <p className="font-black text-4xl text-[#0D0D0D]">${ticketPromedio.toLocaleString("es-AR")}</p>
              </motion.div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="tech-panel p-8">
                <h4 className="font-black text-xl text-[#0D0D0D] mb-6 border-b-2 border-[#0D0D0D] pb-4 uppercase">FLUJO OPERATIVO</h4>
                <ul className="space-y-3 font-bold text-[#0D0D0D]">
                  <li className="flex justify-between items-center bg-[#FFFFFF] p-4 rounded-lg border-2 border-[#0D0D0D] uppercase">
                    <span>PEDIDOS RECIBIDOS</span><span className="font-black text-xl text-[#0D0D0D]">{pedidos.length}</span>
                  </li>
                  <li className="flex justify-between items-center bg-[#FFFFFF] p-4 rounded-lg border-2 border-[#0D0D0D] uppercase">
                    <span>PEDIDOS ENTREGADOS</span><span className="font-black text-xl text-[#0D0D0D]">{pedidosEntregados.length}</span>
                  </li>
                  <li className="flex justify-between items-center bg-[#FFFFFF] p-4 rounded-lg border-2 border-[#0D0D0D] uppercase">
                    <span>PENDIENTES POR ENTREGAR</span><span className="font-black text-xl text-[#D4FF3F]">{pedidosPendientes}</span>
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