import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { BadgeData, CredentialType } from '../types';
import { generateSignature, encodeToken } from '../services/cryptoService';
import { v4 as uuidv4 } from 'uuid';
import { Download, RefreshCw, BadgeCheck, Copy } from 'lucide-react';
import AdminGuard from '../components/AdminGuard';

const IssueBadge: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    role: '',
    department: '',
    phone: '',
    location: '',
    externalLink: ''
  });

  const [generated, setGenerated] = useState<{
    token: string;
    signature: string;
    data: BadgeData;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate small delay for UX
    setTimeout(async () => {
      const badgeData: BadgeData = {
        id: uuidv4(),
        type: CredentialType.BADGE,
        fullName: formData.fullName,
        role: formData.role,
        department: formData.department,
        phone: formData.phone,
        location: formData.location,
        externalLink: formData.externalLink,
        issuedAt: Date.now()
      };

      const signature = await generateSignature(badgeData);
      const token = encodeToken(badgeData, signature);

      setGenerated({
        token,
        signature,
        data: badgeData
      });
      setLoading(false);
    }, 600);
  };

  const handleReset = () => {
    setGenerated(null);
    setFormData({
      fullName: '',
      role: '',
      department: '',
      phone: '',
      location: '',
      externalLink: ''
    });
  };

  const handleCopyToken = () => {
    if (generated) {
      navigator.clipboard.writeText(generated.token);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    }
  };

  const handleDownloadQr = () => {
    const canvas = document.getElementById('badge-qr-canvas') as HTMLCanvasElement;
    if (canvas && generated) {
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `cracha-qr-${generated.data.fullName.replace(/\s+/g, '-').toLowerCase()}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  // ROBUST URL GENERATION FIX:
  // Uses href.split('#')[0] to get the absolute base URL regardless of protocol (file://, http://, etc)
  const getBaseUrl = () => {
    const url = window.location.href.split('#')[0];
    return url.endsWith('/') ? url : url + '/';
  };

  const validationUrl = generated ? `${getBaseUrl()}#/validate?token=${encodeURIComponent(generated.token)}` : '';

  return (
    <AdminGuard title="Emissão de Crachá">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-3">
            <BadgeCheck className="text-blue-600" /> Emissão de Crachá
          </h2>
          <p className="text-slate-500 mt-2">Preencha os dados para gerar um crachá assinado digitalmente.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">Dados do Colaborador</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo *</label>
                <input 
                  required 
                  name="fullName" 
                  value={formData.fullName} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Ex: João Silva"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cargo / Função</label>
                  <input 
                    name="role" 
                    value={formData.role} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Ex: Desenvolvedor"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Departamento *</label>
                  <input 
                    required
                    name="department" 
                    value={formData.department} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Ex: TI"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
                  <input 
                    name="phone" 
                    value={formData.phone} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="(00) 00000-0000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Localização *</label>
                  <input 
                    required
                    name="location" 
                    value={formData.location} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Ex: São Paulo - SP"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Link Externo (Opcional)</label>
                <input 
                  name="externalLink" 
                  value={formData.externalLink} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg shadow transition-all flex justify-center items-center mt-4"
              >
                {loading ? 'Gerando...' : 'Emitir Credencial'}
              </button>
            </form>
          </div>

          {/* Preview Section */}
          <div className="flex flex-col items-center">
            {!generated ? (
              <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 p-12">
                <BadgeCheck size={64} className="mb-4 opacity-20" />
                <p>O crachá gerado aparecerá aqui</p>
              </div>
            ) : (
              <div className="w-full space-y-6">
                {/* Digital Badge Card */}
                <div className="bg-white rounded-xl overflow-hidden shadow-lg border border-slate-200 relative">
                  <div className="bg-blue-600 h-24 w-full absolute top-0 left-0"></div>
                  <div className="pt-8 px-8 pb-8 relative z-10 flex flex-col items-center text-center">
                      <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-md flex items-center justify-center mb-4 text-3xl font-bold text-blue-600">
                        {generated.data.fullName.charAt(0)}
                      </div>
                      <h2 className="text-2xl font-bold text-slate-800">{generated.data.fullName}</h2>
                      <p className="text-blue-600 font-medium">{generated.data.role || 'Colaborador'}</p>
                      <p className="text-slate-500 text-sm mt-1">{generated.data.department}</p>
                      
                      <div className="mt-6 w-full border-t border-slate-100 pt-6 flex flex-col items-center gap-4">
                        <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-100 flex flex-col items-center">
                          <QRCodeCanvas 
                            id="badge-qr-canvas"
                            value={validationUrl} 
                            size={120} 
                            level="L" 
                            includeMargin={true}
                          />
                        </div>
                        <button 
                          onClick={handleDownloadQr}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                        >
                          <Download size={14} /> Baixar QR Code
                        </button>
                        <div className="text-xs text-slate-400 break-all font-mono">
                          ID: {generated.data.id.slice(0, 8)}...
                        </div>
                      </div>
                  </div>
                  <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                    <span>CertificaSafe Validated</span>
                    <span>{new Date(generated.data.issuedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold text-slate-700">Token Digital</h4>
                    <button 
                      onClick={handleCopyToken}
                      className="text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1"
                    >
                      {copyFeedback ? 'Copiado!' : <><Copy size={12} /> Copiar</>}
                    </button>
                  </div>
                  <div className="bg-slate-100 p-3 rounded font-mono text-[10px] break-all text-slate-600 mb-4 h-24 overflow-y-auto border border-slate-200">
                      {generated.token}
                  </div>
                  <p className="text-xs text-slate-400 mb-4 text-center">
                    Este token contém todos os dados e a assinatura.
                  </p>
                  
                  <button 
                    onClick={handleReset}
                    className="w-full flex items-center justify-center gap-2 text-slate-600 hover:text-slate-800 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <RefreshCw size={16} /> Emitir Novo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminGuard>
  );
};

export default IssueBadge;