import Link from "next/link";

export default function Terminos() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white comic-panel p-8">
        <h1 className="comic-font text-4xl text-azul mb-6">Términos y Condiciones</h1>
        
        <div className="space-y-6 text-azul font-bold text-sm md:text-base leading-relaxed">
          <section>
            <h2 className="comic-font text-2xl text-coral mb-2">1. Modalidad de Compra y Tiempos de Entrega</h2>
            <p>En Enzo House trabajamos bajo la modalidad de venta por encargo. Una vez que el cliente confirma su pedido y realiza el pago (transferencia), comienza a correr un <b>período de gracia de 24 horas</b>. Cumplido ese plazo de seguridad, el producto se solicita al depósito y tiene un tiempo de preparación de 48 horas hábiles para estar listo en nuestro punto de retiro.</p>
          </section>

          <section>
            <h2 className="comic-font text-2xl text-coral mb-2">2. Política de Cancelaciones (Ventana de 24hs)</h2>
            <p>El cliente dispone de <b>exactamente 24 horas</b> desde el momento en que realiza el pago para cancelar su pedido y solicitar el reintegro total. Pasadas las 24 horas, el producto se encarga definitivamente a nuestro distribuidor y el dinero abonado <b>no será reembolsable</b> bajo ningún concepto, ya que se destina a cubrir la compra y logística del equipo.</p>
          </section>

          <section>
            <h2 className="comic-font text-2xl text-coral mb-2">3. Retiro de Mercadería</h2>
            <p>Una vez notificado el cliente de que su pedido está listo en nuestro punto de entrega, dispone de 7 días hábiles para retirarlo. Pasado este plazo, el pedido se considerará abandonado.</p>
          </section>

          <section>
            <h2 className="comic-font text-2xl text-coral mb-2">4. Garantías</h2>
            <p>Todos nuestros productos cuentan con garantía por defectos de fábrica. No se cubren daños por mal uso, desgaste natural, golpes o variaciones de tensión eléctrica.</p>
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