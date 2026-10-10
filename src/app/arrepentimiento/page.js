"use client";
import Link from "next/link";

export default function Arrepentimiento() {
  const numeroWhatsApp = "5492616916791";
  
  const cancelarPedido = () => {
    const texto = "Hola Enzo House. Quiero cancelar mi pedido. Estoy dentro de la ventana de 24 horas de gracia, por lo que solicito frenar el encargo al distribuidor y el reintegro de mi dinero: ";
    window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texto)}`, "_blank");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 text-center">
      <div className="bg-crema comic-panel p-8 border-4 border-coral shadow-[8px_8px_0px_0px_#EF4444]">
        <i className="fa-solid fa-hourglass-half text-6xl text-coral mb-4 animate-bounce-short"></i>
        <h1 className="comic-font text-4xl text-azul mb-4">Botón de Arrepentimiento</h1>
        
        <p className="font-bold text-azul mb-4">
          Si te arrepentiste de tu compra, podés cancelarla. Recordá que por nuestra modalidad de trabajo, <b>sólo tenés 24 horas de gracia</b> desde el momento en que hiciste el pago.
        </p>
        <p className="font-bold text-azul/80 mb-8">
          Pasadas las 24 horas, el producto se abona a nuestro distribuidor y la compra ya no se puede cancelar.
        </p>

        <button 
          onClick={cancelarPedido}
          className="w-full bg-coral text-white comic-btn py-4 text-xl hover:bg-red-700 flex items-center justify-center gap-2 mb-4"
        >
          <i className="fa-solid fa-ban"></i> Cancelar mi compra (Antes de 24hs)
        </button>

        <Link href="/" className="block text-azul font-black underline hover:text-turquesa">
          Mejor no, volver a la tienda
        </Link>
      </div>
    </div>
  );
}