import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000';

// --- DATA ASSETS ---
const GALLERY_DESIGNS = [
  { id: 1, title: "Modern Glass Villa", category: "Modern", budget: "Above $600", img: "/photo-1600585154340-be6161a56a0c.jpeg" },
  { id: 2, title: "Classic Oak Suite", category: "Classic", budget: "Above $600", img: "/1424188992stylish-bedroom-decor-and-interior-tips.jpg" },
  { id: 3, title: "Minimalist Yellow Lounge", category: "Minimal", budget: "$240 - $600", img: "/photo-1586023492125-27b2c045efd7.jpeg" },
  { id: 4, title: "Scandinavian Loft", category: "Scandinavian", budget: "Under $240", img: "/bedroom-with-bed-lamp-wall_(1).webp" },
  { id: 5, title: "Luxury Penthouse", category: "Luxury", budget: "Above $600", img: "/penthouse.jpg" },
  { id: 6, title: "Modern Master", category: "Modern", budget: "Above $600", img: "/bedroom_1.png" }
];

const FURNITURE_RECOMMENDATIONS = [
  {
    style: 'Luxury',
    roomType: 'Bedroom',
    budget: 'Above $600',
    items: [
      {name: 'King-size Tufted Bed', description: 'Velvet upholstery with LED lighting', price: '$980'},
      {name: 'Marble Top Nightstands', description: 'Gold-accented premium finish', price: '$350'},
      {name: 'Hand-knotted Persian Rug', description: 'Exclusive design with rich texture', price: '$385'}
    ]
  },
  {
    style: 'Minimal',
    roomType: 'Living Room',
    budget: '$240 - $600',
    items: [
      {name: 'Low-profile Fabric Sofa', description: 'Neutral tones with clean lines', price: '$305'},
      {name: 'Floating Oak Coffee Table', description: 'Compact and airy design', price: '$120'},
      {name: 'Minimalist Wall Shelf', description: 'Matte white with hidden brackets', price: '$43'}
    ]
  },
  {
    style: 'Classic',
    roomType: 'Living Room',
    budget: 'Above $600',
    items: [
      {name: 'Chesterfield Leather Sofa', description: 'Timeless tufted design', price: '$635'},
      {name: 'Antique-style Display Cabinet', description: 'Rich wood with glass doors', price: '$415'},
      {name: 'Crystal Chandelier', description: 'Elegant ceiling centerpiece', price: '$225'}
    ]
  },
  {
    style: 'Modern',
    roomType: 'Living Room',
    budget: 'Under $240',
    items: [
      {name: 'Modular Sectional', description: 'Space-saving and flexible', price: '$285'},
      {name: 'Acrylic Side Table', description: 'Clear and sleek silhouette', price: '$34'},
      {name: 'Geometric Wall Art', description: 'Monochrome and bold', price: '$16'}
    ]
  }
];

const defaultFurniture = [
  {name: 'Neutral Sofa', description: 'Stylish, all-purpose comfort', price: '$185'},
  {name: 'Adjustable Floor Lamp', description: 'Warm ambient lighting', price: '$31'},
  {name: 'Versatile Accent Chair', description: 'Modern comfort for any space', price: '$73'}
];

const getFurnitureRecommendations = (style, roomType, budget) => {
  const found = FURNITURE_RECOMMENDATIONS.find(item => item.style === style && item.roomType === roomType && item.budget === budget);
  if (found) return found.items;
  const styleFallback = FURNITURE_RECOMMENDATIONS.find(item => item.style === style && item.roomType === roomType);
  if (styleFallback) return styleFallback.items;
  return defaultFurniture;
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('authToken') || '');
  const [view, setView] = useState('Home'); 
  const [style, setStyle] = useState('Luxury');
  const [backendSuggestions, setBackendSuggestions] = useState([]);
  const [roomType, setRoomType] = useState('Bedroom');
  const [budget, setBudget] = useState('Above $600');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  const [showResults, setShowResults] = useState(false);
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('furnitureWishlist') || '[]');
    } catch {
      return [];
    }
  });
  const [wishlistMessage, setWishlistMessage] = useState('');

  const [savedDesigns, setSavedDesigns] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('savedDesigns') || '[]');
    } catch {
      return [];
    }
  });
  const [savedMessage, setSavedMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleSignIn = async () => {
    if (!loginName.trim() || !loginPassword.trim()) {
      return alert('Please enter a username and password.');
    }

    try {
      const res = await axios.post(`${API_BASE}/login`, { username: loginName.trim(), password: loginPassword });
      const { token, username } = res.data;
      if (token) {
        setAuthToken(token);
        setCurrentUser(username);
        setIsLoggedIn(true);
        setLoginName('');
        setLoginPassword('');
        setView('Home');
      } else {
        alert('Login failed');
      }
    } catch (err) {
      console.error(err);
      alert('Login failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => { 
        setUploadedImage(reader.result); 
        setGeneratedImage(null); 
        setShowResults(false);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    localStorage.setItem('furnitureWishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('savedDesigns', JSON.stringify(savedDesigns));
  }, [savedDesigns]);

  useEffect(() => {
    localStorage.setItem('authToken', authToken);
  }, [authToken]);

  useEffect(() => {
    if (!authToken) return;

    async function loadSaved() {
      try {
        const res = await axios.get(`${API_BASE}/saved`, { headers: { Authorization: `Bearer ${authToken}` }});
        setSavedDesigns(res.data.saved || []);
      } catch (err) {
        console.error('Saved fetch failed', err);
      }
    }

    async function loadWishlist() {
      try {
        const res = await axios.get(`${API_BASE}/wishlist`, { headers: { Authorization: `Bearer ${authToken}` }});
        setWishlist(res.data.wishlist || []);
      } catch (err) {
        console.error('Wishlist fetch failed', err);
      }
    }

    loadSaved();
    loadWishlist();
  }, [authToken]);

  const addToWishlist = (item) => {
    setWishlist((prev) => {
      const exists = prev.some((x) => x.name === item.name);
      if (exists) {
        setWishlistMessage(`✅ ${item.name} is already in your wishlist`);
        return prev;
      }
      setWishlistMessage(`✨ ${item.name} added to wishlist`);
      return [...prev, item];
    });
  };

  const addToSaved = (design) => {
    setSavedDesigns((prev) => {
      const exists = prev.some((x) => x.id === design.id);
      if (exists) {
        setSavedMessage(`✅ '${design.title}' is already saved`);
        return prev;
      }
      setSavedMessage(`✨ '${design.title}' added to Saved`);
      return [...prev, design];
    });
  };

  const saveGeneratedDesign = async () => {
    if (!generatedImage) {
      setSavedMessage('⚠️ Generate an AI design first to save.');
      return;
    }
    if (!authToken) {
      setSavedMessage('⚠️ Login required to save design.');
      return;
    }

    const design = {
      title: `${style} ${roomType} AI Design`,
      category: style,
      budget,
      img: generatedImage
    };

    try {
      const res = await axios.post(`${API_BASE}/saved`, { design }, { headers: { Authorization: `Bearer ${authToken}` } });
      if (res.data.status === 'saved') {
        addToSaved(res.data.design);
        setSavedMessage('✨ Generated design saved successfully.');
      } else {
        setSavedMessage('⚠️ Unable to save generated design.');
      }
    } catch (err) {
      console.error(err);
      setSavedMessage('⚠️ Save failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const removeSaved = (id) => {
    setSavedDesigns((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGenerate = async () => {
    if (!uploadedImage) return alert("Upload photo first!");
    if (!authToken) return alert('Login required to generate design.');

    setIsGenerating(true);
    setShowResults(false);

    try {
      const res = await axios.post(`${API_BASE}/generate-design`, {
        style,
        image: uploadedImage
      }, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      if (res.data.status === 'success') {
        setGeneratedImage(res.data.image);
        setBackendSuggestions(res.data.suggestions || []);
      } else {
        alert('Generate error:' + (res.data.message || 'unknown'));
      }
    } catch (err) {
      alert('Generate failed: ' + (err.response?.data?.error || err.message));
      console.error(err);
    } finally {
      setIsGenerating(false);
      setShowResults(true);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center relative font-sans overflow-hidden bg-black">
        <img src="/background.jpg" className="absolute inset-0 w-full h-full object-cover opacity-60" alt="bg" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/80"></div>
        <div className="relative w-full max-w-[420px] p-12 bg-white/5 backdrop-blur-2xl rounded-[40px] border border-white/10 shadow-2xl text-center">
          <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg text-2xl shadow-amber-500/20">🛋️</div>
          <h1 className="text-4xl font-serif font-bold text-amber-500 mb-2">Smart Interior AI</h1>
          <p className="text-amber-200/60 text-[10px] tracking-[0.3em] uppercase mb-12 font-bold italic">Design your dream space</p>
          <div className="space-y-5 text-left mb-10">
            <input value={loginName} onChange={(e) => setLoginName(e.target.value)} type="text" placeholder="Username" className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-sm text-white focus:border-amber-500/50 outline-none transition-all" />
            <input value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} type="password" placeholder="Password" className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-sm text-white focus:border-amber-500/50 outline-none transition-all" />
          </div>
          <button onClick={handleSignIn} className="w-full py-5 bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white font-bold rounded-2xl transition-all shadow-xl uppercase tracking-widest text-xs active:scale-95">
            Sign In to Studio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0c14] text-white font-sans flex flex-col">
      {/* --- HEADER --- */}
      <nav className="flex items-center justify-between px-12 py-6 border-b border-white/5 sticky top-0 bg-[#0a0c14]/90 backdrop-blur-xl z-50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('Home')}>
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-black text-xl">🛋️</div>
          <span className="text-2xl font-serif font-bold text-amber-500 tracking-tight">Smart Interior AI</span>
        </div>
        <div className="flex bg-white/5 p-1 rounded-full border border-white/10 backdrop-blur-md">
          {['Home', 'Gallery', 'AI Tool', 'Furniture', 'Saved'].map((v) => (
            <button key={v} onClick={() => setView(v)} className={`px-6 py-2 rounded-full text-[11px] font-bold transition-all uppercase tracking-widest ${view === v ? 'bg-amber-500 text-black shadow-lg' : 'text-slate-400 hover:text-white'}`}>{v}</button>
          ))}
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right leading-none"><p className="text-xs font-bold">{currentUser || 'Guest'}</p><p className="text-[9px] text-amber-500 uppercase font-black tracking-tighter">Premium Member</p></div>
            <button onClick={() => { setIsLoggedIn(false); setCurrentUser(''); }} className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-sm hover:bg-red-500/10 transition-colors">🚪</button>
        </div>
      </nav>

      {/* --- HOME VIEW --- */}
      {view === 'Home' && (
        <main className="flex-1 p-10 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-7xl h-[80vh] rounded-[60px] overflow-hidden shadow-2xl group border border-white/5">
            <img src="/penthouse.jpg" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent flex flex-col justify-center px-20">
              <h1 className="text-8xl font-serif font-bold leading-tight mb-8">Hello, {currentUser || 'Designer'} 👋<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-600">Design Your Dream Home</span></h1>
              <p className="max-w-xl text-slate-300 text-lg mb-12 leading-relaxed opacity-80">Transform any room instantly. Upload a photo, choose your aesthetic, and let our AI craft a luxury space tailored to your style.</p>
              <div className="flex gap-6">
                <button onClick={() => setView('AI Tool')} className="px-10 py-5 bg-amber-500 text-black font-black rounded-3xl uppercase text-xs tracking-[0.2em] shadow-xl hover:-translate-y-1 transition-all">Generate AI Design</button>
                <button onClick={() => setView('Gallery')} className="px-10 py-5 bg-white/5 backdrop-blur-md border border-white/10 font-bold rounded-3xl uppercase text-xs tracking-widest hover:bg-white/10 transition-all">Explore Designs</button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* --- GALLERY VIEW --- */}
      {view === 'Gallery' && (
        <main className="max-w-7xl mx-auto p-16 w-full animate-fadeIn">
          <div className="text-center mb-16">
            <h1 className="text-6xl font-serif font-bold mb-4">Design Gallery</h1>
            <p className="text-slate-500 text-lg font-light">Browse our collection of AI-generated interior styles.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {GALLERY_DESIGNS.map(item => (
              <div key={item.id} className="bg-[#11141d] rounded-[50px] overflow-hidden border border-white/5 group shadow-2xl hover:border-amber-500/30 transition-all">
                <div className="relative h-80 overflow-hidden">
                    <img src={item.img} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-1000" />
                    <div className="absolute top-6 right-6 bg-black/60 backdrop-blur-xl px-4 py-2 rounded-2xl text-[10px] font-black text-amber-500 uppercase border border-white/10">{item.category}</div>
                </div>
                <div className="p-10">
                  <h3 className="font-bold text-2xl mb-2">{item.title}</h3>
                  <p className="text-amber-500/70 text-xs font-bold uppercase tracking-[0.2em]">{item.budget}</p>
                  <button onClick={() => addToSaved(item)} className="mt-4 w-full py-3 rounded-xl bg-amber-500 text-black text-xs font-bold uppercase tracking-widest hover:bg-amber-400 transition">Save Design</button>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* --- AI TOOL VIEW (EXACT GLASSMORPHISM MATCH) --- */}
      {view === 'AI Tool' && (
        <main className="max-w-[1550px] mx-auto p-12 grid lg:grid-cols-[380px_1fr] gap-12 w-full flex-1">
          {/* Glassmorphism Sidebar Controls */}
          <aside className="space-y-8 bg-white/5 backdrop-blur-2xl p-10 rounded-[45px] border border-white/10 h-fit shadow-2xl relative overflow-hidden">
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/10 blur-[80px] rounded-full"></div>
            <h2 className="text-3xl font-serif font-bold relative z-10">Studio Controls</h2>
            
            <div className="space-y-6 relative z-10">
                <div onClick={() => fileInputRef.current.click()} className="group border border-white/10 bg-black/20 p-10 rounded-[30px] text-center cursor-pointer hover:border-amber-500/40 transition-all shadow-inner">
                    <input type="file" ref={fileInputRef} hidden onChange={handleUpload} />
                    {uploadedImage ? (
                      <img src={uploadedImage} className="h-20 mx-auto rounded-2xl shadow-lg border border-white/10" alt="preview" />
                    ) : (
                      <div className="py-2">
                        <div className="text-4xl mb-3 opacity-60">📸</div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Select Room Photo</p>
                      </div>
                    )}
                </div>

                <div className="space-y-3">
                    <label className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest ml-1">Room Type</label>
                    <select value={roomType} onChange={(e) => setRoomType(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold outline-none cursor-pointer focus:border-amber-500/40 transition-all hover:bg-white/10 appearance-none">
                      <option className="bg-[#0a0c14]" value="Bedroom">Bedroom</option>
                      <option className="bg-[#0a0c14]" value="Living Room">Living Room</option>
                    </select>
                </div>

                <div className="space-y-3">
                    <label className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest ml-1">Select Price Range</label>
                    <select value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm font-bold outline-none cursor-pointer focus:border-amber-500/40 transition-all hover:bg-white/10 appearance-none">
                      <option className="bg-[#0a0c14]" value="Under $240">Under $240</option>
                      <option className="bg-[#0a0c14]" value="$240 - $600">$240 - $600</option>
                      <option className="bg-[#0a0c14]" value="Above $600">Above $600</option>
                    </select>
                </div>

                <div className="space-y-3">
                    <label className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest ml-1">Design Aesthetic</label>
                    <div className="grid grid-cols-2 gap-3">
                        {['Modern', 'Luxury', 'Minimal', 'Classic'].map(s => (
                            <button key={s} onClick={() => setStyle(s)} className={`py-4 rounded-2xl text-[11px] font-bold border transition-all ${style === s ? 'bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/20' : 'border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}>{s}</button>
                        ))}
                    </div>
                </div>

                <button onClick={handleGenerate} className="w-full py-5 bg-gradient-to-r from-amber-500 to-amber-700 text-black rounded-[25px] font-black uppercase text-[11px] tracking-[0.2em] shadow-2xl active:scale-95 transition-all mt-6">
                    {isGenerating ? "Analyzing Space..." : "✨ Generate Design"}
                </button>
            </div>
          </aside>

          {/* Visualization Area */}
          <div className="flex flex-col space-y-10">
            <div className="bg-white/5 backdrop-blur-xl rounded-[60px] border border-white/10 relative overflow-hidden flex flex-col p-10 shadow-2xl min-h-[580px]">
               <h3 className="font-serif text-3xl italic mb-8 text-amber-500/80 tracking-tight">Transformation Studio</h3>
               <div className="relative flex-1 rounded-[40px] overflow-hidden bg-black/40 group border border-white/5">
                  {uploadedImage ? (
                    <>
                      <img src={generatedImage || uploadedImage} className={`w-full h-full object-cover transition-opacity duration-1000 ${isGenerating ? 'opacity-30 blur-md' : 'opacity-100'}`} />
                      
                      {generatedImage && !isGenerating && (
                        <>
                          <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}>
                             <img src={uploadedImage} className="absolute inset-0 w-full h-full object-cover" alt="original" />
                          </div>
                          <input type="range" min="0" max="100" value={sliderPos} onChange={(e) => setSliderPos(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30" />
                          
                          <div className="absolute inset-y-0 w-[2px] bg-amber-500 z-20" style={{ left: `${sliderPos}%` }}>
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-amber-500 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.5)] flex items-center justify-center text-black font-black border-4 border-[#0a0c14]">↔</div>
                          </div>
                          <div className="absolute top-8 left-8 bg-amber-500 text-black px-6 py-2 rounded-full text-[10px] font-black uppercase z-20 shadow-xl">AI DESIGN</div>
                          <div className="absolute top-8 right-8 bg-black/80 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase z-20 border border-white/20 backdrop-blur-md">ORIGINAL</div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full opacity-20">
                      <div className="text-9xl mb-6">🏠</div>
                      <p className="text-sm font-black uppercase tracking-[1em]">Canvas Ready</p>
                    </div>
                  )}

                  {isGenerating && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6">
                      <div className="w-20 h-20 border-[4px] border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-amber-500 font-black uppercase tracking-[0.6em] text-[12px]">Processing Visuals...</p>
                    </div>
                  )}
               </div>
            </div>

            {/* Glassmorphism Results Panel */}
            {showResults && !isGenerating && (
              <>
                <div className="grid md:grid-cols-2 gap-10 animate-slideUp">
                  <div className="bg-white/5 backdrop-blur-2xl p-10 rounded-[45px] border border-white/10 flex flex-col gap-5 shadow-2xl">
                     <div className="space-y-2">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Color Palette Result</p>
                       <p className="text-amber-500 font-serif text-3xl font-bold italic">{style} Aesthetic</p>
                     </div>
                     <div className="flex gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#0F172A] border border-white/10 shadow-xl" />
                        <div className="w-14 h-14 rounded-2xl bg-[#C29A4C] border border-white/10 shadow-xl" />
                        <div className="w-14 h-14 rounded-2xl bg-[#F8FAFC] border border-white/10 shadow-xl" />
                     </div>
                     <button onClick={saveGeneratedDesign} className="w-full py-3 rounded-xl bg-amber-500 text-black font-bold hover:bg-amber-400 transition">Save Generated Design</button>
                  </div>

                  <div className="bg-white/5 backdrop-blur-2xl p-6 rounded-[45px] border border-white/10 shadow-2xl group overflow-hidden">
                     <button className="w-full h-full bg-black/40 group-hover:bg-amber-500 rounded-[35px] flex items-center justify-center gap-6 transition-all duration-500 border border-white/5 group-hover:border-amber-400">
                       <span className="text-3xl group-hover:scale-125 transition-transform duration-500">📄</span>
                       <span className="text-[13px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-black transition-colors">Download Space Plan</span>
                     </button>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-2xl p-8 rounded-[45px] border border-white/10 shadow-2xl mt-8 animate-slideUp">
                  {wishlistMessage && <p className="text-sm text-emerald-400 mb-4">{wishlistMessage}</p>}
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Furniture Recommendations</p>
                      <h4 className="text-2xl font-bold text-amber-500">{roomType} set for {style} style</h4>
                    </div>
                    <p className="text-xs text-slate-400">Budget: {budget}</p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {((backendSuggestions.length > 0 ? backendSuggestions : getFurnitureRecommendations(style, roomType, budget))).map((item, idx) => (
                      <div key={`${item.item || item.name}-${idx}`} className="border border-white/15 bg-black/30 p-4 rounded-2xl">
                        <p className="text-sm font-bold text-white mb-1">{item.item || item.name}</p>
                        <p className="text-xs text-slate-300 mb-2">{item.why || item.description}</p>
                        <p className="text-amber-500 font-black mb-4">{item.price}</p>
                        <button onClick={() => addToWishlist({ name: item.item || item.name, description: item.why || item.description, price: item.price })} className="w-full py-2 rounded-xl bg-amber-500 text-black font-bold hover:bg-amber-400 transition">Add to Wishlist</button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      )}

      {/* --- FURNITURE VIEW --- */}
      {view === 'Furniture' && (
        <main className="max-w-7xl mx-auto p-16 w-full animate-fadeIn">
          <div className="text-center mb-10">
            <h1 className="text-6xl font-serif font-bold mb-2">Furniture Recommendations</h1>
            <p className="text-slate-400 text-lg">Curated product ideas for your selected style and budget.</p>
          </div>

          <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">Style</p>
              <p className="text-lg font-bold">{style}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">Room</p>
              <p className="text-lg font-bold">{roomType}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">Budget</p>
              <p className="text-lg font-bold">{budget}</p>
            </div>
          </div>

          <div className="mb-4">
            {wishlistMessage && <p className="text-sm text-emerald-300">{wishlistMessage}</p>}
            <p className="text-xs text-slate-500">Wishlist items: {wishlist.length}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getFurnitureRecommendations(style, roomType, budget).map((item, idx) => (
              <article key={`${item.name}-${idx}`} className="border border-white/10 bg-[#0f1322] p-6 rounded-3xl shadow-xl">
                <p className="text-xs uppercase text-slate-400 tracking-widest mb-2">{item.name}</p>
                <h3 className="text-xl font-bold text-amber-400 mb-3">{item.price}</h3>
                <p className="text-sm text-slate-200 mb-4">{item.description}</p>
                <button onClick={() => addToWishlist(item)} className="w-full py-2 rounded-xl bg-amber-500 text-black font-bold hover:bg-amber-400 transition">Save to Wishlist</button>
              </article>
            ))}
          </div>

          <section className="mt-10 p-6 bg-white/5 border border-white/10 rounded-3xl">
            <h3 className="text-2xl font-bold mb-3">Your Wishlist ({wishlist.length})</h3>
            {wishlist.length === 0 ? (
              <p className="text-slate-400">No items yet. Tap "Save to Wishlist" to add favorites.</p>
            ) : (
              <ul className="space-y-2">
                {wishlist.map((item, idx) => (
                  <li key={`${item.name}-saved-${idx}`} className="flex justify-between items-center p-3 border border-white/10 rounded-2xl">
                    <div>
                      <p className="text-sm text-white">{item.name}</p>
                      <p className="text-xs text-slate-300">{item.price}</p>
                    </div>
                    <button onClick={() => setWishlist((prev) => prev.filter((v) => v.name !== item.name))} className="text-xs px-3 py-1 rounded-lg bg-red-500 text-black font-bold">Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>
      )}

      {/* --- SAVED VIEW --- */}
      {view === 'Saved' && (
        <main className="max-w-7xl mx-auto p-16 w-full animate-fadeIn">
          <div className="text-center mb-12">
            <h1 className="text-6xl font-serif font-bold">Saved Designs</h1>
            <p className="text-slate-400 mt-2">All saved gallery designs are shown here for quick access.</p>
            {savedMessage && <p className="text-sm text-emerald-300 mt-3">{savedMessage}</p>}
          </div>

          {savedDesigns.length === 0 ? (
            <div className="text-center py-20 border border-white/10 rounded-3xl bg-white/5">
              <p className="text-slate-400">No saved designs yet. Go to Gallery and click “Save Design.”</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {savedDesigns.map((design) => (
                <div key={design.id} className="bg-[#11141d] rounded-[50px] overflow-hidden border border-white/5 p-6">
                  <img src={design.img} className="w-full h-56 object-cover rounded-3xl mb-4" alt={design.title} />
                  <h3 className="text-2xl font-bold mb-2">{design.title}</h3>
                  <p className="text-slate-400 text-sm mb-4">{design.category} · {design.budget}</p>
                  <button onClick={() => removeSaved(design.id)} className="w-full py-3 rounded-xl bg-red-500 text-black font-bold hover:bg-red-400 transition">Remove from Saved</button>
                </div>
              ))}
            </div>
          )}
        </main>
      )}
    </div>
  );
}