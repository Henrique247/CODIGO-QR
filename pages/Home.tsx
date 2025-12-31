import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, FileCheck, ScanLine, Shield } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600 mb-6">
          <span>🇦🇴 Tecnologia 100% Angolana</span>
          <span className="h-3 w-px bg-slate-300"></span>
          <span className="text-indigo-600">TECHSTAR By CCTL</span>
        </div>
        
        <div className="bg-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Shield className="text-indigo-600" size={40} />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
          Segurança e Autenticidade
          <br />
          <span className="text-indigo-600">Sem Banco de Dados</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Sistema de emissão e validação de credenciais offline. 
          Gere crachás e certificados assinados criptograficamente e valide-os instantaneamente via QR Code.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        
        {/* Card 1 */}
        <Link to="/issue-badge" className="group">
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 hover:shadow-xl transition-all duration-300 h-full flex flex-col items-center text-center">
            <div className="bg-blue-50 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
              <BadgeCheck className="text-blue-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Emitir Crachá</h3>
            <p className="text-slate-500">Crie identificações funcionais seguras com assinatura digital.</p>
          </div>
        </Link>

        {/* Card 2 */}
        <Link to="/issue-certificate" className="group">
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 hover:shadow-xl transition-all duration-300 h-full flex flex-col items-center text-center">
            <div className="bg-amber-50 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
              <FileCheck className="text-amber-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Emitir Certificado</h3>
            <p className="text-slate-500">Gere certificados de conclusão de curso à prova de falsificação.</p>
          </div>
        </Link>

        {/* Card 3 */}
        <Link to="/validate" className="group">
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8 hover:shadow-xl transition-all duration-300 h-full flex flex-col items-center text-center">
            <div className="bg-green-50 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
              <ScanLine className="text-green-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Validar Credencial</h3>
            <p className="text-slate-500">Verifique a autenticidade de qualquer documento emitido pelo sistema.</p>
          </div>
        </Link>
      </div>

      <div className="mt-16 text-center text-slate-400 text-sm">
        <p>🔒 As chaves criptográficas são processadas localmente no seu navegador.</p>
      </div>
    </div>
  );
};

export default Home;