import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col w-full items-center">
      {/* HERO SECTION (Viñeta Principal) */}
      <header className="max-w-4xl mx-auto mt-12 mb-16 px-4 w-full">
          <div className="comic-panel bg-white text-center py-16 px-6 relative overflow-hidden">
              <h2 className="comic-font text-5xl md:text-7xl mb-6 text-azul mt-6">
                  Tu nueva tecnología<br/>en un solo universo
              </h2>
              <p className="text-xl font-black text-azul/80 mb-10">Equipos de alta gama. Precios heroicos.</p>
              
              <Link href="/productos" className="inline-block bg-turquesa text-white comic-btn text-2xl px-10 py-4 hover:bg-[#1CA8A8]">
                  Entrar al Catálogo
              </Link>
          </div>
      </header>

      {/* BENEFICIOS (Paneles secundarios actualizados) */}
      <section className="max-w-6xl mx-auto px-4 py-8 mb-16 w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="comic-panel p-8 text-center">
                  <i className="fa-solid fa-headphones text-4xl text-turquesa mb-4 drop-shadow-[2px_2px_0px_#202B65]"></i>
                  <h3 className="comic-font text-3xl mb-2 text-azul">Asesoramiento</h3>
                  <p className="font-bold text-azul/70 text-sm">Te ayudamos a elegir el equipo perfecto según tus necesidades y presupuesto.</p>
              </div>
              <div className="comic-panel p-8 text-center">
                  <i className="fa-solid fa-clock text-4xl text-rosa mb-4 drop-shadow-[2px_2px_0px_#202B65]"></i>
                  <h3 className="comic-font text-3xl mb-2 text-azul">Entrega en 48hs</h3>
                  <p className="font-bold text-azul/70 text-sm">Trabajamos bajo pedido. Asegurás tu producto y en 48hs hábiles está listo para retirar.</p>
              </div>
              <div className="comic-panel p-8 text-center">
                  <i className="fa-solid fa-shield-halved text-4xl text-coral mb-4 drop-shadow-[2px_2px_0px_#202B65]"></i>
                  <h3 className="comic-font text-3xl mb-2 text-azul">Compra Segura</h3>
                  <p className="font-bold text-azul/70 text-sm">Aboná por transferencia de forma segura y disfrutá de 24hs de gracia para arrepentirte.</p>
              </div>
          </div>
      </section>
    </div>
  );
}