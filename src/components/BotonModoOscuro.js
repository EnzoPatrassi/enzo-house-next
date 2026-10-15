"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function BotonModoOscuro() {
  const [tema, setTema] = useState("light");
  const [montado, setMontado] = useState(false); // Para evitar errores de hidratación en Next.js

  useEffect(() => {
    setMontado(true);
    // Verificamos qué tema tenía guardado el usuario
    if (localStorage.getItem("theme") === "dark") {
      document.documentElement.classList.add("dark");
      setTema("dark");
    }
  }, []);

  const cambiarTema = () => {
    if (tema === "light") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setTema("dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setTema("light");
    }
  };

  if (!montado) return null; // Evita que el botón parpadee al cargar

  return (
    <motion.button
      whileTap={{ scale: 0.8, rotate: 90 }}
      onClick={cambiarTema}
      className="w-10 h-10 flex items-center justify-center rounded-full bg-crema dark:bg-gray-800 text-azul dark:text-yellow-400 border-2 border-azul dark:border-yellow-400 shadow-[2px_2px_0px_0px_#202B65] dark:shadow-[2px_2px_0px_0px_#FBBF24] transition-all"
    >
      {tema === "light" ? (
        <i className="fa-solid fa-moon text-lg"></i>
      ) : (
        <i className="fa-solid fa-sun text-lg"></i>
      )}
    </motion.button>
  );
}