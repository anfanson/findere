
import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { XMarkIcon } from '@heroicons/react/24/solid';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onScan, onClose }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const scanLock = useRef(false); // Previene scansioni multiple
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Configurazione ottimizzata per EAN-13 e EAN-8 (Alimenti)
    const config = {
      fps: 15, // Aumentato FPS per lettura più rapida
      qrbox: { width: 260, height: 200 }, // Box rettangolare meglio per codici a barre
      aspectRatio: 1.0,
      showTorchButtonIfSupported: true,
      // Priorità ai formati alimentari
      formatsToSupport: [ 
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.UPC_E 
      ]
    };

    const scanner = new Html5QrcodeScanner(
      "reader",
      config,
      /* verbose= */ false
    );
    
    scannerRef.current = scanner;

    scanner.render((decodedText) => {
      if (scanLock.current) return;
      
      console.log("Codice rilevato:", decodedText); // LOG RICHIESTO
      
      // Blocca ulteriori scansioni
      scanLock.current = true;

      // FEEDBACK TATTILE (Vibrazione Web API)
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(200);
      }
      
      // Ferma la scansione e passa il codice al genitore
      scanner.clear().then(() => {
         onScan(decodedText);
      }).catch(err => {
         console.error("Errore stop scanner", err);
         onScan(decodedText); // Prova comunque a inviare il codice
      });
      
    }, (error) => {
      // Ignora errori frame-by-frame per pulizia console
    });

    setIsInitializing(false);

    return () => {
      if (scannerRef.current) {
        try {
            scannerRef.current.clear().catch(() => {}); 
        } catch (e) {
            // Ignora errori di cleanup su unmount veloce
        }
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center animate-in fade-in duration-300">
      <div className="w-full h-full relative flex flex-col justify-center bg-black">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-white bg-slate-800/50 p-2 rounded-full z-20 backdrop-blur-md border border-white/20 active:scale-95 transition-transform"
        >
          <XMarkIcon className="w-8 h-8" />
        </button>
        
        <div className="relative w-full max-w-md mx-auto px-4">
          <div className="text-white text-center mb-4 text-sm font-bold uppercase tracking-widest opacity-80">
            Scannerizza codice a barre
          </div>

          {/* Scanner Container */}
          <div id="reader" className="w-full overflow-hidden rounded-3xl bg-black border-2 border-slate-800 [&>div]:!shadow-none [&>div]:!border-none [&_video]:object-cover [&_video]:rounded-3xl"></div>
          
          {/* Overlay visivo per guidare l'utente - RETTANGOLARE per Barcode */}
          {!isInitializing && (
             <div className="absolute inset-0 pointer-events-none flex items-center justify-center pt-8">
                <div className="w-72 h-40 border-2 border-green-500/80 rounded-xl relative shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-green-400 -mt-0.5 -ml-0.5 rounded-tl-lg"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-green-400 -mt-0.5 -mr-0.5 rounded-tr-lg"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-green-400 -mb-0.5 -ml-0.5 rounded-bl-lg"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-green-400 -mb-0.5 -mr-0.5 rounded-br-lg"></div>
                    
                    {/* Linea di scansione animata */}
                    <div className="absolute left-2 right-2 top-1/2 h-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse"></div>
                </div>
             </div>
          )}
        </div>

        <p className="text-white/60 text-center mt-6 text-xs font-medium px-8">
          Inquadra il codice EAN (codice a barre) del prodotto
        </p>
      </div>
    </div>
  );
};

export default BarcodeScanner;
