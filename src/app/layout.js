import './globals.css'
import Header from '@/components/Header' // Corregido: ahora se llama Header
import { Toaster } from 'react-hot-toast'
import Link from 'next/link' 

export const metadata = {
  title: 'Enzo House',
  description: 'Catálogo de productos',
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
      <body className="flex flex-col min-h-screen pb-16 md:pb-0">
        <Header />
        
        <main className="flex-grow w-full max-w-7xl mx-auto p-4 md:p-6">
          {children}
        </main>

        <footer className="bg-azul text-white py-12 border-t-8 border-turquesa mt-auto">
          <div className="max-w-7xl mx-auto px-4 flex flex-col items-center text-center">
            
            {/* Título y Redes Sociales */}
            <h3 className="comic-font text-4xl mb-2 text-crema">Enzo House</h3>
            <p className="text-crema/80 font-bold mb-6">Tu tienda de tecnología.</p>
            
            <a href="https://instagram.com/tienda.enzohouse" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-rosa text-azul comic-btn px-6 py-2 mb-10 hover:bg-turquesa hover:text-white transition">
                <i className="fa-brands fa-instagram text-2xl"></i>
                <span className="font-black tracking-wider">tienda.enzohouse</span>
            </a>
            
            {/* Enlaces Legales y Copyright */}
            <div className="w-full border-t-2 border-turquesa/30 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-crema/60 text-sm font-bold">
                &copy; {new Date().getFullYear()} Enzo House. Todos los derechos reservados.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-sm font-bold">
                <Link href="/terminos" className="text-crema hover:text-turquesa transition">Términos y Condiciones</Link>
                <Link href="/privacidad" className="text-crema hover:text-verde transition">Políticas de Privacidad</Link>
                <Link href="/arrepentimiento" className="text-crema hover:text-coral transition">Botón de Arrepentimiento</Link>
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