import './globals.css'
import Header from '@/components/Header' // Corregido: ahora se llama Header
import { Toaster } from 'react-hot-toast'
import Link from 'next/link' 

export const metadata = {
  title: 'Enzo House | Tu tienda de tecnología',
  description: 'Catálogo de productos de alta gama y precios heroicos.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bangers&family=Nunito:wght@600;800;900&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      {/* Fondo con textura sutil estilo cómic (opcional, o un color sólido suave) */}
      <body className="flex flex-col min-h-screen pb-16 md:pb-0 bg-lavanda/20 text-azul selection:bg-turquesa selection:text-white">
        <Header />
        
        <main className="flex-grow w-full mx-auto pb-12">
          {children}
        </main>

        <footer className="bg-azul text-white pt-16 pb-8 border-t-8 border-turquesa mt-auto relative overflow-hidden">
          {/* Detalles visuales de fondo en el footer */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-5 pointer-events-none">
            <i className="fa-solid fa-bolt text-[300px] absolute -top-10 -left-10 text-white transform -rotate-12"></i>
            <i className="fa-solid fa-headphones text-[300px] absolute -bottom-20 -right-10 text-white transform rotate-12"></i>
          </div>

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left mb-12">
              
              {/* Bloque 1: Marca */}
              <div className="flex flex-col items-center md:items-start">
                <Link href="/" className="flex items-center gap-2 mb-4 group">
                  <i className="fa-solid fa-house text-2xl text-turquesa group-hover:scale-110 transition-transform"></i>
                  <span className="comic-font text-4xl tracking-wider text-crema group-hover:text-white transition-colors">ENZO HOUSE</span>
                </Link>
                <p className="text-crema/80 font-bold mb-6 max-w-sm">
                  Tu universo tecnológico en Mendoza. Equipos de alta gama, asesoramiento personalizado y entregas rápidas.
                </p>
                <a href="https://instagram.com/tienda.enzohouse" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-rosa text-azul comic-btn px-6 py-2 hover:bg-turquesa hover:text-white transition-colors shadow-[4px_4px_0px_0px_#202B65]">
                    <i className="fa-brands fa-instagram text-2xl"></i>
                    <span className="font-black tracking-wider">Seguinos</span>
                </a>
              </div>

              {/* Bloque 2: Navegación Rápida */}
              <div className="flex flex-col items-center md:items-start">
                <h4 className="comic-font text-2xl text-turquesa mb-4">Atajos Heroicos</h4>
                <nav className="flex flex-col gap-3 font-bold text-crema/90">
                  <Link href="/" className="hover:text-turquesa transition-colors w-fit flex items-center gap-2"><i className="fa-solid fa-caret-right text-turquesa/50"></i> Inicio</Link>
                  <Link href="/productos" className="hover:text-turquesa transition-colors w-fit flex items-center gap-2"><i className="fa-solid fa-caret-right text-turquesa/50"></i> Catálogo de Productos</Link>
                  <Link href="/carrito" className="hover:text-turquesa transition-colors w-fit flex items-center gap-2"><i className="fa-solid fa-caret-right text-turquesa/50"></i> Mi Carrito</Link>
                </nav>
              </div>

              {/* Bloque 3: Contacto / Info */}
              <div className="flex flex-col items-center md:items-start">
                 <h4 className="comic-font text-2xl text-turquesa mb-4">Información</h4>
                 <ul className="flex flex-col gap-3 font-bold text-crema/90">
                   <li className="flex items-center gap-2 justify-center md:justify-start"><i className="fa-solid fa-location-dot text-coral w-5"></i> Mendoza, Argentina</li>
                   <li className="flex items-center gap-2 justify-center md:justify-start"><i className="fa-solid fa-clock text-rosa w-5"></i> Retiros en 48hs hábiles</li>
                   <li className="flex items-center gap-2 justify-center md:justify-start"><i className="fa-solid fa-shield-halved text-verde w-5"></i> Pagos Seguros</li>
                 </ul>
              </div>
            </div>
            
            {/* Enlaces Legales y Copyright */}
            <div className="w-full border-t-2 border-turquesa/30 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-bold">
              <p className="text-crema/60">
                &copy; {new Date().getFullYear()} Enzo House. Todos los derechos reservados.
              </p>
              <div className="flex flex-wrap justify-center gap-6">
                <Link href="/terminos" className="text-crema/60 hover:text-turquesa transition-colors">Términos y Condiciones</Link>
                <Link href="/privacidad" className="text-crema/60 hover:text-turquesa transition-colors">Políticas de Privacidad</Link>
              </div>
            </div>

          </div>
        </footer>

        {/* CONFIGURACIÓN DEL TOAST ESTILO CÓMIC */}
        <Toaster 
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              border: '3px solid #202B65',
              borderRadius: '0px', 
              background: '#fff',
              color: '#202B65',
              fontWeight: '900',
              boxShadow: '4px 4px 0px 0px #202B65', 
              fontFamily: 'system-ui, sans-serif',
            },
            success: {
              iconTheme: {
                primary: '#10B981', 
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444', 
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  );
}