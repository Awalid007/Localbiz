import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, Phone, Mail, Globe, Star, Loader2, Building2, Plus, Minus, FileSpreadsheet,
  CheckCircle2, AlertCircle, Shield, Smartphone, Zap, Layout, Target, Facebook, Instagram,
  MessageSquare, Save, Trash2, ExternalLink, ChevronRight, Sparkles, Copy, X, Clock, Briefcase,
  LogOut, Settings, User as UserIcon, Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import { searchLocalBusinesses, generatePitch, generateWebsitePrompt } from './services/geminiService';
import { BusinessLead, SavedLead, LeadStatus, User, Invitation } from './types';
import { cn } from './lib/utils';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, onSnapshot, query, where, addDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

// Auth Components
import Login from './components/Auth/Login';
import AdminDashboard from './components/Auth/AdminDashboard';
import LandingPage from './components/Auth/LandingPage';

// AI Components
import AIChatbot from './components/AIChatbot';
import ImageStudio from './components/ImageStudio';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'landing' | 'login' | 'app' | 'admin'>('landing');
  const [authLoading, setAuthLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'search' | 'crm' | 'chat' | 'images'>('search');
  const [businessType, setBusinessType] = useState('Dentists');
  const [location, setLocation] = useState('');
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState<BusinessLead[]>([]);
  const [savedLeads, setSavedLeads] = useState<SavedLead[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | undefined>();
  
  // Pitch Modal State
  const [pitchLead, setPitchLead] = useState<BusinessLead | null>(null);
  const [pitchText, setPitchText] = useState('');
  const [pitchLoading, setPitchLoading] = useState(false);

  // Website Prompt Modal State
  const [websiteLead, setWebsiteLead] = useState<BusinessLead | null>(null);
  const [websitePromptText, setWebsitePromptText] = useState('');
  const [websitePromptLoading, setWebsitePromptLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Check if user exists in Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        
        let userData: User;
        if (userDocSnap.exists()) {
          userData = userDocSnap.data() as User;
        } else {
          // Create new user document
          // Make the first user an admin if it's the specific email
          const role = (firebaseUser.email === 'walizadam301@gmail.com' && firebaseUser.emailVerified) ? 'admin' : 'user';
          userData = {
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            role: role,
            createdAt: new Date().toISOString()
          };
          await setDoc(userDocRef, userData);
        }
        
        setUser(userData);
        if (userData.role === 'admin') {
          setView('admin');
        } else {
          setView('app');
        }
      } else {
        setUser(null);
        setView('landing');
      }
      setAuthLoading(false);
    });

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (err) => console.log("Geolocation error:", err)
      );
    }

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'leads'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedLeads: SavedLead[] = [];
      snapshot.forEach((doc) => {
        loadedLeads.push({ id: doc.id, ...doc.data() } as SavedLead);
      });
      setSavedLeads(loadedLeads);
    }, (error) => {
      console.error("Error fetching leads:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleInvite = async (email: string) => {
    const { collection, addDoc } = await import('firebase/firestore');
    const { db } = await import('./firebase');
    
    // Generate a simple token
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await addDoc(collection(db, 'invitations'), {
      email,
      token,
      used: false,
      createdAt: new Date().toISOString()
    });
    
    return { token };
  };

  const handleFetchInvitations = async (): Promise<Invitation[]> => {
    const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
    const { db } = await import('./firebase');
    
    const q = query(collection(db, 'invitations'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Invitation[];
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessType || !location) {
      setError("Please enter both business type and location.");
      return;
    }

    setLoading(true);
    setError(null);
    setLeads([]);
    try {
      const results = await searchLocalBusinesses(businessType, location, count, userCoords);
      setLeads(results);
      if (results.length === 0) {
        setError("No businesses were found for this search. Try broadening your criteria.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch leads. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const saveLead = async (lead: BusinessLead) => {
    if (!user) return;
    const isAlreadySaved = savedLeads.some(l => l.name === lead.name && l.address === lead.address);
    if (isAlreadySaved) return;

    try {
      const newLead = {
        userId: user.uid,
        name: lead.name,
        address: lead.address,
        rating: lead.rating || null,
        reviews: lead.reviews || null,
        phone: lead.phone || null,
        website: lead.website || null,
        isPayingAds: lead.isPayingAds || false,
        healthScore: lead.healthScore ? JSON.stringify(lead.healthScore) : null,
        status: 'New',
        createdAt: new Date().toISOString()
      };
      await addDoc(collection(db, 'leads'), newLead);
    } catch (err) {
      console.error("Failed to save lead", err);
    }
  };

  const deleteLead = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'leads', id));
    } catch (err) {
      console.error("Failed to delete lead", err);
    }
  };

  const updateLeadStatus = async (id: string, status: LeadStatus) => {
    try {
      await updateDoc(doc(db, 'leads', id), { status });
    } catch (err) {
      console.error("Failed to update lead status", err);
    }
  };

  const handleGeneratePitch = async (lead: BusinessLead) => {
    setPitchLead(lead);
    setPitchLoading(true);
    setPitchText('');
    try {
      const pitch = await generatePitch(lead);
      setPitchText(pitch);
    } catch (err) {
      setPitchText("Failed to generate pitch.");
    } finally {
      setPitchLoading(false);
    }
  };

  const handleGenerateWebsitePrompt = async (lead: BusinessLead) => {
    setWebsiteLead(lead);
    setWebsitePromptLoading(true);
    setWebsitePromptText('');
    try {
      const prompt = await generateWebsitePrompt(lead);
      setWebsitePromptText(prompt);
    } catch (err) {
      setWebsitePromptText("Failed to generate website prompt.");
    } finally {
      setWebsitePromptLoading(false);
    }
  };

  const exportToExcel = () => {
    const dataToExport = activeTab === 'search' ? leads : savedLeads;
    if (dataToExport.length === 0) return;
    
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    XLSX.writeFile(workbook, `leads_${Date.now()}.xlsx`);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (view === 'landing') return <LandingPage onSwitchToLogin={() => setView('login')} />;
  if (view === 'login') return <Login onSwitchToLanding={() => setView('landing')} />;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">LocalBiz Prospector <span className="text-indigo-600">Pro</span></h1>
          </div>
          
          <nav className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => { setView('app'); setActiveTab('search'); }}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                (view === 'app' && activeTab === 'search') ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Search
            </button>
            <button
              onClick={() => { setView('app'); setActiveTab('crm'); }}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                (view === 'app' && activeTab === 'crm') ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              My CRM
              {savedLeads.length > 0 && (
                <span className="bg-indigo-100 text-indigo-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                  {savedLeads.length}
                </span>
              )}
            </button>
            <button
              onClick={() => { setView('app'); setActiveTab('chat'); }}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                (view === 'app' && activeTab === 'chat') ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              AI Assistant
            </button>
            <button
              onClick={() => { setView('app'); setActiveTab('images'); }}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                (view === 'app' && activeTab === 'images') ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Image Studio
            </button>
            {user?.role === 'admin' && (
              <button
                onClick={() => setView('admin')}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                  view === 'admin' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-4">
            <button
              onClick={exportToExcel}
              disabled={activeTab === 'search' ? leads.length === 0 : savedLeads.length === 0}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors disabled:opacity-30"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export
            </button>
            <div className="h-6 w-px bg-slate-200 mx-2 hidden sm:block"></div>
            <button 
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <AnimatePresence mode="wait">
          {view === 'admin' ? (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AdminDashboard onInvite={handleInvite} onFetchInvitations={handleFetchInvitations} />
            </motion.div>
          ) : activeTab === 'search' ? (
            <motion.div
              key="search"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Search Sidebar */}
              <div className="lg:col-span-4 space-y-6">
                <section className="glass-card p-6">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Search className="w-5 h-5 text-indigo-600" />
                    Find Leads
                  </h2>
                  <form onSubmit={handleSearch} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Business Type</label>
                      <input
                        type="text"
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        placeholder="e.g. Dentists, Plumbers, Gyms"
                        className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="City, State or Zip"
                          className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Number of Leads</label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setCount(Math.max(1, count - 1))}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="flex-1 text-center font-mono font-medium text-lg">{count}</span>
                        <button
                          type="button"
                          onClick={() => setCount(Math.min(20, count + 1))}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Analyzing Market...
                        </>
                      ) : (
                        <>
                          <Search className="w-5 h-5" />
                          Generate Leads
                        </>
                      )}
                    </button>
                  </form>
                </section>

                <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5" />
                    <h3 className="font-bold">AI Audit Active</h3>
                  </div>
                  <p className="text-indigo-100 text-sm leading-relaxed mb-4">
                    We are now checking for SSL, mobile speed, Google Ads, and competitor gaps for every result.
                  </p>
                  <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> SSL</span>
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Speed</span>
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Ads</span>
                  </div>
                </div>
              </div>

              {/* Search Results */}
              <div className="lg:col-span-8 space-y-6">
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-center gap-3 mb-6"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <p className="text-sm font-medium">{error}</p>
                    </motion.div>
                  )}

                  {loading ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center py-32 text-slate-400"
                    >
                      <div className="relative mb-8">
                        <Loader2 className="w-16 h-16 animate-spin text-indigo-600" />
                        <Building2 className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600" />
                      </div>
                      <p className="text-xl font-bold text-slate-900 mb-2">Deep Market Audit in Progress</p>
                      <p className="text-slate-500 max-w-xs text-center">Checking websites, social media, and competitor strategies...</p>
                    </motion.div>
                  ) : leads.length > 0 ? (
                    <motion.div
                      key="results"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-slate-900">Found {leads.length} Leads</h3>
                        <p className="text-xs text-slate-500">Click Save to add to CRM</p>
                      </div>
                      {leads.map((lead, idx) => (
                        <LeadCard 
                          key={idx} 
                          lead={lead} 
                          onSave={() => saveLead(lead)}
                          isSaved={savedLeads.some(l => l.name === lead.name)}
                          onGeneratePitch={() => handleGeneratePitch(lead)}
                          onGenerateWebsitePrompt={() => handleGenerateWebsitePrompt(lead)}
                        />
                      ))}
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-32 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
                      <Target className="w-16 h-16 mb-4 opacity-10" />
                      <p className="text-lg font-medium">Ready to find your next client?</p>
                      <p className="text-sm">Search for a business type and location to begin.</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : activeTab === 'chat' ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <AIChatbot />
            </motion.div>
          ) : activeTab === 'images' ? (
            <motion.div
              key="images"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <ImageStudio />
            </motion.div>
          ) : (
            <motion.div
              key="crm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Lead Management</h2>
                  <p className="text-slate-500">Track your outreach and close more deals.</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {['New', 'Contacted', 'Meeting Set', 'Closed'].map((s, i) => (
                      <div key={s} className={cn(
                        "w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-sm",
                        i === 0 ? "bg-indigo-500" : i === 1 ? "bg-amber-500" : i === 2 ? "bg-indigo-500" : "bg-emerald-500"
                      )}>
                        {savedLeads.filter(l => l.status === s).length}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {savedLeads.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {savedLeads.map((lead) => (
                    <CRMLeadCard 
                      key={lead.id} 
                      lead={lead} 
                      onDelete={() => deleteLead(lead.id)}
                      onStatusChange={(status) => updateLeadStatus(lead.id, status)}
                      onGeneratePitch={() => handleGeneratePitch(lead)}
                      onGenerateWebsitePrompt={() => handleGenerateWebsitePrompt(lead)}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-32 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
                  <Briefcase className="w-16 h-16 mb-4 opacity-10" />
                  <p className="text-lg font-medium">Your CRM is empty</p>
                  <p className="text-sm">Save leads from the search tab to start managing them here.</p>
                  <button
                    onClick={() => setActiveTab('search')}
                    className="mt-6 text-indigo-600 font-semibold flex items-center gap-2 hover:underline"
                  >
                    Go to Search <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Pitch Modal */}
      <AnimatePresence>
        {pitchLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-600 text-white">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-6 h-6" />
                  <div>
                    <h3 className="font-bold text-lg">AI Sales Pitch</h3>
                    <p className="text-indigo-100 text-xs">Personalized for {pitchLead.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setPitchLead(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="p-8">
                {pitchLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                    <p className="text-slate-500 font-medium animate-pulse">Crafting the perfect hook...</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 font-sans text-slate-800 whitespace-pre-wrap leading-relaxed max-h-[400px] overflow-y-auto">
                      {pitchText}
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(pitchText);
                        }}
                        className="flex-1 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Copy className="w-5 h-5" />
                        Copy Pitch
                      </button>
                      {pitchLead.email && (
                        <a
                          href={`mailto:${pitchLead.email}?subject=Quick question about ${pitchLead.name}&body=${encodeURIComponent(pitchText)}`}
                          className="flex-1 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          <Mail className="w-5 h-5" />
                          Send Email
                        </a>
                      )}
                      <button
                        onClick={() => setPitchLead(null)}
                        className="px-6 py-3 w-full sm:w-auto border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Website Prompt Modal */}
      <AnimatePresence>
        {websiteLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-600 text-white">
                <div className="flex items-center gap-3">
                  <Layout className="w-6 h-6" />
                  <div>
                    <h3 className="font-bold text-lg">Website Build Prompt</h3>
                    <p className="text-emerald-100 text-xs">AI-optimized for {websiteLead.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setWebsiteLead(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="p-8">
                {websitePromptLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
                    <p className="text-slate-500 font-medium animate-pulse">Designing the blueprint...</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 font-sans text-slate-800 whitespace-pre-wrap leading-relaxed max-h-[400px] overflow-y-auto">
                      {websitePromptText}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(websitePromptText);
                        }}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <Copy className="w-5 h-5" />
                        Copy Prompt
                      </button>
                      <button
                        onClick={() => setWebsiteLead(null)}
                        className="px-6 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LeadCard({ lead, onSave, isSaved, onGeneratePitch, onGenerateWebsitePrompt }: any) {
  return (
    <div className="glass-card overflow-hidden hover:border-indigo-300 transition-all group">
      <div className="p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {lead.name}
              </h3>
              {lead.isPayingAds && (
                <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Running Ads
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {lead.address}
              </span>
              {lead.rating && (
                <span className="flex items-center gap-1 text-amber-600 font-bold">
                  <Star className="w-3 h-3 fill-amber-500" /> {lead.rating} ({lead.reviews})
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onGenerateWebsitePrompt}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-bold text-sm hover:bg-emerald-100 transition-all"
              title="Generate Website Prompt"
            >
              <Layout className="w-4 h-4" />
              Blueprint
            </button>
            <button
              onClick={onGeneratePitch}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Pitch
            </button>
            {lead.email && (
              <a
                href={`mailto:${lead.email}?subject=Quick question about ${lead.name}&body=Hi team at ${lead.name},%0D%0A%0D%0AI was looking at your website and noticed a few things that could help you get more customers in ${lead.address.split(',')[0]}.%0D%0A%0D%0AWould you be open to a quick chat?`}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-all"
                title="Send Email"
              >
                <Mail className="w-4 h-4" />
                Email
              </a>
            )}
            <button
              onClick={onSave}
              disabled={isSaved}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all",
                isSaved 
                  ? "bg-emerald-50 text-emerald-600 cursor-default" 
                  : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100"
              )}
            >
              {isSaved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Health Score */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Health Score</h4>
              <span className={cn(
                "text-lg font-black",
                lead.healthScore.overallScore > 80 ? "text-emerald-500" : lead.healthScore.overallScore > 50 ? "text-amber-500" : "text-red-500"
              )}>
                {lead.healthScore.overallScore}%
              </span>
            </div>
            <div className="space-y-2">
              <HealthItem label="Mobile Friendly" active={lead.healthScore.mobileFriendly} icon={<Smartphone className="w-3 h-3" />} />
              <HealthItem label="SSL Security" active={lead.healthScore.hasSSL} icon={<Shield className="w-3 h-3" />} />
              <HealthItem label="Modern Design" active={lead.healthScore.modernDesign} icon={<Layout className="w-3 h-3" />} />
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <Zap className="w-3 h-3" /> Speed
                </div>
                <span className={cn(
                  "font-bold",
                  lead.healthScore.loadingSpeed === 'Fast' ? "text-emerald-500" : "text-amber-500"
                )}>{lead.healthScore.loadingSpeed}</span>
              </div>
            </div>
          </div>

          {/* Missing Features & Social */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Opportunities</h4>
            <div className="flex flex-wrap gap-2">
              {lead.missingFeatures.map((f: string, i: number) => (
                <span key={`${f}-${i}`} className="bg-red-50 text-red-600 text-[10px] font-bold px-2 py-1 rounded-lg border border-red-100">
                  Missing {f}
                </span>
              ))}
              {lead.missingFeatures.length === 0 && (
                <span className="text-xs text-slate-400 italic">No major features missing</span>
              )}
            </div>
            <div className="flex items-center gap-3 pt-2">
              <SocialIcon url={lead.socialMedia.facebook} icon={<Facebook className="w-4 h-4" />} />
              <SocialIcon url={lead.socialMedia.instagram} icon={<Instagram className="w-4 h-4" />} />
              <SocialIcon url={lead.socialMedia.tiktok} icon={<MessageSquare className="w-4 h-4" />} />
            </div>
          </div>

          {/* Competitor Gap */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Competitor Gap</h4>
            {lead.competitorGap.map((gap: any, i: number) => (
              <div key={`${gap.competitorName}-${i}`} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">vs {gap.competitorName}</p>
                <p className="text-xs text-slate-700 leading-tight">{gap.advantage}</p>
              </div>
            ))}
            {!lead.website && (
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
                <p className="text-xs text-amber-700 font-bold">No Website Found</p>
                <p className="text-[10px] text-amber-600">This is a high-priority lead for a new site build.</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-6 text-sm text-slate-500">
          <ContactItem icon={<Phone className="w-4 h-4" />} value={lead.phone} type="phone" />
          <ContactItem icon={<Mail className="w-4 h-4" />} value={lead.email} type="email" />
          {lead.website && (
            <a href={lead.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-600 hover:underline">
              <Globe className="w-4 h-4" /> {lead.website.replace(/^https?:\/\//, '').split('/')[0]}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function CRMLeadCard({ lead, onDelete, onStatusChange, onGeneratePitch, onGenerateWebsitePrompt }: any) {
  return (
    <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg",
          lead.status === 'New' ? "bg-indigo-500" : lead.status === 'Contacted' ? "bg-amber-500" : lead.status === 'Meeting Set' ? "bg-indigo-500" : "bg-emerald-500"
        )}>
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">{lead.name}</h3>
          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Saved {new Date(lead.savedAt).toLocaleDateString()}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {lead.address.split(',')[0]}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <select
          value={lead.status}
          onChange={(e) => onStatusChange(e.target.value as LeadStatus)}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-bold border-none focus:ring-2 outline-none transition-all",
            lead.status === 'New' ? "bg-indigo-50 text-indigo-600 focus:ring-indigo-200" : 
            lead.status === 'Contacted' ? "bg-amber-50 text-amber-600 focus:ring-amber-200" : 
            lead.status === 'Meeting Set' ? "bg-indigo-50 text-indigo-600 focus:ring-indigo-200" : 
            "bg-emerald-50 text-emerald-600 focus:ring-emerald-200"
          )}
        >
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Meeting Set">Meeting Set</option>
          <option value="Closed">Closed</option>
        </select>

        <div className="flex items-center gap-2">
          <button
            onClick={onGenerateWebsitePrompt}
            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
            title="Generate Website Blueprint"
          >
            <Layout className="w-5 h-5" />
          </button>
          <button
            onClick={onGeneratePitch}
            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Generate Pitch"
          >
            <Sparkles className="w-5 h-5" />
          </button>
          {lead.email && (
            <a
              href={`mailto:${lead.email}?subject=Quick question about ${lead.name}&body=Hi team at ${lead.name},%0D%0A%0D%0AI was looking at your website and noticed a few things that could help you get more customers in ${lead.address.split(',')[0]}.%0D%0A%0D%0AWould you be open to a quick chat?`}
              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Send Email"
            >
              <Mail className="w-5 h-5" />
            </a>
          )}
          {lead.website && (
            <a
              href={lead.website}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
          )}
          <button
            onClick={onDelete}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function HealthItem({ label, active, icon }: { label: string, active: boolean, icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <div className="flex items-center gap-2 text-slate-600">
        {icon} {label}
      </div>
      <span className={cn(
        "font-bold",
        active ? "text-emerald-500" : "text-red-500"
      )}>{active ? 'Yes' : 'No'}</span>
    </div>
  );
}

function ContactItem({ icon, value, type }: { icon: React.ReactNode, value?: string, type?: 'email' | 'phone' }) {
  if (!value) return null;
  
  if (type === 'email') {
    return (
      <a href={`mailto:${value}`} className="flex items-center gap-2 hover:text-indigo-600 transition-colors" title="Send Email">
        {icon} {value}
      </a>
    );
  }
  
  if (type === 'phone') {
    return (
      <a href={`tel:${value}`} className="flex items-center gap-2 hover:text-indigo-600 transition-colors" title="Call">
        {icon} {value}
      </a>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {icon} {value}
    </div>
  );
}

function SocialIcon({ url, icon }: { url?: string, icon: React.ReactNode }) {
  if (!url) return <div className="p-1.5 text-slate-200">{icon}</div>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
      {icon}
    </a>
  );
}
