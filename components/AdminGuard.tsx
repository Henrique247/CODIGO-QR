import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { ADMIN_ACCESS_KEY } from '../constants';

interface AdminGuardProps {
  children: React.ReactNode;
  title: string;
}

const AdminGuard: React.FC<AdminGuardProps> = ({ children, title }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputKey, setInputKey] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputKey === ADMIN_ACCESS_KEY) {
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setInputKey('');
    }
  };

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-slate-200 p-8">
        <div className="text-center mb-6">
          <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="text-slate-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
          <p className="text-slate-500 mt-2 text-sm">Esta área é restrita. Digite a chave de acesso para continuar.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Chave de Acesso</label>
            <input
              type="password"
              value={inputKey}
              onChange={(e) => {
                setInputKey(e.target.value);
                setError(false);
              }}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 transition-colors outline-none font-mono text-center tracking-widest ${
                error
                  ? 'border-red-300 focus:ring-red-200 focus:border-red-500 bg-red-50'
                  : 'border-slate-300 focus:ring-indigo-200 focus:border-indigo-500'
              }`}
              placeholder="••••••••••"
              autoFocus
            />
            {error && <p className="text-red-500 text-xs mt-2 font-medium text-center">Chave incorreta</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-4 rounded-lg shadow transition-all"
          >
            Acessar Área
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminGuard;