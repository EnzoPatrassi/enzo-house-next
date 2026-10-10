"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase"; 
import { collection, addDoc } from "firebase/firestore";
import { toast } from "react-hot-toast";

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
      if (nombreProducto === "Auriculares Havit Gamer Con Cable Y Micrófono" && nuevoCarrito[index].cantidad >= 1) {
        toast.error("¡No hay más stock disponible!");
        return;
      }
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
    const toastId = toast.loading("Procesando pedido..."); 

    let totalPedido = 0;
    
    let textoWa = `🛒 *PEDIDO WEB | ENZO HOUSE* 🛒\n\n`;
    textoWa += `👤 *Cliente:* ${nombre}\n`;
    textoWa += `🆔 *DNI:* ${dni}\n`;
    textoWa += `💳 *Medio de pago:* Transferencia / MP\n\n`;
    textoWa += `📦 *DETALLE DE LA COMPRA:*\n`;

    const productosParaDB = carrito.map((item) => {
      const tienePromo = item.promoActiva || item.promo50;
      let desc = tienePromo ? Math.floor(item.cantidad / 2) : 0;
      let norm = item.cantidad - desc;
      
      // MATEMÁTICA AL 50%
      let subtotal = (norm * item.precio) + (desc * (item.precio * 0.50));
      
      totalPedido += subtotal;
      let avisoPromo = desc > 0 ? " *(Promo 2da al 50%)*" : "";
      
      textoWa += `▪️ ${item.cantidad}x ${item.nombre} - $${subtotal.toLocaleString("es-AR")}${avisoPromo}\n`;

      return {
        nombre: item.nombre,
        cantidad: item.cantidad,
        precioBase: item.precio,
        subtotalAplicado: subtotal
      };
    });

    textoWa += `\n💰 *TOTAL A PAGAR: $${totalPedido.toLocaleString("es-AR")}*\n\n`;
    textoWa += `⏳ *ESTADO:* Aguardando confirmación de stock.\n\n`;
    textoWa += `👋 ¡Hola equipo de Enzo House! Quería consultar si hay disponibilidad de este pedido.\n\n`;
    textoWa += `Quedo a la espera de la confirmación y los datos (Alias/CVU) para realizar la transferencia y enviarles el comprobante. 🧾✨`;

    try {
      await addDoc(collection(db, "pedidos"), {
        clienteNombre: nombre,
        clienteDni: dni,
        metodoPago: "Transferencia",
        total: totalPedido,
        productos: productosParaDB,
        estado: "Pendiente", 
        fecha: new Date().toISOString()
      });

      toast.success("¡Pedido enviado! Abriendo WhatsApp...", { id: toastId }); 
      window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(textoWa)}`, "_blank");
      
      actualizarCarrito([]); 
      setNombre(""); 
      setDni("");
    } catch (error) {
      toast.error("Error al registrar el pedido. Intenta de nuevo.", { id: toastId }); 
      console.error(error);
    }
    
    setProcesando(false);
  };

  const calcularTotal = () => {
    return carrito.reduce((acc, item) => {
      const tienePromo = item.promoActiva || item.promo50;
      let desc = tienePromo ? Math.floor(item.cantidad / 2) : 0;
      let norm = item.cantidad - desc;
      // MATEMÁTICA TOTAL AL 50%
      return acc + (norm * item.precio) + (desc * (item.precio * 0.50));
    }, 0);
  };

  if (cargando) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
      <div className="lg:col-span-2 space-y-8">
        
        <section className="comic-panel p-6">
            <h2 className="comic-font text-3xl mb-4 text-azul"><i className="fa-solid fa-bolt text-turquesa"></i> ¿Cómo funciona?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-crema p-4 border-2 border-azul shadow-[4px_4px_0px_0px_#202B65]">
                    <span className="bg-turquesa text-white comic-font text-xl w-8 h-8 rounded-full flex justify-center items-center mb-2 border-2 border-azul">1</span>
                    <h3 className="font-black text-azul">Tu pedido</h3>
                    <p className="text-sm text-azul/80 font-bold">Enviá el detalle para consultar stock.</p>
                </div>
                <div className="bg-crema p-4 border-2 border-azul shadow-[4px_4px_0px_0px_#202B65]">
                    <span className="bg-rosa text-azul comic-font text-xl w-8 h-8 rounded-full flex justify-center items-center mb-2 border-2 border-azul">2</span>
                    <h3 className="font-black text-azul">Confirmación y Pago</h3>
                    <p className="text-sm text-azul/80 font-bold">Te confirmamos stock, pasamos el Alias y transferís.</p>
                </div>
                <div className="bg-crema p-4 border-2 border-azul shadow-[4px_4px_0px_0px_#202B65]">
                    <span className="bg-coral text-white comic-font text-xl w-8 h-8 rounded-full flex justify-center items-center mb-2 border-2 border-azul">3</span>
                    <h3 className="font-black text-azul">Retiro</h3>
                    <p className="text-sm text-azul/80 font-bold">Coordinamos para que pases a buscar tu pedido.</p>
                </div>
            </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-crema p-5 comic-panel">
                <h3 className="comic-font text-2xl mb-2 text-azul"><i className="fa-solid fa-location-dot text-coral"></i> Punto de Retiro</h3>
                <p className="font-black text-azul">Zona Ciudad, Mendoza.</p>
                <p className="text-sm font-bold text-azul/80 mt-1">Dirección exacta por WhatsApp tras acreditar el pago.</p>
            </div>
            <div className="bg-white p-5 comic-panel">
                <h3 className="comic-font text-2xl mb-2 text-azul"><i className="fa-solid fa-wallet text-verde"></i> Pagos</h3>
                <p className="font-black text-azul">Exclusivamente por Transferencia / Mercado Pago.</p>
                <p className="text-sm font-bold text-azul/80 mt-1">El Alias se envía por WhatsApp tras confirmar stock con nuestro depósito.</p>
            </div>
        </div>

        <section className="comic-panel p-6">
            <h2 className="comic-font text-3xl mb-6 text-azul border-b-4 border-azul pb-2">Tus Productos</h2>
            
            {carrito.length === 0 ? (
                <div className="text-center py-8 text-azul/60 font-black">
                    <i className="fa-solid fa-basket-shopping text-5xl mb-3"></i>
                    <p>Tu carrito está vacío</p>
                    <Link href="/productos" className="inline-block mt-4 text-turquesa comic-font text-xl underline">Volver al catálogo</Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {carrito.map((item) => {
                        const tienePromo = item.promoActiva || item.promo50;
                        
                        let desc = tienePromo ? Math.floor(item.cantidad / 2) : 0;
                        let norm = item.cantidad - desc;
                        
                        // MATEMÁTICA Y AHORRO AL 50%
                        let subtotal = (norm * item.precio) + (desc * (item.precio * 0.50)); 
                        let ahorro = desc > 0 ? desc * (item.precio * 0.50) : 0;

                        return (
                            <div key={item.nombre} className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-white comic-panel mb-4 relative">
                                <img 
                                  src={item.imagen && (item.imagen.includes('data:image') || item.imagen.includes('http')) ? item.imagen : `/images/${item.imagen}`} 
                                  alt={item.nombre} 
                                  className="w-20 h-20 object-contain border-2 border-azul flex-shrink-0" 
                                />
                                <div className="flex-grow text-center sm:text-left w-full">
                                    <h4 className="comic-font tracking-wide text-lg sm:text-xl text-azul leading-tight">{item.nombre}</h4>
                                    <p className="comic-font text-xl sm:text-2xl text-coral tracking-wide mt-1">${subtotal.toLocaleString("es-AR")}</p>
                                    {ahorro > 0 && <p className="text-sm font-black text-verde mt-1">¡Promo aplicada! Ahorro: ${ahorro.toLocaleString("es-AR")}</p>}
                                </div>
                                <div className="flex items-center justify-center gap-2 flex-shrink-0 mt-2 sm:mt-0">
                                    <button onClick={() => cambiarCantidad(item.nombre, "resta")} className="bg-crema text-azul comic-btn w-8 h-8 flex justify-center items-center hover:bg-turquesa hover:text-white">-</button>
                                    <span className="comic-font text-xl w-6 text-center text-azul">{item.cantidad}</span>
                                    <button onClick={() => cambiarCantidad(item.nombre, "suma")} className="bg-crema text-azul comic-btn w-8 h-8 flex justify-center items-center hover:bg-turquesa hover:text-white">+</button>
                                    <button onClick={() => { let nc = carrito.filter(i => i.nombre !== item.nombre); actualizarCarrito(nc); toast.success("Producto eliminado"); }} className="bg-coral text-white comic-btn w-8 h-8 flex justify-center items-center ml-2 hover:bg-red-700"><i className="fa-solid fa-trash text-sm"></i></button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
      </div>

      <div>
        <div className="comic-panel p-6 bg-crema sticky top-24">
            <h2 className="comic-font text-3xl mb-4 text-azul">Resumen</h2>
            <div className="flex justify-between items-center text-3xl comic-font text-coral mb-6 border-b-4 border-azul pb-4">
                <span>TOTAL:</span>
                <span>${calcularTotal().toLocaleString("es-AR")}</span>
            </div>

            <form onSubmit={enviarPedido} className="space-y-4">
                <div>
                    <label className="block text-sm font-black mb-1 text-azul">Nombre y Apellido</label>
                    <input type="text" required value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full px-4 py-2 border-3 border-azul outline-none focus:bg-white" />
                </div>
                <div>
                    <label className="block text-sm font-black mb-1 text-azul">DNI</label>
                    <input type="number" required value={dni} onChange={(e) => setDni(e.target.value)} className="w-full px-4 py-2 border-3 border-azul outline-none focus:bg-white" />
                </div>

                <div className="bg-white p-4 border-3 border-turquesa mt-4">
                    <p className="font-black text-azul text-sm mb-1"><i className="fa-solid fa-hourglass-start text-turquesa mr-1"></i> Ventana de Cancelación (24hs)</p>
                    <p className="text-sm font-bold text-azul/80 mb-3">Una vez acreditado el pago, tendrás <b>24 horas exactas para arrepentirte</b> y cancelar la compra. Pasado ese tiempo, no hay devoluciones.</p>
                    
                    <p className="font-black text-azul text-sm mb-1"><i className="fa-solid fa-truck-fast text-turquesa mr-1"></i> Tiempos de Entrega</p>
                    <p className="text-sm font-bold text-azul/80">Al cumplirse las 24hs de gracia, encargamos el producto al depósito y estará <b>listo para retirar en 48 horas hábiles</b>.</p>
                </div>
                
                <div className="mt-6 pt-4 border-t-4 border-azul">
                    <p className="text-xs font-black text-azul/80 text-center mb-4">⚠️ El pedido no se reserva ni se procesa sin comprobante de pago.</p>
                    <button type="submit" disabled={procesando} className={`w-full text-white comic-btn py-4 text-2xl flex justify-center items-center gap-2 transition ${procesando ? 'bg-gray-500' : 'bg-verde hover:bg-[#348246]'}`}>
                        <i className="fa-brands fa-whatsapp"></i> {procesando ? 'Procesando...' : 'Consultar Stock'}
                    </button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
}