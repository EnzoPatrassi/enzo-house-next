import Link from "next/link";

export default function Privacidad() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white comic-panel p-8">
        <h1 className="comic-font text-4xl text-azul mb-6">Políticas de Privacidad</h1>
        
        <div className="space-y-6 text-azul font-bold text-sm md:text-base leading-relaxed">
          <section>
            <h2 className="comic-font text-2xl text-coral mb-2">1. Recopilación de Datos</h2>
            <p>En Enzo House solicitamos información personal (Nombre y Apellido, DNI) con el único fin de procesar, facturar y coordinar la entrega de tus pedidos. Estos datos se solicitan al momento de enviar el carrito de compras a través de WhatsApp.</p>
          </section>

          <section>
            <h2 className="comic-font text-2xl text-coral mb-2">2. Uso de la Información</h2>
            <p>Tus datos personales son utilizados exclusivamente para la gestión operativa de tus compras. No vendemos, alquilamos ni compartimos tu información con terceros con fines publicitarios. La comunicación oficial se realizará únicamente a través de nuestro número de WhatsApp de atención al cliente.</p>
          </section>

        </div>

        <div className="mt-8 pt-6 border-t-4 border-azul text-center">
          <Link href="/" className="bg-turquesa text-white comic-btn px-6 py-2 hover:bg-[#1CA8A8]">
            Volver a la tienda
          </Link>
        </div>
      </div>
    </div>
  );
}