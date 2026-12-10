import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate, Navigate } from 'react-router-dom';
import { SandpackProvider, SandpackLayout, SandpackPreview } from '@codesandbox/sandpack-react';
import Editor from '@monaco-editor/react';
import { ChevronRight, Menu, X, Check } from 'lucide-react';

const API_BASE = '/api';

function Navbar({ user, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-4 z-50 mx-4 md:mx-6">
      <nav className="glass-pill h-16 px-4 md:px-6 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1951fc] to-[#70bffd] flex items-center justify-center shadow-lg shadow-blue-500/40">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
          <span className="font-bold text-lg text-white tracking-tight hidden sm:inline">Logo Kamu</span>
        </Link>

        <div className="hidden lg:flex items-center gap-1 bg-black/20 p-1 rounded-full border border-white/10">
          <Link to="/" className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">Home</Link>
          <button className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">Foundations</button>
          <Link to="/" className="px-4 py-1.5 rounded-full text-sm font-medium bg-[#1951fc] text-white shadow-md shadow-blue-500/30 transition">Components</Link>
          <button className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">Brand</button>
          <button className="px-4 py-1.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition">What's new</button>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <span className="text-xs text-slate-400 hidden md:inline">{user.email}</span>
              <button onClick={onLogout} className="text-xs bg-slate-800/60 px-3 py-1.5 rounded-full hover:bg-slate-700/80 transition border border-white/10">Logout</button>
            </>
          ) : (
            <Link to="/admin/login" className="text-sm bg-[#1951fc] px-4 py-2 rounded-full font-medium hover:bg-[#3781fc] transition shadow-md shadow-blue-500/20">Admin Login</Link>
          )}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-slate-300 hover:text-white">
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <nav className="fixed top-20 left-4 right-4 glass p-4 space-y-2 lg:hidden z-40">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm font-medium text-white hover:bg-white/10 rounded-lg transition">Home</Link>
          <button onClick={() => setMobileMenuOpen(false)} className="block w-full text-left px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 rounded-lg transition">Foundations</button>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm font-medium bg-[#1951fc] text-white rounded-lg">Components</Link>
          <button onClick={() => setMobileMenuOpen(false)} className="block w-full text-left px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 rounded-lg transition">Brand</button>
          <button onClick={() => setMobileMenuOpen(false)} className="block w-full text-left px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 rounded-lg transition">What's new</button>
          {user && <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 rounded-lg transition">Admin Portal</Link>}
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

function Catalog() {
  const [components, setComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeSidebar, setActiveSidebar] = useState('Overview');
  const [activeRightNav, setActiveRightNav] = useState('Action');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const rightNavItems = ['Action', 'Feedback', 'Input', 'Pattern', 'Text'];

  if (loading) return <div className="p-12 text-center text-slate-400 animate-pulse">Loading catalog...</div>;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 relative">
      <div className="glow w-[500px] h-[500px] bg-[#1951fc] top-[-100px] left-[10%]"></div>
      <div className="glow w-[600px] h-[600px] bg-[#0b2cb1] top-[40%] right-[-100px]"></div>
      <div className="glow w-[400px] h-[400px] bg-[#3781fc] bottom-[-50px] left-[30%]"></div>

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
                      onClick={() => { setActiveSidebar(item); setSidebarOpen(false); }}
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
        <main className="flex-1 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {components.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400">No components available</div>
            ) : (
              components.map((comp) => (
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

function ComponentDetail() {
  const { slug } = useParams();
  const [component, setComponent] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/components/${slug}`)
      .then(r => r.json())
      .then(data => {
        if (data.component) {
          setComponent(data.component);
          setCode(data.component.sourceCode || `export default function ${data.component.name.replace(/\s+/g, '')}() {\n  return (\n    <div className="p-8 flex justify-center">\n      <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg shadow-indigo-200">\n        Hello Ustyl\n      </button>\n    </div>\n  );\n}`);
        }
        setLoading(false);
      }).catch(() => setLoading(false));
  }, [slug]);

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
          onClick={() => { navigator.clipboard.writeText(code); alert('Code copied!'); }}
          className="px-4 py-2 bg-[#1951fc] text-white rounded-full hover:bg-[#3781fc] text-sm font-bold transition whitespace-nowrap shadow-md shadow-blue-500/20"
        >
          📋 Copy Code
        </button>
      </div>

      <div className="glass overflow-hidden h-[600px] flex flex-col lg:flex-row">
        <div className="flex-1 flex flex-col border-r border-white/10">
          <div className="bg-black/40 px-4 py-3 flex justify-between items-center border-b border-white/10">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#70bffd]">Editor</span>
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

        <div className="flex-1 flex flex-col bg-[#03195b]/20">
          <div className="bg-black/40 border-b border-white/10 px-4 py-3 flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#70bffd]">Preview</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <SandpackProvider template="react" files={{ "/App.js": code }} theme="dark">
              <SandpackLayout style={{ border: 'none', borderRadius: 0, height: '100%' }}>
                <SandpackPreview style={{ height: '100%' }} showOpenInCodeSandbox={false} showRefreshButton={false} />
              </SandpackLayout>
            </SandpackProvider>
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
      if (res.ok) {
        onLogin(data);
        navigate('/admin');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Connection error');
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6">
      <div className="w-full max-w-md glass p-10">
        <h2 className="text-3xl font-black text-white mb-8 text-center">Admin Login</h2>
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
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('ustyl_auth');
    if (!saved) return null;
    try {
      const data = JSON.parse(saved);
      const payload = JSON.parse(atob(data.accessToken.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem('ustyl_auth');
        return null;
      }
      return data;
    } catch (e) {
      return null;
    }
  });

  const handleLogin = (data) => {
    setAuth(data);
    localStorage.setItem('ustyl_auth', JSON.stringify(data));
  };

  const handleLogout = () => {
    setAuth(null);
    localStorage.removeItem('ustyl_auth');
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen relative">
        <Navbar user={auth?.user} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/component/:slug" element={<ComponentDetail />} />
          <Route path="/admin/login" element={!auth ? <Login onLogin={handleLogin} /> : <Navigate to="/admin" />} />
          <Route path="/admin" element={auth ? <AdminPortal token={auth.accessToken} /> : <Navigate to="/admin/login" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
