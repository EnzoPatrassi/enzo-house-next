"use client";
import { useEffect, useState } from "react";
import { db, auth } from "@/lib/firebase"; 
import { collection, getDocs, deleteDoc, doc, updateDoc, addDoc } from "firebase/firestore";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { toast } from "react-hot-toast"; // NUEVO IMPORT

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
  const [archivoImg, setArchivoImg] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [editDatos, setEditDatos] = useState({ nombre: "", precio: "" });

  const [pedidos, setPedidos] = useState([]);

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
    toast.loading("Subiendo producto...", { id: "cargaProducto" }); // Toast de carga
    
    try {
      const imagenTextoBase64 = await comprimirYConvertirABase64(archivoImg);
      await addDoc(collection(db, "productos"), {
        nombre: nuevoProd.nombre, precio: nuevoProd.precio, categoria: nuevoProd.categoria,
        imagen: imagenTextoBase64, estado: "Nuevo",
      });
      
      toast.success("¡Producto agregado!", { id: "cargaProducto" }); // Reemplaza el loading por éxito
      setMostrarForm(false); setNuevoProd({ nombre: "", precio: "", categoria: "auriculares" }); setArchivoImg(null);
      cargarProductos();
    } catch (error) {
      toast.error("Error al subir el producto.", { id: "cargaProducto" });
    }
    setSubiendo(false);
  };

  const eliminarProducto = async (id, nombre) => {
    if (window.confirm(`⚠️ ¿Eliminar "${nombre}"?`)) {
      await deleteDoc(doc(db, "productos", id)); 
      cargarProductos();
      toast.success("Producto eliminado");
    }
  };

  const iniciarEdicion = (producto) => {
    setEditandoId(producto.id); setEditDatos({ nombre: producto.nombre, precio: producto.precio });
  };

  const cancelarEdicion = () => {
    setEditandoId(null); setEditDatos({ nombre: "", precio: "" });
  };

  const guardarCambios = async (id) => {
    if (editDatos.nombre.trim() === "" || editDatos.precio.trim() === "") { 
      toast.error("Los campos no pueden estar vacíos."); 
      return; 
    }
    try {
      await updateDoc(doc(db, "productos", id), { nombre: editDatos.nombre.trim(), precio: editDatos.precio.trim() });
      setEditandoId(null); 
      cargarProductos();
      toast.success("Cambios guardados");
    } catch (error) { 
      toast.error("Error al guardar."); 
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
    if (window.confirm(`¿Marcar este pedido como ${nuevoEstado}?`)) {
      await updateDoc(doc(db, "pedidos", id), { estado: nuevoEstado });
      cargarPedidos();
      toast.success(`Pedido ${nuevoEstado.toLowerCase()}`);
    }
  };

  const pedidosEntregados = pedidos.filter(p => p.estado === "Entregado");
  const ingresosTotales = pedidosEntregados.reduce((acc, p) => acc + p.total, 0);
  const totalProductosVendidos = pedidosEntregados.reduce((acc, p) => {
    return acc + p.productos.reduce((sum, prod) => sum + prod.cantidad, 0);
  }, 0);
  const ticketPromedio = pedidosEntregados.length > 0 ? Math.round(ingresosTotales / pedidosEntregados.length) : 0;
  const pedidosPendientes = pedidos.filter(p => p.estado === "Pendiente").length;

  if (cargandoAuth) return <div className="text-center mt-20 comic-font text-4xl text-azul">Verificando...</div>;

  if (!usuario) {
    return (
      <div className="flex justify-center items-center mt-10 px-4">
        <form onSubmit={login} className="bg-white comic-panel p-8 max-w-sm w-full space-y-6">
          <h2 className="comic-font text-4xl text-azul text-center mb-4"><i className="fa-solid fa-lock text-coral mr-2"></i> Acceso Admin</h2>
          <div>
            <label className="block font-black text-azul mb-1">Correo Electrónico</label>
            <input type="email" required onChange={(e) => setEmail(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-crema" />
          </div>
          <div>
            <label className="block font-black text-azul mb-1">Contraseña</label>
            <input type="password" required onChange={(e) => setPassword(e.target.value)} className="w-full border-3 border-azul p-2 outline-none focus:bg-crema" />
          </div>
          <button type="submit" className="w-full bg-turquesa text-white comic-btn py-3 text-xl hover:bg-[#1CA8A8]">Entrar</button>
          <Link href="/" className="block text-center text-sm font-bold text-azul underline mt-4">Volver a la tienda</Link>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-col mb-8 bg-white comic-panel p-4 gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-center border-b-4 border-azul pb-4 gap-4">
          <h2 className="comic-font text-3xl md:text-4xl text-azul"><i className="fa-solid fa-user-shield text-coral mr-2"></i>Admin: Enzo House</h2>
          <button onClick={logout} className="bg-coral text-white comic-btn px-4 py-2 hover:bg-red-700">Salir</button>
        </div>
        
        <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-2">
          <button onClick={() => setTabActivo("inventario")} className={`comic-btn px-6 py-2 text-lg font-bold ${tabActivo === "inventario" ? "bg-turquesa text-white" : "bg-crema text-azul hover:bg-turquesa/20"}`}>
            <i className="fa-solid fa-box mr-2"></i>Catálogo
          </button>
          <button onClick={() => setTabActivo("pedidos")} className={`comic-btn px-6 py-2 text-lg font-bold relative ${tabActivo === "pedidos" ? "bg-turquesa text-white" : "bg-crema text-azul hover:bg-turquesa/20"}`}>
            <i className="fa-solid fa-clipboard-list mr-2"></i>Pedidos
            {pedidosPendientes > 0 && (
              <span className="absolute -top-2 -right-2 bg-coral text-white w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 border-azul animate-bounce-short">{pedidosPendientes}</span>
            )}
          </button>
          <button onClick={() => setTabActivo("estadisticas")} className={`comic-btn px-6 py-2 text-lg font-bold ${tabActivo === "estadisticas" ? "bg-turquesa text-white" : "bg-crema text-azul hover:bg-turquesa/20"}`}>
            <i className="fa-solid fa-chart-line mr-2"></i>Estadísticas
          </button>
        </div>
      </div>

      {tabActivo === "inventario" && (
        <>
          <div className="flex justify-end mb-6">
            <button onClick={() => setMostrarForm(!mostrarForm)} className="bg-turquesa text-white comic-btn px-4 py-2 text-lg hover:bg-[#1CA8A8]">
              <i className={`fa-solid ${mostrarForm ? "fa-xmark" : "fa-plus"} mr-2`}></i> {mostrarForm ? "Cancelar" : "Nuevo Producto"}
            </button>
          </div>

          {mostrarForm && (
            <form onSubmit={guardarNuevoProducto} className="bg-crema border-4 border-azul p-6 mb-8 shadow-[8px_8px_0px_0px_#202B65] slide-down">
              <h3 className="comic-font text-3xl text-azul mb-4">Agregar Nuevo Producto</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                  <select value={nuevoProd.categoria} onChange={(e) => setNuevoProd({...nuevoProd, categoria: e.target.value})} className="w-full border-3 border-azul p-2 outline-none focus:bg-white cursor-pointer">
                    <option value="auriculares">Auriculares</option>
                    <option value="manoslibres">Manos Libres</option>
                    <option value="parlantes">Parlantes</option>
                    <option value="smartwatchs">Smart Watchs</option>
                    <option value="informatica">Informática</option>
                    <option value="adaptadores">Adaptadores</option>
                  </select>
                </div>
                <div>
                  <label className="block font-black text-azul">Foto del Producto</label>
                  <input type="file" accept="image/*" required onChange={(e) => setArchivoImg(e.target.files[0])} className="w-full font-bold text-azul bg-white border-3 border-azul p-1" />
                </div>
              </div>
              <button type="submit" disabled={subiendo} className={`w-full text-white comic-btn py-3 text-xl ${subiendo ? 'bg-gray-500' : 'bg-verde hover:bg-green-700'}`}>
                {subiendo ? 'Guardando...' : 'Guardar Producto'}
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            {productos.map((p) => {
              const esEditando = editandoId === p.id;
              return (
                <div key={p.id} className="bg-white comic-panel p-4 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-lavanda text-azul font-black text-[10px] px-2 py-1 border-2 border-azul uppercase">{p.categoria}</span>
                  </div>
                  <div className="h-24 flex items-center justify-center mb-3">
                    <img src={renderizarImagen(p.imagen)} alt={p.nombre} className="max-h-full object-contain" />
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
                  
                  <div className="flex gap-2 mt-3 pt-3 border-t-2 border-azul border-dashed">
                    {esEditando ? (
                      <>
                        <button onClick={() => guardarCambios(p.id)} className="flex-1 bg-verde text-white comic-btn py-2 hover:bg-green-700 text-xs text-center"><i className="fa-solid fa-check"></i></button>
                        <button onClick={cancelarEdicion} className="flex-1 bg-crema text-azul border-2 border-azul font-black py-2 hover:bg-white text-xs transition"><i className="fa-solid fa-xmark"></i></button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => iniciarEdicion(p)} className="flex-1 bg-turquesa text-white comic-btn py-1 hover:bg-[#1CA8A8] text-xs"><i className="fa-solid fa-pen mr-1"></i> Editar</button>
                        <button onClick={() => eliminarProducto(p.id, p.nombre)} className="bg-coral text-white comic-btn px-3 hover:bg-red-700"><i className="fa-solid fa-trash"></i></button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tabActivo === "pedidos" && (
        <div className="space-y-6">
          {pedidos.length === 0 ? (
             <div className="text-center py-10 comic-font text-2xl text-azul/60">No hay pedidos registrados aún.</div>
          ) : (
            pedidos.map((pedido) => (
              <div key={pedido.id} className="bg-white comic-panel p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 border-b-4 border-azul pb-4 gap-4">
                  <div>
                    <h3 className="comic-font text-3xl text-azul leading-none">{pedido.clienteNombre}</h3>
                    <p className="font-black text-azul/70 mt-1"><i className="fa-regular fa-calendar mr-1"></i> {new Date(pedido.fecha).toLocaleDateString("es-AR", { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  
                  <div className="flex gap-2">
                    {pedido.estado === "Pendiente" && (
                      <>
                        <button onClick={() => cambiarEstadoPedido(pedido.id, "Entregado")} className="bg-verde text-white comic-btn px-4 py-2 text-sm hover:bg-green-700"><i className="fa-solid fa-check mr-1"></i> Entregar</button>
                        <button onClick={() => cambiarEstadoPedido(pedido.id, "Cancelado")} className="bg-coral text-white comic-btn px-4 py-2 text-sm hover:bg-red-700"><i className="fa-solid fa-xmark mr-1"></i> Cancelar</button>
                      </>
                    )}
                    {pedido.estado === "Entregado" && <span className="bg-verde text-white font-black px-4 py-2 border-3 border-verde flex items-center"><i className="fa-solid fa-check-double mr-2"></i> Entregado</span>}
                    {pedido.estado === "Cancelado" && <span className="bg-coral text-white font-black px-4 py-2 border-3 border-coral flex items-center"><i className="fa-solid fa-ban mr-2"></i> Cancelado</span>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-black text-azul mb-2 underline">Detalle de Compra</h4>
                    <ul className="space-y-2 mb-4">
                      {pedido.productos.map((prod, index) => (
                        <li key={index} className="text-sm font-bold text-azul">
                          <span className="bg-turquesa text-white px-2 py-0.5 rounded-sm mr-2">{prod.cantidad}x</span> 
                          {prod.nombre} <span className="text-coral">(${prod.subtotalAplicado.toLocaleString("es-AR")})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-crema p-4 border-2 border-azul flex flex-col justify-center">
                    <p className="font-bold text-azul mb-1">DNI: <span className="font-black">{pedido.clienteDni}</span></p>
                    <p className="font-bold text-azul mb-3">Pago: <span className="font-black">{pedido.metodoPago}</span></p>
                    <p className="comic-font text-3xl text-coral text-right border-t-2 border-azul border-dashed pt-2 mt-auto">Total: ${pedido.total.toLocaleString("es-AR")}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tabActivo === "estadisticas" && (
        <div className="space-y-8">
          <div className="bg-white comic-panel p-6 mb-6 border-l-8 border-l-turquesa">
            <h3 className="comic-font text-3xl text-azul mb-2">¡Hola, Enzo!</h3>
            <p className="font-bold text-azul">Aquí tienes el resumen de tu negocio. Recuerda que las ganancias y productos vendidos <b>solo contabilizan los pedidos marcados como "Entregados"</b>.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-verde text-white comic-panel p-6 flex flex-col items-center justify-center text-center shadow-[6px_6px_0px_0px_#202B65]">
              <i className="fa-solid fa-sack-dollar text-5xl mb-4"></i>
              <h4 className="font-black uppercase tracking-widest text-sm mb-1">Ingresos Totales</h4>
              <p className="comic-font text-5xl">${ingresosTotales.toLocaleString("es-AR")}</p>
            </div>
            
            <div className="bg-turquesa text-white comic-panel p-6 flex flex-col items-center justify-center text-center shadow-[6px_6px_0px_0px_#202B65]">
              <i className="fa-solid fa-box-open text-5xl mb-4"></i>
              <h4 className="font-black uppercase tracking-widest text-sm mb-1">Equipos Vendidos</h4>
              <p className="comic-font text-5xl">{totalProductosVendidos}</p>
            </div>

            <div className="bg-rosa text-azul comic-panel p-6 flex flex-col items-center justify-center text-center shadow-[6px_6px_0px_0px_#202B65]">
              <i className="fa-solid fa-receipt text-5xl mb-4"></i>
              <h4 className="font-black uppercase tracking-widest text-sm mb-1">Ticket Promedio</h4>
              <p className="comic-font text-5xl">${ticketPromedio.toLocaleString("es-AR")}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white comic-panel p-6">
              <h4 className="comic-font text-2xl text-azul mb-4 border-b-4 border-azul pb-2">Resumen Operativo</h4>
              <ul className="space-y-4 font-bold text-azul">
                <li className="flex justify-between items-center bg-crema p-3 border-2 border-azul">
                  <span>Total Pedidos Recibidos:</span><span className="comic-font text-2xl">{pedidos.length}</span>
                </li>
                <li className="flex justify-between items-center bg-crema p-3 border-2 border-azul">
                  <span>Pedidos Entregados:</span><span className="comic-font text-2xl text-verde">{pedidosEntregados.length}</span>
                </li>
                <li className="flex justify-between items-center bg-crema p-3 border-2 border-azul">
                  <span>Pendientes por Entregar:</span><span className="comic-font text-2xl text-turquesa">{pedidosPendientes}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}