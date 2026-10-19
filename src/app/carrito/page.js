"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase"; 
import { collection, addDoc } from "firebase/firestore";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function Carrito() {
  const [carrito, setCarrito] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [nombre, setNombre] = useState("");
  const [dni, setDni] = useState("");
  const [procesando, setProcesando] = useState(false); 

  const numeroWhatsApp = "5492616916791";

  useEffect(() => {
    setCarrito(JSON.parse(localStorage.getItem("enzoCarrito")) || []);
    setCargando(false);
  }, []);

  const actualizarCarrito = (nuevoCarrito) => {
    setCarrito(nuevoCarrito);
    localStorage.setItem("enzoCarrito", JSON.stringify(nuevoCarrito));
    window.dispatchEvent(new Event("carritoActualizado"));
  };

  const cambiarCantidad = (nombreProducto, operacion) => {
    let nuevoCarrito = [...carrito];
    const index = nuevoCarrito.findIndex((i) => i.nombre === nombreProducto);
    if (index === -1) return;

    if (operacion === "suma") {
      nuevoCarrito[index].cantidad++;
    } else if (operacion === "resta") {
      nuevoCarrito[index].cantidad--;
    }

    if (nuevoCarrito[index].cantidad <= 0) nuevoCarrito = nuevoCarrito.filter((i) => i.nombre !== nombreProducto);
    actualizarCarrito(nuevoCarrito);
  };

  const enviarPedido = async (e) => {
    e.preventDefault();
    if (carrito.length === 0) return;
    
    setProcesando(true);
    const toastId = toast.loading("ENVIANDO SOLICITUD DE STOCK..."); 

    let totalPedido = 0;
    
    let textoWa = `SOLICITUD DE STOCK | ENZO HOUSE\n\n`;
    textoWa += `CLIENTE: ${nombre}\n`;
    textoWa += `DNI: ${dni}\n`;
    textoWa += `MEDIO DE PAGO DESEADO: MERCADO PAGO (LINK)\n\n`;
    textoWa += `DETALLE DE LA COMPRA:\n`;

    const productosParaDB = carrito.map((item) => {
      const tienePromo = item.promoActiva || item.promo50;
      let desc = tienePromo ? Math.floor(item.cantidad / 2) : 0;
      let norm = item.cantidad - desc;
      let subtotal = (norm * item.precio) + (desc * (item.precio * 0.75));
      
      totalPedido += subtotal;
      let avisoPromo = desc > 0 ? " *(PROMO 2DA AL 25%)*" : "";
      
      textoWa += `- ${item.cantidad}X ${item.nombre.toUpperCase()} - $${subtotal.toLocaleString("es-AR")}${avisoPromo}\n`;

      return {
        nombre: item.nombre,
        cantidad: item.cantidad,
        precioBase: item.precio,
        subtotalAplicado: subtotal
      };
    });

    textoWa += `\nTOTAL ESTIMADO: $${totalPedido.toLocaleString("es-AR")}\n\n`;
    textoWa += `HOLA ENZO. QUIERO CONSULTAR SI HAY STOCK DISPONIBLE DE ESTOS EQUIPOS PARA ABONAR CON MERCADO PAGO. QUEDO A LA ESPERA DE TU CONFIRMACIÓN.`;

    try {
      await addDoc(collection(db, "pedidos"), {
        clienteNombre: nombre,
        clienteDni: dni,
        metodoPago: "Mercado Pago (Link)",
        total: totalPedido,
        productos: productosParaDB,
        estado: "Pendiente de Stock", 
        fecha: new Date().toISOString()
      });

      toast.success("PEDIDO ENVIADO. ABRIENDO WHATSAPP...", { id: toastId }); 
      window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(textoWa)}`, "_blank");
      
      actualizarCarrito([]); 
      setNombre(""); 
      setDni("");
    } catch (error) {
      toast.error("ERROR AL PROCESAR LA SOLICITUD.", { id: toastId }); 
      console.error(error);
    }
    
    setProcesando(false);
  };

  const calcularTotal = () => {
    return carrito.reduce((acc, item) => {
      const tienePromo = item.promoActiva || item.promo50;
      let desc = tienePromo ? Math.floor(item.cantidad / 2) : 0;
      let norm = item.cantidad - desc;
      return acc + (norm * item.precio) + (desc * (item.precio * 0.75));
    }, 0);
  };

  if (cargando) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full max-w-7xl mx-auto px-4 pt-12 pb-20 text-[#0D0D0D] bg-[#FFFFFF] min-h-screen">
      
      <div className="lg:col-span-2 space-y-8">
        
        {/* Panel ¿Cómo funciona? */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-8"
        >
            <h2 className="text-2xl font-black uppercase tracking-widest mb-6 text-[#0D0D0D] flex items-center gap-3">
              <i className="fa-solid fa-bolt text-[#E63946]"></i> DINÁMICA DE COMPRA
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div whileHover={{ y: -4 }} className="border-2 border-[#0D0D0D] p-6 text-center flex flex-col items-center">
                    <i className="fa-solid fa-clipboard-check text-4xl mb-3 text-[#E63946]"></i>
                    <span className="block font-black text-2xl mb-2 text-[#0D0D0D]">1. CONSULTA</span>
                    <p className="text-xs text-[#0D0D0D] font-bold uppercase">ENVIÁS EL PEDIDO PARA VERIFICAR DISPONIBILIDAD REAL.</p>
                </motion.div>
                <motion.div whileHover={{ y: -4 }} className="border-2 border-[#0D0D0D] p-6 text-center flex flex-col items-center">
                    <i className="fa-solid fa-link text-4xl mb-3 text-[#E63946]"></i>
                    <span className="block font-black text-2xl mb-2 text-[#0D0D0D]">2. CHECKOUT</span>
                    <p className="text-xs text-[#0D0D0D] font-bold uppercase">TE CONFIRMAMOS STOCK Y COMPARTIMOS EL LINK DE PAGO.</p>
                </motion.div>
                <motion.div whileHover={{ y: -4 }} className="border-2 border-[#0D0D0D] p-6 text-center flex flex-col items-center">
                    <i className="fa-solid fa-handshake text-4xl mb-3 text-[#E63946]"></i>
                    <span className="block font-black text-2xl mb-2 text-[#0D0D0D]">3. RETIRO</span>
                    <p className="text-xs text-[#0D0D0D] font-bold uppercase">ABONÁS DE FORMA SEGURA Y COORDINAMOS ENTREGA EN 48HS.</p>
                </motion.div>
            </div>
        </motion.section>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
            <div className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-6 flex items-center gap-4">
                <i className="fa-solid fa-location-dot text-4xl text-[#0D0D0D]"></i>
                <div>
                  <h3 className="font-black text-xl mb-1 uppercase text-[#0D0D0D]">PUNTO DE RETIRO</h3>
                  <p className="font-bold text-sm uppercase text-[#0D0D0D]">ZONA CIUDAD, MENDOZA.</p>
                  <p className="text-xs font-black mt-1 uppercase text-[#0D0D0D]/60">UBICACIÓN EXACTA TRAS PAGO.</p>
                </div>
            </div>
            <div className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-6 flex items-center gap-4">
                <i className="fa-solid fa-wallet text-4xl text-[#E63946]"></i>
                <div>
                  <h3 className="font-black text-xl mb-1 uppercase text-[#0D0D0D]">MERCADO PAGO</h3>
                  <p className="font-bold text-[#0D0D0D] text-sm uppercase">TARJETAS O SALDO EN CUENTA.</p>
                  <p className="text-xs font-black mt-1 uppercase text-[#0D0D0D]/60">LINK OFICIAL Y ENCRIPTADO.</p>
                </div>
            </div>
        </motion.div>

        {/* Tus Productos */}
        <section className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-8">
            <h2 className="text-2xl font-black uppercase tracking-widest mb-6 border-b-2 border-[#0D0D0D] pb-4 text-[#0D0D0D] flex items-center gap-3">
              <i className="fa-solid fa-box-open text-[#E63946]"></i> TUS EQUIPOS
            </h2>
            
            {carrito.length === 0 ? (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12 border-2 border-[#0D0D0D] border-dashed">
                    <i className="fa-solid fa-cart-shopping text-5xl text-[#0D0D0D]/20 mb-4"></i>
                    <p className="font-black text-2xl mb-6 uppercase tracking-widest text-[#0D0D0D]/40">TU CARRITO ESTÁ VACÍO</p>
                    <Link href="/productos" className="tech-btn px-8 py-4 text-sm inline-flex items-center gap-2">
                      <i className="fa-solid fa-magnifying-glass"></i> EXPLORAR CATÁLOGO
                    </Link>
                </motion.div>
            ) : (
                <div className="space-y-4">
                    <AnimatePresence>
                    {carrito.map((item) => {
                        const tienePromo = item.promoActiva || item.promo50;
                        let desc = tienePromo ? Math.floor(item.cantidad / 2) : 0;
                        let norm = item.cantidad - desc;
                        let subtotal = (norm * item.precio) + (desc * (item.precio * 0.75)); 
                        let ahorro = desc > 0 ? desc * (item.precio * 0.25) : 0;

                        return (
                            <motion.div 
                                layout 
                                initial={{ opacity: 0, x: -20 }} 
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20, scale: 0.95 }} 
                                key={item.nombre} 
                                className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-[#FFFFFF] border-2 border-[#0D0D0D]"
                            >
                                <div className="w-24 h-24 bg-[#FFFFFF] p-2 flex-shrink-0 border-2 border-[#0D0D0D]">
                                  <img 
                                    src={item.imagen && (item.imagen.includes('data:image') || item.imagen.includes('http')) ? item.imagen : `/images/${item.imagen}`} 
                                    alt={item.nombre} 
                                    className="w-full h-full object-contain" 
                                  />
                                </div>
                                
                                <div className="flex-grow text-center sm:text-left w-full">
                                    <h4 className="font-black text-[#0D0D0D] text-sm md:text-lg leading-snug mb-2 uppercase">{item.nombre}</h4>
                                    <p className="font-black text-2xl text-[#0D0D0D]">${subtotal.toLocaleString("es-AR")}</p>
                                    {ahorro > 0 && <p className="text-xs font-black text-[#0D0D0D] mt-1 tracking-wide uppercase bg-[#D4FF3F] inline-block px-2 py-1 border-2 border-[#0D0D0D]"><i className="fa-solid fa-tag"></i> AHORRAS: ${ahorro.toLocaleString("es-AR")}</p>}
                                </div>
                                
                                <div className="flex items-center gap-3 flex-shrink-0 mt-4 sm:mt-0">
                                    <div className="flex items-center bg-[#FFFFFF] border-2 border-[#0D0D0D]">
                                      <motion.button whileTap={{ scale: 0.9 }} onClick={() => cambiarCantidad(item.nombre, "resta")} className="tech-btn w-10 h-10 flex justify-center items-center font-black border-none border-r-2 border-[#0D0D0D] rounded-none"><i className="fa-solid fa-minus"></i></motion.button>
                                      <span className="font-black text-sm w-12 text-center text-[#0D0D0D]">{item.cantidad}</span>
                                      <motion.button whileTap={{ scale: 0.9 }} onClick={() => cambiarCantidad(item.nombre, "suma")} className="tech-btn w-10 h-10 flex justify-center items-center font-black border-none border-l-2 border-[#0D0D0D] rounded-none"><i className="fa-solid fa-plus"></i></motion.button>
                                    </div>
                                    <motion.button whileTap={{ scale: 0.9 }} onClick={() => { let nc = carrito.filter(i => i.nombre !== item.nombre); actualizarCarrito(nc); toast.success("EQUIPO DESCARTADO"); }} className="w-12 h-10 flex justify-center items-center text-[#FFFFFF] bg-[#0D0D0D] border-2 border-[#0D0D0D] hover:bg-[#FFFFFF] hover:text-[#E63946] hover:border-[#E63946] transition-colors font-black"><i className="fa-solid fa-trash-can"></i></motion.button>
                                </div>
                            </motion.div>
                        );
                    })}
                    </AnimatePresence>
                </div>
            )}
        </section>
      </div>

      {/* Sidebar Resumen */}
      <div>
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#FFFFFF] border-2 border-[#0D0D0D] p-8 sticky top-28"
        >
            <h2 className="text-xl font-black uppercase tracking-widest mb-6 border-b-2 border-[#0D0D0D] pb-4 flex items-center gap-3">
              <i className="fa-solid fa-file-invoice-dollar text-[#E63946]"></i> RESUMEN
            </h2>
            
            <div className="flex justify-between items-end mb-8">
                <span className="font-black uppercase tracking-widest text-sm">TOTAL:</span>
                <motion.span 
                  key={calcularTotal()}
                  initial={{ scale: 1.1 }} 
                  animate={{ scale: 1 }} 
                  transition={{ duration: 0.4 }}
                  className="text-4xl font-black tracking-tight"
                >
                  ${calcularTotal().toLocaleString("es-AR")}
                </motion.span>
            </div>

            <form onSubmit={enviarPedido} className="space-y-5">
                <div>
                    <label className="block text-xs font-black uppercase tracking-widest mb-2">NOMBRE Y APELLIDO</label>
                    <input type="text" required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="EJ: JUAN PÉREZ" className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] px-4 py-3 outline-none text-[#0D0D0D] font-black uppercase placeholder-[#0D0D0D]/30" />
                </div>
                <div>
                    <label className="block text-xs font-black uppercase tracking-widest mb-2">DNI</label>
                    <input type="number" required value={dni} onChange={(e) => setDni(e.target.value)} placeholder="SIN PUNTOS" className="w-full bg-[#FFFFFF] border-2 border-[#0D0D0D] px-4 py-3 outline-none text-[#0D0D0D] font-black uppercase placeholder-[#0D0D0D]/30" />
                </div>

                <div className="bg-[#FFFFFF] p-5 border-2 border-[#0D0D0D] mt-6">
                    <div className="mb-4">
                      <p className="font-black text-[#0D0D0D] text-xs uppercase tracking-widest mb-1 flex items-center gap-2"><i className="fa-solid fa-shield-halved text-[#E63946]"></i> VERIFICACIÓN</p>
                      <p className="text-xs text-[#0D0D0D] font-bold uppercase">TRAS CONSULTAR, CONFIRMAREMOS LA EXISTENCIA Y TE ENVIAREMOS EL ACCESO DE PAGO.</p>
                    </div>
                    <div>
                      <p className="font-black text-[#0D0D0D] text-xs uppercase tracking-widest mb-1 flex items-center gap-2"><i className="fa-solid fa-truck-fast text-[#E63946]"></i> LOGÍSTICA</p>
                      <p className="text-xs text-[#0D0D0D] font-bold uppercase">LOS EQUIPOS SE LIBERAN 48HS HÁBILES POSTERIORES A LA ACREDITACIÓN.</p>
                    </div>
                </div>
                
                <div className="pt-4">
                    <motion.button 
                      whileHover={{ scale: 1.02 }} 
                      whileTap={{ scale: 0.98 }} 
                      type="submit" 
                      disabled={procesando || carrito.length === 0} 
                      className={`w-full tech-btn py-4 flex justify-center items-center gap-3 text-lg ${procesando || carrito.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <i className="fa-brands fa-whatsapp text-xl"></i>
                        {procesando ? 'PROCESANDO...' : 'SOLICITAR STOCK'}
                    </motion.button>
                </div>
            </form>
        </motion.div>
      </div>
    </div>
  );
}