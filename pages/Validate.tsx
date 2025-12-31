import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { verifySignature, decodeToken } from '../services/cryptoService';
import { CredentialPayload, CredentialType } from '../types';
import { CheckCircle, XCircle, ScanLine, Loader2, ArrowRight, Camera, StopCircle, AlertCircle } from 'lucide-react';
import { Html5Qrcode } from "html5-qrcode";

const Validate: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [inputToken, setInputToken] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Scanner States
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const [result, setResult] = useState<{
    valid: boolean;
    data: CredentialPayload | null;
    error?: string;
  } | null>(null);

  // Check URL params on mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tokenFromUrl = params.get('token');
    
    if (tokenFromUrl) {
      setInputToken(tokenFromUrl);
      validateToken(tokenFromUrl);
    }

    // Cleanup scanner on unmount
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, [location.search]);

  const validateToken = async (token: string) => {
    setLoading(true);
    setResult(null);
    setCameraError(null);

    // UX Delay simulation
    setTimeout(async () => {
      try {
        const decoded = decodeToken(token);
        
        if (!decoded) {
          setResult({ valid: false, data: null, error: "Formato de código inválido ou corrompido." });
          setLoading(false);
          return;
        }

        const isValid = await verifySignature(decoded.data, decoded.signature);

        if (isValid) {
          setResult({ valid: true, data: decoded.data });
        } else {
          setResult({ valid: false, data: decoded.data, error: "Assinatura criptográfica não confere. O documento pode ter sido alterado." });
        }

      } catch (e) {
        setResult({ valid: false, data: null, error: "Erro interno na validação." });
      } finally {
        setLoading(false);
      }
    }, 800);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputToken.trim()) return;
    // Update URL to allow sharing of the validation result
    navigate(`/validate?token=${encodeURIComponent(inputToken)}`);
  };

  // --- Camera Scanning Logic ---

  const startScanning = async () => {
    setCameraError(null);
    setIsScanning(true);
    setResult(null); // Clear previous results

    // Give the DOM time to render the 'reader' div
    setTimeout(async () => {
      try {
        const scanner = new Html5Qrcode("reader");
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" }, // Prefer back camera
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0
          },
          (decodedText) => {
            // Success Callback
            handleScanSuccess(decodedText);
          },
          (errorMessage) => {
            // Error Callback (scanning... nothing found yet)
            // console.log(errorMessage);
          }
        );
      } catch (err) {
        console.error("Error starting camera", err);
        setCameraError("Não foi possível acessar a câmera. Verifique as permissões.");
        setIsScanning(false);
      }
    }, 100);
  };

  const stopScanning = async () => {
    if (scannerRef.current && isScanning) {
        try {
            await scannerRef.current.stop();
            scannerRef.current.clear();
        } catch (e) {
            console.error("Failed to stop scanner", e);
        }
    }
    setIsScanning(false);
  };

  const handleScanSuccess = async (decodedText: string) => {
    await stopScanning();
    
    // Logic to extract token if it's a full URL
    let token = decodedText;
    
    // Simple check if it looks like a URL
    if (decodedText.includes('token=')) {
      try {
        // Handle hash based routing urls or query params
        const urlParts = decodedText.split('token=');
        if (urlParts.length > 1) {
            // Get everything after token= until the next & or end of string
            token = urlParts[1].split('&')[0];
            // Decode URI component just in case
            token = decodeURIComponent(token);
        }
      } catch (e) {
        console.warn("Failed to parse URL, using raw text");
      }
    }

    setInputToken(token);
    navigate(`/validate?token=${encodeURIComponent(token)}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-3">
          <ScanLine className="text-indigo-600" /> Validação de Credencial
        </h2>
        <p className="text-slate-500 mt-2">
          Insira o código completo (Token) ou escaneie o QR Code para verificar a autenticidade.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center mb-6">
        {!isScanning ? (
           <button
             onClick={startScanning}
             className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-full shadow-lg transition-transform hover:scale-105"
           >
             <Camera size={20} />
             Escanear QR Code
           </button>
        ) : (
          <button
            onClick={stopScanning}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-full shadow-lg transition-transform hover:scale-105"
          >
            <StopCircle size={20} />
            Parar Câmera
          </button>
        )}
      </div>

      {/* Camera Error Message */}
      {cameraError && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 max-w-md mx-auto">
            <AlertCircle size={20} />
            <span className="text-sm">{cameraError}</span>
        </div>
      )}

      {/* Scanner Container */}
      {isScanning && (
        <div className="mb-8 max-w-md mx-auto overflow-hidden rounded-xl border-2 border-indigo-500 shadow-xl bg-black relative">
            <div id="reader" className="w-full h-full"></div>
            <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-1 rounded text-xs animate-pulse pointer-events-none">
                Procurando QR Code...
            </div>
        </div>
      )}

      {/* Input Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
        <form onSubmit={handleManualSubmit} className="relative">
          <textarea
            value={inputToken}
            onChange={(e) => setInputToken(e.target.value)}
            placeholder="Cole o código do token aqui caso não consiga escanear..."
            className="w-full h-24 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors pr-12 text-xs font-mono resize-none"
          />
          <button 
            type="submit"
            disabled={loading || !inputToken}
            className="absolute bottom-4 right-4 bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-full shadow-md disabled:opacity-50 transition-all"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <ArrowRight size={20} />}
          </button>
        </form>
      </div>

      {/* Result Section */}
      {result && (
        <div className={`rounded-xl border-2 overflow-hidden shadow-lg animate-fade-in ${result.valid ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
          
          {/* Header */}
          <div className={`p-6 text-center ${result.valid ? 'bg-green-100' : 'bg-red-100'}`}>
            {result.valid ? (
              <>
                <CheckCircle className="mx-auto text-green-600 mb-3" size={64} />
                <h3 className="text-2xl font-bold text-green-800">CREDENCIAL VÁLIDA</h3>
                <p className="text-green-700">A assinatura digital foi verificada e está autêntica.</p>
              </>
            ) : (
              <>
                <XCircle className="mx-auto text-red-600 mb-3" size={64} />
                <h3 className="text-2xl font-bold text-red-800">CREDENCIAL INVÁLIDA</h3>
                <p className="text-red-700">{result.error || "Não foi possível verificar a autenticidade."}</p>
              </>
            )}
          </div>

          {/* Data Display */}
          {result.data && (
            <div className="bg-white p-6">
              <h4 className="text-sm uppercase tracking-wide text-slate-500 font-bold mb-4 border-b pb-2">
                Dados da Credencial ({result.data.type === CredentialType.BADGE ? 'Crachá' : 'Certificado'})
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                <div>
                  <label className="text-xs text-slate-400 font-medium">Nome Completo</label>
                  <p className="text-lg font-semibold text-slate-800">{result.data.fullName}</p>
                </div>

                {result.data.type === CredentialType.BADGE && (
                  <>
                    <div>
                      <label className="text-xs text-slate-400 font-medium">Departamento</label>
                      <p className="text-base text-slate-800">{result.data.department}</p>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 font-medium">Cargo</label>
                      <p className="text-base text-slate-800">{result.data.role || '-'}</p>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 font-medium">Localização</label>
                      <p className="text-base text-slate-800">{result.data.location}</p>
                    </div>
                  </>
                )}

                {result.data.type === CredentialType.CERTIFICATE && (
                  <>
                    <div className="col-span-1 md:col-span-2">
                      <label className="text-xs text-slate-400 font-medium">Instituição</label>
                      <p className="text-base font-bold text-amber-700">{result.data.institution}</p>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 font-medium">Curso</label>
                      <p className="text-base font-medium text-slate-800">{result.data.courseName}</p>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 font-medium">Instrutor</label>
                      <p className="text-base text-slate-800">{result.data.instructor}</p>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 font-medium">Carga Horária</label>
                      <p className="text-base text-slate-800">{result.data.workload}</p>
                    </div>
                  </>
                )}
                
                <div className="col-span-1 md:col-span-2 mt-2 pt-4 border-t border-slate-100 flex justify-between items-center">
                   <div>
                     <label className="text-xs text-slate-400 font-medium">ID do Documento</label>
                     <p className="font-mono text-sm text-slate-600">{result.data.id}</p>
                   </div>
                   <div>
                     <label className="text-xs text-slate-400 font-medium block text-right">Emitido em</label>
                     <p className="text-sm text-slate-600">{new Date(result.data.issuedAt).toLocaleString()}</p>
                   </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Validate;