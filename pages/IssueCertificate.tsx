import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { CertificateData, CredentialType } from '../types';
import { generateSignature, encodeToken } from '../services/cryptoService';
import { v4 as uuidv4 } from 'uuid';
import { FileCheck, RefreshCw, Award, Copy, Building2, Download } from 'lucide-react';
import AdminGuard from '../components/AdminGuard';

const IssueCertificate: React.FC = () => {
  const [formData, setFormData] = useState({
    institution: '',
    fullName: '',
    courseName: '',
    instructor: '',
    workload: ''
  });

  const [generated, setGenerated] = useState<{
    token: string;
    signature: string;
    data: CertificateData;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(async () => {
      const certData: CertificateData = {
        id: uuidv4(),
        type: CredentialType.CERTIFICATE,
        institution: formData.institution,
        fullName: formData.fullName,
        courseName: formData.courseName,
        instructor: formData.instructor,
        workload: formData.workload,
        issuedAt: Date.now()
      };

      const signature = await generateSignature(certData);
      const token = encodeToken(certData, signature);

      setGenerated({
        token,
        signature,
        data: certData
      });
      setLoading(false);
    }, 600);
  };

  const handleReset = () => {
    setGenerated(null);
    setFormData({
      institution: '',
      fullName: '',
      courseName: '',
      instructor: '',
      workload: ''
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
    const canvas = document.getElementById('cert-qr-canvas') as HTMLCanvasElement;
    if (canvas && generated) {
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `certificado-qr-${generated.data.fullName.replace(/\s+/g, '-').toLowerCase()}.png`;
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
    <AdminGuard title="Emissão de Certificado">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-3">
            <Award className="text-amber-600" /> Emissão de Certificado
          </h2>
          <p className="text-slate-500 mt-2">Gere certificados de conclusão autênticos e verificáveis.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-2">Detalhes do Curso</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Instituição de Ensino *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Building2 size={16} className="text-slate-400" />
                  </div>
                  <input 
                    required 
                    name="institution" 
                    value={formData.institution} 
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
                    placeholder="Ex: TECHSTAR Academy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Aluno *</label>
                <input 
                  required 
                  name="fullName" 
                  value={formData.fullName} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
                  placeholder="Ex: Maria Oliveira"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Curso *</label>
                <input 
                  required 
                  name="courseName" 
                  value={formData.courseName} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
                  placeholder="Ex: React Avançado"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Instrutor / Mentor</label>
                  <input 
                    required
                    name="instructor" 
                    value={formData.instructor} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
                    placeholder="Ex: Prof. Xavier"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Carga Horária</label>
                  <input 
                    required
                    name="workload" 
                    value={formData.workload} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
                    placeholder="Ex: 40h"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-4 rounded-lg shadow transition-all flex justify-center items-center mt-4"
              >
                {loading ? 'Gerando...' : 'Emitir Certificado'}
              </button>
            </form>
          </div>

          {/* Preview */}
          <div className="flex flex-col items-center">
            {!generated ? (
              <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 p-12">
                <FileCheck size={64} className="mb-4 opacity-20" />
                <p>O certificado gerado aparecerá aqui</p>
              </div>
            ) : (
              <div className="w-full space-y-6">
                {/* Digital Certificate Card */}
                <div className="bg-white rounded overflow-hidden shadow-lg border-4 border-double border-amber-200 relative p-8 text-center bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
                  <div className="border border-slate-800 p-6 h-full flex flex-col items-center justify-center">
                      <div className="mb-2">
                        <Award size={40} className="text-amber-600 mx-auto" />
                      </div>
                      
                      {/* Institution Name */}
                      <div className="mb-4 text-amber-800 font-bold uppercase tracking-widest text-sm">
                        {generated.data.institution}
                      </div>

                      <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2 uppercase tracking-wider">Certificado</h2>
                      <p className="text-slate-600 italic mb-6">Conferido a</p>
                      
                      <h3 className="text-2xl font-bold text-slate-800 border-b-2 border-slate-300 pb-2 mb-6 px-4 inline-block min-w-[200px]">
                        {generated.data.fullName}
                      </h3>
                      
                      <p className="text-slate-700 mb-1">Pela conclusão do curso de</p>
                      <p className="text-xl font-bold text-amber-700 mb-4">{generated.data.courseName}</p>
                      
                      <div className="flex justify-center gap-8 text-sm text-slate-600 mb-6">
                        <div>
                          <span className="font-bold block text-slate-800">Carga Horária</span>
                          {generated.data.workload}
                        </div>
                        <div>
                          <span className="font-bold block text-slate-800">Instrutor</span>
                          {generated.data.instructor}
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full mt-4">
                        <div className="text-left text-xs text-slate-400">
                          <p>Emitido em: {new Date(generated.data.issuedAt).toLocaleDateString()}</p>
                          <p className="font-mono mt-1">ID: {generated.data.id.slice(0,6)}</p>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <div className="bg-white p-1 shadow-sm">
                            <QRCodeCanvas 
                              id="cert-qr-canvas"
                              value={validationUrl} 
                              size={80} 
                              level="L" /* Low error correction allows for denser data */
                              includeMargin={true}
                            />
                          </div>
                          <button 
                            onClick={handleDownloadQr}
                            className="text-[10px] text-amber-700 hover:text-amber-900 font-semibold flex items-center gap-1"
                          >
                            <Download size={10} /> Baixar
                          </button>
                        </div>
                      </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold text-slate-700">Token Digital</h4>
                    <button 
                      onClick={handleCopyToken}
                      className="text-amber-600 hover:text-amber-800 text-xs flex items-center gap-1"
                    >
                      {copyFeedback ? 'Copiado!' : <><Copy size={12} /> Copiar</>}
                    </button>
                  </div>
                  <div className="bg-slate-100 p-3 rounded font-mono text-[10px] break-all text-slate-600 mb-4 h-24 overflow-y-auto border border-slate-200">
                      {generated.token}
                  </div>
                  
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

export default IssueCertificate;