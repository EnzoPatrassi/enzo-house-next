import './globals.css'
import Header from '@/components/Header' 
import { Toaster } from 'react-hot-toast'
import Link from 'next/link' 

export const metadata = {
  title: 'ENZO HOUSE | STORE',
  description: 'Equipos de alta gama.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;800;900&display=swap" rel="stylesheet" />
        {/* REINCORPORAMOS FONT AWESOME PARA LOS ÍCONOS */}
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      
      <body className="flex flex-col min-h-screen pb-16 md:pb-0 bg-[#FFFFFF] text-[#0D0D0D] selection:bg-[#D4FF3F] selection:text-[#0D0D0D]">
        <Header />
        
        <main className="flex-grow w-full mx-auto pb-12">
          {children}
        </main>

        <footer className="bg-[#E63946] text-[#0D0D0D] pt-16 pb-8 border-t-2 border-[#0D0D0D] mt-auto">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left mb-12">
              
              <div className="flex flex-col items-center md:items-start">
                <Link href="/" className="mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-house text-2xl text-[#D4FF3F] drop-shadow-[2px_2px_0_#0D0D0D]"></i>
                  <span className="text-2xl font-black tracking-widest uppercase">ENZO HOUSE</span>
                </Link>
                <p className="font-bold mb-6 max-w-sm">
                  Tecnología en Mendoza. Audio, wearables e informática.
                </p>
                <a href="https://instagram.com/tienda.enzohouse" target="_blank" rel="noopener noreferrer" className="tech-btn px-6 py-2 text-sm flex items-center gap-2">
                    <i className="fa-brands fa-instagram text-lg"></i> tienda.enzohouse
                </a>
              </div>

              <div className="flex flex-col items-center md:items-start">
                <h4 className="text-sm font-black mb-4 uppercase tracking-widest flex items-center gap-2">
                  <i className="fa-solid fa-bars text-[#D4FF3F]"></i> Navegación
                </h4>
                <nav className="flex flex-col gap-3 font-bold">
                  <Link href="/" className="hover:underline uppercase text-sm"><i className="fa-solid fa-caret-right mr-1"></i> Inicio</Link>
                  <Link href="/productos" className="hover:underline uppercase text-sm"><i className="fa-solid fa-caret-right mr-1"></i> Catálogo</Link>
                  <Link href="/carrito" className="hover:underline uppercase text-sm"><i className="fa-solid fa-caret-right mr-1"></i> Mi Carrito</Link>
                </nav>
              </div>

              <div className="flex flex-col items-center md:items-start">
                 <h4 className="text-sm font-black mb-4 uppercase tracking-widest flex items-center gap-2">
                   <i className="fa-solid fa-circle-info text-[#D4FF3F]"></i> Información
                 </h4>
                 <ul className="flex flex-col gap-3 font-bold text-sm uppercase">
                   <li><i className="fa-solid fa-location-dot w-5 text-center"></i> Mendoza, Argentina</li>
                   <li><i className="fa-solid fa-clock w-5 text-center"></i> Retiros en 48hs hábiles</li>
                   <li><i className="fa-solid fa-shield-halved w-5 text-center"></i> Pagos Seguros</li>
                 </ul>
              </div>
            </div>
            
            <div className="w-full border-t-2 border-[#0D0D0D] pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-black uppercase tracking-widest">
              <p>
                &copy; {new Date().getFullYear()} ENZO HOUSE.
              </p>
              <div className="flex flex-wrap justify-center gap-6">
                <Link href="/terminos" className="hover:underline">Términos</Link>
                <Link href="/privacidad" className="hover:underline">Privacidad</Link>
              </div>
            </div>

          </div>
        </footer>

        <Toaster 
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              border: '2px solid #0D0D0D',
              borderRadius: '0px', 
              background: '#FFFFFF',
              color: '#0D0D0D',
              fontWeight: '900',
              boxShadow: '4px 4px 0px 0px #0D0D0D', 
              fontFamily: 'Nunito, sans-serif',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontSize: '12px'
            },
            success: { iconTheme: { primary: '#D4FF3F', secondary: '#0D0D0D' } },
            error: { iconTheme: { primary: '#E63946', secondary: '#0D0D0D' } },
          }}
        />
      </body>
    </html>
  );
}