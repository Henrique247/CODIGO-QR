import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Menu, X, Home, BadgeCheck, FileCheck, ScanLine } from 'lucide-react';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path ? 'text-indigo-600 font-semibold' : 'text-slate-600 hover:text-indigo-600';

  const NavLinks = () => (
    <>
      <Link to="/" className={isActive('/')} onClick={() => setIsMenuOpen(false)}>
        <span className="flex items-center gap-2"><Home size={18} /> Início</span>
      </Link>
      <Link to="/issue-badge" className={isActive('/issue-badge')} onClick={() => setIsMenuOpen(false)}>
        <span className="flex items-center gap-2"><BadgeCheck size={18} /> Emitir Crachá</span>
      </Link>
      <Link to="/issue-certificate" className={isActive('/issue-certificate')} onClick={() => setIsMenuOpen(false)}>
        <span className="flex items-center gap-2"><FileCheck size={18} /> Emitir Certificado</span>
      </Link>
      <Link to="/validate" className={isActive('/validate')} onClick={() => setIsMenuOpen(false)}>
        <span className="flex items-center gap-2"><ScanLine size={18} /> Validar</span>
      </Link>
    </>
  );

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck className="text-indigo-600" size={32} />
            <span className="font-bold text-xl text-slate-800">CertificaSafe</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex gap-8">
            <NavLinks />
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-slate-600"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 p-4 space-y-4 flex flex-col shadow-lg">
          <NavLinks />
        </div>
      )}
    </header>
  );
};

export default Header;