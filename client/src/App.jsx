import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate, Navigate } from 'react-router-dom';
import { SandpackProvider, SandpackLayout, SandpackPreview } from '@codesandbox/sandpack-react';
import Editor from '@monaco-editor/react';
import { ChevronRight, Menu, X, Check } from 'lucide-react';
import { applyCatalogFilters } from './catalogFilter';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const API_BASE = '/api';

function Navbar({ user, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAdmin = user?.role === 'ADMIN';

  return (
    <header className="sticky top-3 z-50 w-full max-w-[1440px] mx-auto px-4 md:px-6">
      <nav className="relative h-12 rounded-full bg-gradient-to-r from-[#1b2138] via-[#141b2d] to-[#0b1322] border border-white/10 shadow-[0_18px_50px_-20px_rgba(25,81,252,0.65)] flex items-center justify-between gap-4 px-5">
        <div className="absolute -right-16 top-1/2 -translate-y-1/2 w-64 h-24 rounded-full bg-[#1951fc]/30 blur-3xl pointer-events-none"></div>

        <Link to="/" className="relative flex items-center gap-2.5 shrink-0">
          <img src="/favicon.svg" alt="Ustyl Logo" className="w-6 h-6" />
          <span className="font-bold text-[15px] text-white tracking-tight">Ustyl</span>
        </Link>

        <div className="relative hidden lg:flex items-center gap-1">
          <Link to="/" className="px-3.5 py-1.5 rounded-full text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">Home</Link>
          {user && !isAdmin && (
            <Link to="/dashboard" className="px-3.5 py-1.5 rounded-full text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">User Dashboard</Link>
          )}
          {isAdmin && (
            <Link to="/admin" className="px-3.5 py-1.5 rounded-full text-[13px] font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">Admin Portal</Link>
          )}
        </div>

        <div className="relative flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <span className="text-xs text-slate-400 hidden md:inline">{user.email} ({user.role})</span>
              <button onClick={onLogout} className="text-xs bg-slate-800/60 px-2.5 py-1.25 rounded-full hover:bg-slate-700/80 transition border border-white/10 text-white">Logout</button>
            </>
          ) : (
            <Link to="/login" className="text-xs bg-[#1951fc] text-white px-4 py-1.5 rounded-full hover:bg-[#3781fc] transition font-medium">Login</Link>
          )}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-1.5 text-slate-300 hover:text-white">
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <nav className="fixed top-20 left-4 right-4 glass p-4 space-y-2 lg:hidden z-40">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm font-medium text-white hover:bg-white/10 rounded-lg transition">Home</Link>
          {user && !isAdmin && <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 rounded-lg transition">User Dashboard</Link>}
          {isAdmin && <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 rounded-lg transition">Admin Portal</Link>}
          {!user && (
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm font-medium text-white bg-[#1951fc] rounded-lg transition text-center">Login</Link>
          )}
        </nav>
      )}
    </header>
  );
}

// Component preview renderers
const previewComponents = {
  'primary-button': () => (
    <div className="px-6 py-2 bg-[#1951fc] hover:bg-[#3781fc] text-white rounded-full font-medium text-sm transition shadow-lg shadow-blue-500/30">
      Click me
    </div>
  ),
  'card': () => (
    <div className="bg-[#000000]/60 border border-white/10 rounded-xl p-4 max-w-sm text-left">
      <h3 className="text-[#cbe9fd] font-bold text-sm mb-1">Card Title</h3>
      <p className="text-[#b8c7e6] text-xs leading-relaxed">A simple, reusable card container with title and body text.</p>
    </div>
  ),
  'text-input': () => (
    <div className="w-full max-w-sm">
      <label className="block text-xs font-bold uppercase tracking-widest text-[#70bffd] mb-2">Email</label>
      <input type="email" placeholder="you@example.com" disabled
        className="w-full border border-white/20 bg-black/30 p-2 rounded-lg text-xs text-white placeholder-slate-500" />
    </div>
  ),
  'status-badge': () => (
    <div className="flex gap-2">
      <span className="px-2 py-1 bg-green-500/20 text-green-300 rounded text-[9px] font-black tracking-wider uppercase border border-green-500/30">Published</span>
      <span className="px-2 py-1 bg-amber-500/20 text-amber-300 rounded text-[9px] font-black tracking-wider uppercase border border-amber-500/30">Draft</span>
    </div>
  ),
};

function SplitReveal({ text, className = '', as: Tag = 'h1' }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(ref.current.querySelectorAll('.split-word'), {
        yPercent: 120,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: ref.current, start: 'top 88%' },
      });
    }, ref);
    return () => ctx.revert();
  }, [text]);
  return (
    <Tag ref={ref} className={className}>
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom">
          <span className="split-word inline-block will-change-transform">{word}&nbsp;</span>
        </span>
      ))}
    </Tag>
  );
}

function Catalog() {
  const [components, setComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeSidebar, setActiveSidebar] = useState('Overview');
  const [activeRightNav, setActiveRightNav] = useState('All');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const gridRef = useRef(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/components`).then(r => r.json()),
      fetch(`${API_BASE}/categories`).then(r => r.json())
    ]).then(([compData, catData]) => {
      setComponents(compData.components || []);
      setCategories(catData.categories || []);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const sidebarSections = [
    { title: 'INTRODUCTION', items: ['Overview'] },
    { 
      title: 'ACTION', 
      items: [
        'Button', 'ButtonGroup', 'SplitButton', 'Checkbox', 'Chip', 
        'DropIndicator', 'Radio', 'Switch', 'Tab'
      ] 
    },
    { 
      title: 'FEEDBACK', 
      items: ['Alert', 'AlertOverlay', 'Badge', 'InlineStatus', 'Toast'] 
    }
  ];

  // Right nav shows categories, with 'All' as first option
  const rightNavItems = ['All', ...categories.map(c => c.name)];

  // Apply filters via pure function
  const visibleComps = applyCatalogFilters({ components, categories, activeSidebar, activeRightNav, sidebarSections });

  // GSAP: fade-in cards on scroll / filter change
  useEffect(() => {
    if (loading || !gridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current.querySelectorAll('.card-lift'),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.06 }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [loading, activeSidebar, activeRightNav, components]);

  if (loading) return <div className="p-12 text-center text-slate-400 animate-pulse">Loading catalog...</div>;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 pt-10 pb-6 relative">
      <div className="glow w-[500px] h-[500px] bg-[#1951fc] top-[-100px] left-[10%]"></div>
      <div className="glow w-[600px] h-[600px] bg-[#0b2cb1] top-[40%] right-[-100px]"></div>
      <div className="glow w-[400px] h-[400px] bg-[#3781fc] bottom-[-50px] left-[30%]"></div>

      <div className="relative z-10 mb-10 max-w-2xl">
        <div className="relative inline-block">
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-[1.05] overflow-hidden">
            <span className="inline-block">USTYL&nbsp;</span>
            <span className="inline-block opacity-0 filter hue-rotate-180">Component Library</span>
          </h1>
        </div>
        <p className="text-slate-400 mt-5 text-sm md:text-base leading-relaxed">
          Komponen UI modern, siap pakai. Ratusan komponen React yang telah siap dan dipercaya untuk membangun aplikasi web modern dengan cepat dan konsisten.
        </p>
      </div>

      <div className="flex gap-6 relative z-10">
        {/* Left Sidebar */}
        <aside className={`fixed lg:static top-24 left-0 z-40 w-[260px] h-[calc(100vh-120px)] lg:h-auto overflow-y-auto glass p-6 space-y-8 transition-transform duration-300 ${sidebarOpen ? 'translate-x-4' : '-translate-x-full lg:translate-x-0'}`}>
          {sidebarSections.map((section, idx) => (
            <div key={idx} className="space-y-3">
              <h3 className="text-[11px] font-bold tracking-wider text-[#70bffd] uppercase">{section.title}</h3>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = activeSidebar === item;
                  return (
                    <button 
                      key={item} 
                      onClick={() => { setActiveSidebar(item); setActiveRightNav('All'); setSidebarOpen(false); }}
                      className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm transition-all ${isActive ? 'bg-[#1951fc] text-white font-medium shadow-md shadow-blue-500/20' : 'text-slate-300 hover:text-white hover:bg-white/5'}`}
                    >
                      <span>{item}</span>
                      <ChevronRight size={14} className={isActive ? 'text-white' : 'text-slate-500'} />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Mobile Sidebar Toggle */}
        {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/50 z-30 lg:hidden"></div>}

        {/* Main Content Grid */}
        <main ref={gridRef} className="flex-1 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleComps.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400">
                {activeSidebar === 'Overview' && activeRightNav === 'All'
                  ? 'No components available'
                  : `No components in this filter`}
              </div>
            ) : (
              visibleComps.map((comp) => (
                <Link 
                  key={comp.id} 
                  to={`/component/${comp.slug}`} 
                  className="glass h-[264px] flex flex-col justify-between p-5 card-lift cursor-pointer group" 
                  tabIndex={0}
                >
                  <div className="h-[130px] bg-[#03195b]/60 rounded-xl border border-white/10 flex items-center justify-center p-4 relative overflow-hidden group-hover:border-blue-400/40 transition">
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/10 to-transparent pointer-events-none"></div>
                    {previewComponents[comp.slug] ? (
                      previewComponents[comp.slug]()
                    ) : (
                      <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    )}
                  </div>
                  <div className="mt-4">
                    <h4 className="text-[#cbe9fd] font-bold text-base group-hover:text-white transition">{comp.name}</h4>
                    <p className="text-[#b8c7e6] text-xs mt-1 leading-relaxed line-clamp-2">{comp.description || 'Modern, accessible component.'}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </main>

        {/* Right Navigation */}
        <aside className="hidden xl:block w-[200px] shrink-0">
          <div className="glass p-5 sticky top-24 space-y-2">
            <h3 className="text-[11px] font-bold tracking-wider text-[#70bffd] uppercase mb-4">On this page</h3>
            {rightNavItems.map((item) => {
              const isActive = activeRightNav === item;
              return (
                <button 
                  key={item} 
                  onClick={() => setActiveRightNav(item)}
                  className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition ${isActive ? 'text-[#70bffd] font-semibold bg-white/5 border-l-2 border-[#70bffd] pl-2.5' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Mobile Sidebar Toggle Button */}
      <button 
        onClick={() => setSidebarOpen(!sidebarOpen)} 
        className="fixed bottom-6 left-6 lg:hidden z-50 w-12 h-12 glass-pill flex items-center justify-center text-white shadow-lg shadow-blue-500/30"
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </div>
  );
}

function ComponentDetail({ auth }) {
  const { slug } = useParams();
  const [component, setComponent] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);

  // Customization values
  const [color, setColor] = useState('#1951fc');
  const [fontSize, setFontSize] = useState(14);
  const [borderRadius, setBorderRadius] = useState('12px');

  useEffect(() => {
    fetch(`${API_BASE}/components/${slug}`)
      .then(r => r.json())
      .then(data => {
        if (data.component) {
          setComponent(data.component);
          setCode(data.component.sourceCode || '');
        }
        setLoading(false);
      }).catch(() => setLoading(false));
  }, [slug]);

  const COLORS = [
    { name: 'blue', value: '#1951fc' },
    { name: 'red', value: '#ef4444' },
    { name: 'green', value: '#22c55e' },
    { name: 'purple', value: '#a855f7' },
    { name: 'black', value: '#111827' },
  ];

  const RADIUS_OPTIONS = [
    { label: 'Small', value: '8px' },
    { label: 'Medium', value: '12px' },
    { label: 'Large', value: '24px' },
  ];

  // Customization is applied to the live preview as CSS overrides — the admin's
  // sourceCode is never rewritten. ponytail: styles `button` generically; swap for
  // per-component customizationSchema (validated props) when that field is wired up.
  const overrideCss = `html, body { margin: 0; min-height: 100%; }
body { display: flex; align-items: center; justify-content: center; padding: 40px; box-sizing: border-box; background: #ffffff; }
#root { width: 100%; display: flex; align-items: center; justify-content: center; }
button { background-color: ${color} !important; font-size: ${fontSize}px !important; border-radius: ${borderRadius} !important; }`;

  if (loading) return <div className="p-12 text-center text-slate-400 animate-pulse">Loading component...</div>;
  if (!component) return <div className="p-12 text-center text-red-400 font-bold">Component Not Found</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <Link to="/" className="text-slate-400 hover:text-[#70bffd] mb-6 inline-flex items-center text-sm font-medium transition">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        Back to Catalog
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-black text-white">{component.name}</h1>
            <span className="px-2 py-0.5 bg-green-500/20 text-green-300 rounded text-[10px] font-black tracking-wider uppercase border border-green-500/30">{component.status}</span>
          </div>
          <p className="text-slate-400 max-w-2xl leading-relaxed">{component.description}</p>
        </div>
        <button
          onClick={() => {
            if (!auth) {
              alert('Silakan login terlebih dahulu untuk menyalin kode!');
              window.location.href = '/login';
              return;
            }
            navigator.clipboard.writeText(code);
            alert('Code copied!');
          }}
          className="px-4 py-2 bg-[#1951fc] text-white rounded-full hover:bg-[#3781fc] text-sm font-bold transition whitespace-nowrap shadow-md shadow-blue-500/20"
        >
          📋 Copy Code {!auth ? '(Login Required)' : ''}
        </button>
      </div>

      {/* Customization panel */}
      <div className="glass rounded-2xl p-5 mb-6 flex flex-col md:flex-row md:items-center gap-6">
        <div>
          <label className="text-xs font-bold text-[#70bffd] uppercase tracking-wider block mb-2">Button color</label>
          <div className="flex gap-3">
            {COLORS.map(c => (
              <button
                key={c.name}
                onClick={() => setColor(c.value)}
                style={{ backgroundColor: c.value }}
                className={`w-7 h-7 rounded-full transition-all ${color === c.value ? 'ring-2 ring-white ring-offset-2 ring-offset-[#03195b]' : 'hover:ring-1 hover:ring-white/50'}`}
                title={c.name}
              />
            ))}
          </div>
        </div>

        <div className="md:flex-1 md:max-w-xs">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-[#70bffd] uppercase tracking-wider">Font size</label>
            <span className="text-xs font-bold text-[#cbe9fd]">{fontSize}px</span>
          </div>
          <input
            type="range"
            min="10"
            max="48"
            step="1"
            value={fontSize}
            onChange={e => setFontSize(Number(e.target.value))}
            className="w-full h-1 bg-[#1951fc]/30 rounded-lg appearance-none cursor-pointer accent-[#1951fc]"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-[#70bffd] uppercase tracking-wider block mb-2">Border radius</label>
          <div className="flex gap-2">
            {RADIUS_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setBorderRadius(opt.value)}
                className={`px-4 py-1.5 text-xs font-bold rounded-full transition ${
                  borderRadius === opt.value
                    ? 'bg-[#1951fc] text-white shadow-md shadow-blue-500/30'
                    : 'bg-white/5 text-slate-300 border border-white/10 hover:text-white hover:border-white/20'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass overflow-hidden h-[600px] flex flex-col lg:flex-row">
        <div className="flex-1 flex flex-col border-r border-white/10">
          <div className="bg-black/40 px-4 py-3 flex justify-between items-center border-b border-white/10">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#70bffd]">Source code (from Admin)</span>
          </div>
          <div className="flex-1">
            <Editor
              height="100%"
              defaultLanguage="javascript"
              value={code}
              onChange={v => setCode(v || '')}
              theme="vs-dark"
              options={{ minimap: { enabled: false }, fontSize: 13, padding: { top: 20 }, scrollBeyondLastLine: false }}
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="bg-black/40 border-b border-white/10 px-4 py-3 flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#70bffd]">Live Preview</span>
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Live
            </span>
          </div>
          <div
            className="flex-1 min-h-0 p-5 bg-[#0a1830]"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(112,191,253,0.14) 1px, transparent 0)', backgroundSize: '22px 22px' }}
          >
            <div className="h-full w-full rounded-2xl overflow-hidden bg-white shadow-2xl shadow-black/50 ring-1 ring-white/10">
              <SandpackProvider
                template="react"
                theme="dark"
                files={{ "/App.js": code, "/styles.css": overrideCss }}
                externalResources={['https://cdn.tailwindcss.com']}
              >
                <SandpackLayout style={{ border: 'none', borderRadius: 0, height: '100%' }}>
                  <SandpackPreview style={{ height: '100%' }} showOpenInCodeSandbox={false} showRefreshButton={false} />
                </SandpackLayout>
              </SandpackProvider>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || 'Login failed');

      const isAdmin = data.user?.role === 'ADMIN';
      onLogin(data);
      navigate(isAdmin ? '/admin' : '/dashboard');
    } catch (err) {
      setError('Connection error');
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6">
      <div className="w-full max-w-md glass p-10">
        <h2 className="text-3xl font-black text-white mb-2 text-center">Login</h2>
        <p className="text-center text-slate-400 text-sm mb-8">Masuk sesuai akun Anda (Admin / User otomatis)</p>
        {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-lg text-sm mb-6 font-medium text-center border border-red-500/30">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#70bffd] mb-2">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-white/20 bg-black/30 p-3 rounded-xl focus:ring-2 focus:ring-[#70bffd] outline-none transition text-white placeholder-slate-500" 
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#70bffd] mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-white/20 bg-black/30 p-3 rounded-xl focus:ring-2 focus:ring-[#70bffd] outline-none transition text-white placeholder-slate-500" 
              required 
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-[#1951fc] text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-[#3781fc] transition-all shadow-lg shadow-blue-500/30"
          >
            Sign In
          </button>
        </form>
        <p className="text-center text-xs text-slate-500 mt-6">
          Belum punya akun? <Link to="/register" className="text-[#70bffd] hover:underline">Daftar akun baru</Link>
        </p>
      </div>
    </div>
  );
}

function Register({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) return setError('Password tidak cocok');
    if (password.length < 6) return setError('Password minimal 6 karakter');

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || 'Registration failed');

      if (data.accessToken) {
        // Konfirmasi email nonaktif: langsung masuk
        setSuccess('Registrasi berhasil! Mengarahkan ke dashboard...');
        setTimeout(() => {
          onLogin({ accessToken: data.accessToken, user: data.user });
          navigate('/dashboard');
        }, 1200);
      } else {
        // Konfirmasi email aktif: harus verifikasi lalu login
        setSuccess('Registrasi berhasil! Cek email untuk verifikasi, lalu login.');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setError('Connection error');
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6">
      <div className="w-full max-w-md glass p-10">
        <h2 className="text-3xl font-black text-white mb-2 text-center">Daftar Akun</h2>
        <p className="text-center text-slate-400 text-sm mb-8">Buat akun untuk menyalin kode komponen</p>
        {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-lg text-sm mb-6 font-medium text-center border border-red-500/30">{error}</div>}
        {success && <div className="bg-green-500/20 text-green-300 p-3 rounded-lg text-sm mb-6 font-medium text-center border border-green-500/30">{success}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#70bffd] mb-2">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-white/20 bg-black/30 p-3 rounded-xl focus:ring-2 focus:ring-[#70bffd] outline-none transition text-white placeholder-slate-500" 
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#70bffd] mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-white/20 bg-black/30 p-3 rounded-xl focus:ring-2 focus:ring-[#70bffd] outline-none transition text-white placeholder-slate-500" 
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase tracking-widest text-[#70bffd] mb-2">Konfirmasi Password</label>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full border border-white/20 bg-black/30 p-3 rounded-xl focus:ring-2 focus:ring-[#70bffd] outline-none transition text-white placeholder-slate-500" 
              required 
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-[#1951fc] text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-[#3781fc] transition-all shadow-lg shadow-blue-500/30"
          >
            Daftar
          </button>
        </form>
        <p className="text-center text-xs text-slate-500 mt-6">
          Sudah punya akun? <Link to="/login" className="text-[#70bffd] hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}

function UserDashboard({ auth }) {
  const [components, setComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/components`).then(r => r.json()),
      fetch(`${API_BASE}/categories`).then(r => r.json())
    ]).then(([compData, catData]) => {
      setComponents(compData.components || []);
      setCategories(catData.categories || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const visible = components.filter(c =>
    (activeCat === 'all' || c.categoryId === activeCat) &&
    (!search || `${c.name} ${c.description || ''}`.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto p-6 md:p-10">
        {/* Header - clean light theme, different from admin dark portal */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">User Dashboard</p>
            <h1 className="text-3xl font-black text-slate-900 mt-1">Halo, {auth?.user?.email?.split('@')[0]}</h1>
            <p className="text-slate-500 mt-1">Jelajahi komponen dan salin kode favoritmu.</p>
          </div>
          <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
              {auth?.user?.email?.[0]?.toUpperCase()}
            </div>
            <div className="text-sm">
              <div className="font-semibold text-slate-800">{auth?.user?.email}</div>
              <div className="text-slate-400 text-xs">Role: {auth?.user?.role || 'USER'}</div>
            </div>
          </div>
        </div>

        {/* Search + category filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-8 shadow-sm flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari komponen..."
            className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-slate-50"
          />
          <select
            value={activeCat}
            onChange={e => setActiveCat(e.target.value)}
            className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50"
          >
            <option value="all">Semua kategori</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 animate-pulse">Memuat komponen...</div>
        ) : visible.length === 0 ? (
          <div className="text-center py-16 text-slate-400">Komponen tidak ditemukan.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visible.map(comp => (
              <Link
                key={comp.id}
                to={`/component/${comp.slug}`}
                className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-lg transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 bg-indigo-50 px-2 py-1 rounded-full">Component</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-green-600 bg-green-50 px-2 py-1 rounded-full">{comp.status}</span>
                </div>
                <h3 className="font-bold text-slate-800 group-hover:text-indigo-600 transition">{comp.name}</h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{comp.description || 'Komponen siap pakai.'}</p>
                <div className="mt-4 text-xs font-bold text-indigo-600">Lihat &amp; Salin Kode →</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AdminPortal({ token }) {
  const [components, setComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('components');
  const [newComp, setNewComp] = useState({ name: '', slug: '', categoryId: '', description: '', status: 'DRAFT' });
  const [newCat, setNewCat] = useState({ name: '', slug: '', description: '' });
  const [editingCat, setEditingCat] = useState(null);

  const fetchData = () => {
    fetch(`${API_BASE}/admin/components`, { headers: { Authorization: `Bearer ${token}` }})
      .then(r => r.json()).then(d => setComponents(d.components || []));
    fetch(`${API_BASE}/categories`)
      .then(r => r.json()).then(d => {
        setCategories(d.categories || []);
        if (d.categories?.length) setNewComp(c => ({ ...c, categoryId: d.categories[0].id }));
      });
    fetch(`${API_BASE}/admin/stats`, { headers: { Authorization: `Bearer ${token}` }})
      .then(r => r.json()).then(d => setStats(d.stats));
  };

  useEffect(() => { fetchData(); }, [token]);

  const handleCreateComponent = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/components`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(newComp)
    });
    if (res.ok) {
      setNewComp({ name: '', slug: '', categoryId: categories[0]?.id || '', description: '', status: 'DRAFT' });
      fetchData();
    } else {
      alert((await res.json()).error || 'Failed to create component');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    await fetch(`${API_BASE}/components/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    fetchData();
  };

  const handleDeleteComponent = async (id) => {
    if (!confirm('Delete this component?')) return;
    await fetch(`${API_BASE}/components/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchData();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(newCat)
    });
    if (res.ok) {
      setNewCat({ name: '', slug: '', description: '' });
      fetchData();
    } else {
      alert((await res.json()).error || 'Failed to create category');
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/categories/${editingCat.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(editingCat)
    });
    if (res.ok) {
      setEditingCat(null);
      fetchData();
    } else {
      alert((await res.json()).error || 'Failed to update category');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) alert((await res.json()).error || 'Failed to delete category');
    else fetchData();
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-4xl font-black text-white mb-6">Admin Dashboard</h1>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="glass p-5">
            <div className="text-3xl font-black text-white">{stats.totalComponents}</div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">Total Components</div>
          </div>
          <div className="glass p-5">
            <div className="text-3xl font-black text-green-400">{stats.publishedComponents}</div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">Published</div>
          </div>
          <div className="glass p-5">
            <div className="text-3xl font-black text-amber-400">{stats.draftComponents}</div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">Drafts</div>
          </div>
          <div className="glass p-5">
            <div className="text-3xl font-black text-[#70bffd]">{stats.totalCategories}</div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">Categories</div>
          </div>
        </div>
      )}

      <div className="mb-6 flex gap-2 border-b border-white/10">
        <button 
          onClick={() => setActiveTab('components')} 
          className={`px-4 py-2 font-bold text-sm transition ${activeTab === 'components' ? 'text-[#70bffd] border-b-2 border-[#70bffd]' : 'text-slate-400 hover:text-slate-300'}`}
        >
          Components
        </button>
        <button 
          onClick={() => setActiveTab('categories')} 
          className={`px-4 py-2 font-bold text-sm transition ${activeTab === 'categories' ? 'text-[#70bffd] border-b-2 border-[#70bffd]' : 'text-slate-400 hover:text-slate-300'}`}
        >
          Categories
        </button>
      </div>

      {activeTab === 'components' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1">
            <div className="glass p-8">
              <h2 className="text-xl font-bold mb-6 text-white">Add Component</h2>
              <form onSubmit={handleCreateComponent} className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Name" 
                  value={newComp.name} 
                  onChange={e => setNewComp({ ...newComp, name: e.target.value })}
                  className="w-full border border-white/20 bg-black/30 p-3 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-[#70bffd] outline-none" 
                  required 
                />
                <input 
                  type="text" 
                  placeholder="Slug" 
                  value={newComp.slug} 
                  onChange={e => setNewComp({ ...newComp, slug: e.target.value })}
                  className="w-full border border-white/20 bg-black/30 p-3 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-[#70bffd] outline-none" 
                  required 
                />
                <select 
                  value={newComp.categoryId} 
                  onChange={e => setNewComp({ ...newComp, categoryId: e.target.value })}
                  className="w-full border border-white/20 bg-black/30 p-3 rounded-xl text-sm text-white focus:ring-2 focus:ring-[#70bffd] outline-none" 
                  required
                >
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <textarea 
                  placeholder="Description" 
                  value={newComp.description} 
                  onChange={e => setNewComp({ ...newComp, description: e.target.value })}
                  className="w-full border border-white/20 bg-black/30 p-3 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-[#70bffd] outline-none" 
                  rows="3" 
                />
                <button 
                  type="submit" 
                  className="w-full bg-[#1951fc] text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#3781fc] transition shadow-md shadow-blue-500/20"
                >
                  Create Component
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="glass overflow-hidden">
              <div className="bg-black/40 px-6 py-4 border-b border-white/10 flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#70bffd]">Inventory</span>
                <span className="text-xs font-bold text-slate-400">{components.length} Total</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-black/20 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-white/10">
                      <th className="px-6 py-4">Component</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {components.map(comp => (
                      <tr key={comp.id} className="border-b border-white/5 hover:bg-white/5 transition">
                        <td className="px-6 py-4 font-bold text-white">{comp.name}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wider uppercase ${
                            comp.status === 'PUBLISHED' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {comp.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {comp.status === 'DRAFT' ? (
                            <button onClick={() => handleUpdateStatus(comp.id, 'PUBLISHED')} className="text-[#70bffd] font-bold hover:underline text-xs">Publish</button>
                          ) : (
                            <button onClick={() => handleUpdateStatus(comp.id, 'DRAFT')} className="text-slate-400 font-bold hover:underline text-xs">Unpublish</button>
                          )}
                          <Link to={`/component/${comp.slug}`} className="text-white font-bold hover:underline text-xs">View</Link>
                          <button onClick={() => handleDeleteComponent(comp.id)} className="text-red-400 font-bold hover:underline text-xs">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-1">
            <div className="glass p-8">
              <h2 className="text-xl font-bold mb-6 text-white">{editingCat ? 'Edit Category' : 'Add Category'}</h2>
              <form onSubmit={editingCat ? handleUpdateCategory : handleCreateCategory} className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Name" 
                  value={editingCat ? editingCat.name : newCat.name}
                  onChange={e => editingCat ? setEditingCat({ ...editingCat, name: e.target.value }) : setNewCat({ ...newCat, name: e.target.value })}
                  className="w-full border border-white/20 bg-black/30 p-3 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-[#70bffd] outline-none" 
                  required 
                />
                <input 
                  type="text" 
                  placeholder="Slug" 
                  value={editingCat ? editingCat.slug : newCat.slug}
                  onChange={e => editingCat ? setEditingCat({ ...editingCat, slug: e.target.value }) : setNewCat({ ...newCat, slug: e.target.value })}
                  className="w-full border border-white/20 bg-black/30 p-3 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-[#70bffd] outline-none" 
                  required 
                />
                <textarea 
                  placeholder="Description" 
                  value={editingCat ? editingCat.description : newCat.description}
                  onChange={e => editingCat ? setEditingCat({ ...editingCat, description: e.target.value }) : setNewCat({ ...newCat, description: e.target.value })}
                  className="w-full border border-white/20 bg-black/30 p-3 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-[#70bffd] outline-none" 
                  rows="3" 
                />
                <div className="flex gap-2">
                  <button 
                    type="submit" 
                    className="flex-1 bg-[#1951fc] text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#3781fc] transition shadow-md shadow-blue-500/20"
                  >
                    {editingCat ? 'Update' : 'Create'}
                  </button>
                  {editingCat && (
                    <button 
                      type="button" 
                      onClick={() => setEditingCat(null)} 
                      className="px-4 bg-slate-700/60 text-slate-300 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-600/60 transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="glass overflow-hidden">
              <div className="bg-black/40 px-6 py-4 border-b border-white/10">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#70bffd]">Categories</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-black/20 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-white/10">
                      <th className="px-6 py-4">Name</th>
                      <th className="px-6 py-4">Slug</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {categories.map(cat => (
                      <tr key={cat.id} className="border-b border-white/5 hover:bg-white/5 transition">
                        <td className="px-6 py-4 font-bold text-white">{cat.name}</td>
                        <td className="px-6 py-4 text-slate-400">{cat.slug}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button onClick={() => setEditingCat(cat)} className="text-[#70bffd] font-bold hover:underline text-xs">Edit</button>
                          <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-400 font-bold hover:underline text-xs">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    // Inisialisasi Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('ustyl_auth');
    if (!saved) return;
    try {
      const data = JSON.parse(saved);
      const payload = JSON.parse(atob(data.accessToken.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem('ustyl_auth');
        return;
      }
      // Pastikan role selalu ada (back-compat untuk sesi lama yang belum ada role)
      if (!data.user?.role) {
        fetch(`${API_BASE}/me`, {
          headers: { Authorization: `Bearer ${data.accessToken}` }
        })
          .then(r => r.json())
          .then(d => {
            const updated = { ...data, user: { ...data.user, role: d.user?.role || 'USER' } };
            setAuth(updated);
            localStorage.setItem('ustyl_auth', JSON.stringify(updated));
          })
          .catch(() => setAuth(data));
        return;
      }
      setAuth(data);
    } catch (e) {
      localStorage.removeItem('ustyl_auth');
    }
  }, []);

  const handleLogin = (data) => {
    setAuth(data);
    localStorage.setItem('ustyl_auth', JSON.stringify(data));
  };

  const handleLogout = () => {
    setAuth(null);
    localStorage.removeItem('ustyl_auth');
    window.location.href = '/';
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen relative">
        <Navbar user={auth?.user} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/component/:slug" element={<ComponentDetail auth={auth} />} />
          {/* Login tunggal: admin otomatis ke /admin, user ke /dashboard */}
          <Route path="/login" element={
            auth
              ? <Navigate to={auth.user?.role === 'ADMIN' ? '/admin' : '/dashboard'} />
              : <Login onLogin={handleLogin} />
          } />
          {/* Registrasi user baru (role default USER) */}
          <Route path="/register" element={
            auth
              ? <Navigate to={auth.user?.role === 'ADMIN' ? '/admin' : '/dashboard'} />
              : <Register onLogin={handleLogin} />
          } />
          {/* Alias lama, arahkan ke login tunggal */}
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />
          {/* Dashboard user: terpisah dari admin, harus login */}
          <Route path="/dashboard" element={
            auth ? <UserDashboard auth={auth} /> : <Navigate to="/login" replace />
          } />
          {/* Admin portal: hanya role ADMIN */}
          <Route path="/admin" element={
            auth && auth.user?.role === 'ADMIN'
              ? <AdminPortal token={auth.accessToken} />
              : auth ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
          } />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
