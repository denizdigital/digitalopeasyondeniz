"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  // Scroll durumunu dinle
  useEffect(() => {
    const toggleVisibility = () => {
      // 300px aşağı inince buton görünür
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  // En tepeye yumuşakça çık
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0, rotate: 180 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0, rotate: 180 }}
          whileHover={{ scale: 1.15, y: -5 }}
          whileTap={{ scale: 0.9 }}
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-[999] p-4 rounded-full 
                     bg-ddo-accent text-black 
                     shadow-[0_0_20px_rgba(45,212,191,0.6)] 
                     hover:shadow-[0_0_40px_rgba(45,212,191,0.9)] 
                     hover:bg-white transition-all duration-300 group"
        >
          {/* Yukarı Ok İkonu */}
          <ArrowUp 
            size={24} 
            strokeWidth={3} 
            className="group-hover:text-black transition-colors duration-300" 
          />
          
          {/* İçten Parlama Efekti */}
          <div className="absolute inset-0 rounded-full bg-white blur-md opacity-30 group-hover:opacity-60 pointer-events-none" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}