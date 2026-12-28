import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router';

const logoImage = '/src/assets/253af6d2a725feb398d567f4dbe3fe2910023856.png';
export default function PageLoader() {
  const location = useLocation();
  const [visible, setVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    setVisible(true);
    setIsExiting(false);

    // Déclenche la transition de sortie (fondu) à 600ms
    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
    }, 600);

    // Supprime complètement le loader après 1000ms
    const destroyTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1000);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(destroyTimer);
    };
  }, [location.pathname]);

  if (!visible) return null;

  return (
    <>
      {/* Styles CSS injectés localement pour gérer le slide-in */}
      <style>{`
        @keyframes customSlideIn {
          0% {
            transform: translateY(40px) scale(0.92);
            opacity: 0;
            filter: blur(12px);
          }
          100% {
            transform: translateY(0) scale(1);
            opacity: 1;
            filter: blur(0px);
          }
        }
        .animate-futuristic-in {
          animation: customSlideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* Container Principal : 
        - FOND TRANSPARENT (bg-black/10 pour assombrir un chouïa)
        - BACKDROP BLUR TOTAL (Floute ton vrai site derrière dès le départ)
      */}
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/15 transition-all ease-in-out"
        style={{
          transitionDuration: '400ms',
          opacity: isExiting ? 0 : 1,
          backdropFilter: isExiting ? 'blur(0px)' : 'blur(24px)', // Flou intense au début, redevient net à la sortie
          WebkitBackdropFilter: isExiting ? 'blur(0px)' : 'blur(24px)', // Support Safari
          pointerEvents: isExiting ? 'none' : 'auto',
        }}
      >
        {/* Conteneur de l'interface avec l'effet Slide-in (Glissement + Netteté progressive) */}
        <div className="relative flex flex-col items-center animate-futuristic-in">
          
          {/* Halo lumineux bleu futuriste pour faire ressortir le logo sur n'importe quel arrière-plan */}
          <div className="absolute -inset-16 rounded-full bg-[#2E5AAC]/25 blur-3xl animate-pulse" style={{ animationDuration: '2.5s' }} />

          {/* Cercle de chargement high-tech */}
          <div className="relative w-32 h-32 rounded-full border border-white/20 flex items-center justify-center backdrop-blur-md bg-black/20 shadow-2xl">
            {/* Ligne rotative principale */}
            <div 
              className="absolute inset-0 rounded-full border-t-2 border-r-2 border-[#2E5AAC]" 
              style={{ animation: 'spin 0.8s linear infinite' }} 
            />
            {/* Contre-rotation interne */}
            <div 
              className="absolute inset-2 rounded-full border-b border-l border-white/30" 
              style={{ animation: 'spin 2s linear infinite', animationDirection: 'reverse' }} 
            />
            
            {/* Logo */}
            <img src={logoImage} alt="CERIMME" className="w-16 h-16 object-contain relative z-10" />
          </div>

          {/* Texte de chargement épuré avec ombre pour rester lisible sur tout fond */}
          <div 
            className="mt-6 text-white text-xs font-medium tracking-[0.5em] uppercase flex items-center"
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}
          >
            Chargement
            <span className="ml-1 animate-pulse">...</span>
          </div>
        </div>
      </div>
    </>
  );
}