import Link from "next/link";

export default function Terminos() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 bg-[#FFFFFF] text-[#0D0D0D] min-h-screen">
      <div className="tech-panel p-8 md:p-12">
        <h1 className="text-3xl md:text-5xl font-black text-[#0D0D0D] mb-8 uppercase tracking-tight border-b-2 border-[#0D0D0D] pb-4">
          TÉRMINOS Y CONDICIONES
        </h1>
        
        <div className="space-y-8 font-bold text-sm md:text-base leading-relaxed uppercase">
          <section className="border-b-2 border-[#0D0D0D]/10 pb-6">
            <h2 className="text-xl md:text-2xl font-black text-[#0D0D0D] mb-3">1. MODALIDAD DE COMPRA Y TIEMPOS DE ENTREGA</h2>
            <p className="font-semibold text-[#0D0D0D]/80">
              EN ENZO HOUSE TRABAJAMOS BAJO LA MODALIDAD DE VENTA POR ENCARGO. UNA VEZ QUE EL CLIENTE CONFIRMA SU PEDIDO Y REALIZA EL PAGO, EL PRODUCTO SE SOLICITA AL DEPÓSITO Y TIENE UN TIEMPO DE PREPARACIÓN DE 48 HORAS HÁBILES PARA ESTAR LISTO EN NUESTRO PUNTO DE RETIRO.
            </p>
          </section>

          <section className="pb-4">
            <h2 className="text-xl md:text-2xl font-black text-[#0D0D0D] mb-3">2. RETIRO DE PRODUCTOS</h2>
            <p className="font-semibold text-[#0D0D0D]/80">
              UNA VEZ NOTIFICADO EL CLIENTE DE QUE SU PEDIDO ESTÁ LISTO EN NUESTRO PUNTO DE ENTREGA, DISPONE DE 3 DÍAS PARA RETIRARLO. PASADO ESTE PLAZO, EL PEDIDO SE CONSIDERARÁ ABANDONADO.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t-2 border-[#0D0D0D] text-center">
          <Link href="/" className="tech-btn px-8 py-3 text-sm inline-block">
            VOLVER A LA TIENDA
          </Link>
        </div>
      </div>
    </div>
  );
}