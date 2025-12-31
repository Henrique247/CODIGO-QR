import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import IssueBadge from './pages/IssueBadge';
import IssueCertificate from './pages/IssueCertificate';
import Validate from './pages/Validate';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        <Header />
        <main className="container mx-auto pb-12">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/issue-badge" element={<IssueBadge />} />
            <Route path="/issue-certificate" element={<IssueCertificate />} />
            <Route path="/validate" element={<Validate />} />
          </Routes>
        </main>
        
        <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <p className="font-semibold text-slate-700">&copy; {new Date().getFullYear()} CertificaSafe</p>
            <div className="mt-2 flex flex-col items-center justify-center gap-1 text-sm text-slate-500">
              <p>Sistema 100% Angolano 🇦🇴</p>
              <p>
                Desenvolvido pela <span className="font-bold text-indigo-700">TECHSTAR By CCTL</span>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;