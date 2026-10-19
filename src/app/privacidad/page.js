import Link from "next/link";

export default function Privacidad() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 bg-[#FFFFFF] text-[#0D0D0D] min-h-screen">
      <div className="tech-panel p-8 md:p-12">
        <h1 className="text-3xl md:text-5xl font-black text-[#0D0D0D] mb-8 uppercase tracking-tight border-b-2 border-[#0D0D0D] pb-4">
          POLÍTICAS DE PRIVACIDAD
        </h1>
        
        <div className="space-y-8 font-bold text-sm md:text-base leading-relaxed uppercase">
          <section className="border-b-2 border-[#0D0D0D]/10 pb-6">
            <h2 className="text-xl md:text-2xl font-black text-[#0D0D0D] mb-3">1. RECOPILACIÓN DE DATOS</h2>
            <p className="font-semibold text-[#0D0D0D]/80">
              EN ENZO HOUSE SOLICITAMOS INFORMACIÓN PERSONAL (NOMBRE, APELLIDO Y DNI) CON EL ÚNICO FIN DE PROCESAR, FACTURAR Y COORDINAR LA ENTREGA DE TUS PEDIDOS. ESTOS DATOS SE SOLICITAN AL MOMENTO DE ENVIAR EL CARRITO DE COMPRAS A TRAVÉS DE NUESTRAS VÍAS DE ATENCIÓN.
            </p>
          </section>

          <section className="pb-4">
            <h2 className="text-xl md:text-2xl font-black text-[#0D0D0D] mb-3">2. USO DE LA INFORMACIÓN</h2>
            <p className="font-semibold text-[#0D0D0D]/80">
              TUS DATOS PERSONALES SON UTILIZADOS EXCLUSIVAMENTE PARA LA GESTIÓN OPERATIVA DE TUS COMPRAS. NO VENDEMOS, ALQUILAMOS NI COMPARTIMOS TU INFORMACIÓN CON TERCEROS CON FINES PUBLICITARIOS. LA COMUNICACIÓN OFICIAL SE REALIZARÁ ÚNICAMENTE A TRAVÉS DE NUESTRO NÚMERO DE WHATSAPP OFICIAL.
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