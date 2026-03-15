import React, { useState, useEffect } from 'react';
import { Shield, Target, Zap, Layout, ArrowRight, Globe, BarChart3, Users, MessageSquare, Loader2, Star, TrendingUp, Instagram, CreditCard, Sparkles, Clock, LayoutDashboard, Plane, Lock, Calendar, Menu, CheckCircle2, Plus, Minus, Building2, Search, MapPin, FileSpreadsheet, Save, Phone } from 'lucide-react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

interface LandingPageProps {
  onSwitchToLogin: () => void;
}

export default function LandingPage({ onSwitchToLogin }: LandingPageProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.05], [1, 0.95]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { collection, addDoc } = await import('firebase/firestore');
      const { db } = await import('../../firebase');
      
      await addDoc(collection(db, 'access_requests'), {
        email,
        name,
        business_name: businessName,
        message,
        createdAt: new Date().toISOString()
      });
      
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-500/30 selection:text-indigo-900 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">LocalBiz Prospector <span className="text-indigo-600">Pro</span></span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-500">
            <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
            <a href="#benefits" className="hover:text-indigo-600 transition-colors">Benefits</a>
            <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">How it Works</a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors">FAQ</a>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={onSwitchToLogin}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
            >
              Start Prospecting
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Trusted By Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold border border-indigo-100 shadow-sm">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <img 
                    key={i}
                    src={`https://i.pravatar.cc/100?img=${i + 10}`} 
                    className="w-5 h-5 rounded-full border-2 border-white" 
                    alt="" 
                  />
                ))}
              </div>
              <span>Trusted by 5,000+ Sales Teams</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.1]">
              Find Local Leads <br />
              <span className="text-indigo-600">With AI Precision</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Discover, qualify, and export local business leads using <br />
              natural language and Google Maps grounding.
            </p>

            <div className="flex flex-col items-center gap-4">
              <button 
                onClick={onSwitchToLogin}
                className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/25 flex items-center gap-2"
              >
                Find Leads For Free <ArrowRight className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
                <CreditCard className="w-4 h-4" />
                No credit card required
              </div>
            </div>
          </motion.div>

          {/* Floating Icons */}
          <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
            <FloatingIcon icon={<Zap className="text-indigo-500" />} className="top-1/4 left-1/4" delay={0} />
            <FloatingIcon icon={<TrendingUp className="text-orange-500" />} className="top-1/3 right-1/4" delay={1} />
            <FloatingIcon icon={<Users className="text-indigo-500" />} className="bottom-1/4 left-1/3" delay={2} />
            <FloatingIcon icon={<Shield className="text-indigo-600" />} className="bottom-1/3 right-1/3" delay={1.5} />
          </div>

          {/* Dashboard Preview */}
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="mt-20 relative max-w-6xl mx-auto"
          >
            <div className="bg-white rounded-[2.5rem] p-4 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-200">
              <div className="bg-slate-50 rounded-[2rem] overflow-hidden border border-slate-100 flex flex-col md:flex-row min-h-[600px]">
                {/* Sidebar / Search Panel */}
                <div className="w-80 bg-white border-r border-slate-200 p-6 hidden md:flex flex-col">
                  <div className="flex items-center gap-2 mb-8">
                    <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-slate-900 text-lg">Prospector Pro</span>
                  </div>
                  
                  <div className="space-y-6 flex-1">
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Business Type</label>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700 flex items-center gap-2">
                        <Search className="w-4 h-4 text-slate-400" />
                        Dentists
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Location</label>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        Austin, TX
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Number of Leads</label>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700 flex items-center justify-between">
                        <span>10</span>
                        <div className="w-24 h-1.5 bg-indigo-200 rounded-full overflow-hidden">
                          <div className="w-1/2 h-full bg-indigo-600"></div>
                        </div>
                      </div>
                    </div>
                    <button className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Find Leads
                    </button>
                  </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-8 bg-slate-50 flex flex-col">
                  {/* Tabs */}
                  <div className="flex items-center gap-2 mb-8 bg-white p-1.5 rounded-xl border border-slate-200 w-fit">
                    <div className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-bold flex items-center gap-2">
                      <Search className="w-4 h-4" />
                      Search Leads
                    </div>
                    <div className="px-4 py-1.5 text-slate-500 rounded-lg text-sm font-medium flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      CRM
                    </div>
                  </div>

                  {/* Results Header */}
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-900 text-xl">Prospects Found</h3>
                    <div className="flex items-center gap-2">
                      <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4" />
                        Export
                      </button>
                    </div>
                  </div>

                  {/* Results List */}
                  <div className="space-y-4 flex-1">
                    {/* Lead Card 1 */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                            Austin Family Dentistry
                            <span className="flex items-center gap-1 text-xs font-medium bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.8
                            </span>
                          </h4>
                          <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" /> 123 Main St, Austin, TX
                          </p>
                        </div>
                        <button className="text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                          <Save className="w-3 h-3" /> Save Lead
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-md">
                          <Phone className="w-3 h-3 text-slate-400" /> (512) 555-0198
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-md">
                          <Globe className="w-3 h-3 text-slate-400" /> austinfamilydentistry.com
                        </div>
                      </div>
                    </div>

                    {/* Lead Card 2 */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                            Smile Care Austin
                            <span className="flex items-center gap-1 text-xs font-medium bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.5
                            </span>
                          </h4>
                          <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" /> 456 Oak Ave, Austin, TX
                          </p>
                        </div>
                        <button className="text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                          <Save className="w-3 h-3" /> Save Lead
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-md">
                          <Phone className="w-3 h-3 text-slate-400" /> (512) 555-0234
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-md opacity-50">
                          <Globe className="w-3 h-3 text-slate-400" /> No website
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Logos Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-12">Blindly trusted by</p>
          <div className="flex flex-wrap items-center justify-center gap-12 md:gap-24 opacity-40 grayscale">
            <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" className="h-8" alt="Amazon" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" className="h-8" alt="Google" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg" className="h-8" alt="IBM" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg" className="h-8" alt="Netflix" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/b/b9/Slack_Technologies_Logo.svg" className="h-8" alt="Slack" />
          </div>
        </div>
      </section>

      {/* Unique Features Section */}
      <section className="py-32 px-6 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-sm font-medium">
              Unique Features
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
              Automate Your<br />Lead Generation
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Stop wasting hours manually searching for leads.<br />Let AI find and qualify them for you instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* AI-Powered Search */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <div className="bg-slate-50 rounded-2xl p-6 mb-8 h-64 flex items-center justify-center border border-slate-100">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 w-full max-w-sm relative overflow-hidden">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-slate-900">AI Search Query</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
                    <p className="text-xs text-slate-600 font-medium">"Find highly-rated HVAC companies in Austin, TX that don't have a website yet."</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full w-fit">
                    <CheckCircle2 className="w-3 h-3" />
                    Found 42 matching leads
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">AI-Powered Search</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Find businesses matching your exact criteria<br />using natural language prompts.
              </p>
            </div>

            {/* Google Maps Grounding */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <div className="bg-slate-50 rounded-2xl p-6 mb-8 h-64 relative overflow-hidden border border-slate-100 flex items-center justify-center">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.05)_0%,transparent_70%)]" />
                
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 bg-white rounded-full shadow-md flex items-center justify-center mb-8 relative z-20">
                    <Globe className="w-8 h-8 text-indigo-500" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
                  </div>
                  
                  {/* Floating Map Pins */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none">
                    <div className="absolute top-0 left-4 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100 text-[10px] font-medium text-slate-600 -rotate-6 flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400"/> 4.8 Rating</div>
                    <div className="absolute top-8 right-8 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100 text-[10px] font-medium text-indigo-600 rotate-3">Verified Address</div>
                    <div className="absolute bottom-12 left-2 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100 text-[10px] font-medium text-slate-600 rotate-2">Open Now</div>
                    <div className="absolute bottom-4 right-12 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100 text-[10px] font-medium text-slate-600 -rotate-3">Phone Number</div>
                    <div className="absolute top-1/2 -right-4 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100 text-[10px] font-medium text-slate-600 rotate-6">Website URL</div>
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Google Maps Grounding</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Get verified, up-to-date local business data<br />directly from Google Maps in real-time.
              </p>
            </div>

            {/* One-Click Export */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <div className="bg-slate-50 rounded-2xl p-6 mb-8 h-64 flex items-center justify-center border border-slate-100">
                <div className="w-full max-w-sm space-y-3">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 font-bold">CSV</div>
                      <span className="text-sm font-medium text-slate-900">Export to CSV</span>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold">SF</div>
                      <span className="text-sm font-medium text-slate-900">Send to Salesforce</span>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 font-bold">HS</div>
                      <span className="text-sm font-medium text-slate-900">Sync with HubSpot</span>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">One-Click Export</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Export your qualified leads to CSV or your<br />favorite CRM instantly with one click.
              </p>
            </div>

            {/* Verified Contact Data */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <div className="bg-slate-50 rounded-2xl p-6 mb-8 h-64 flex items-center justify-center border border-slate-100 relative overflow-hidden">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 w-full max-w-sm relative z-10">
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="text-sm font-bold text-slate-900">Lead Profile</h4>
                    <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Verified</span>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><Users className="w-4 h-4" /></div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Owner Name</p>
                        <p className="text-[10px] text-slate-500">Found via LinkedIn</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><MessageSquare className="w-4 h-4" /></div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">contact@business.com</p>
                        <p className="text-[10px] text-slate-500">Verified Deliverable</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Verified Contact Data</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                We automatically find and verify emails and<br />decision-makers for your local leads.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-32 px-6 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-sm font-medium">
              Benefits
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
              Why Sales Teams<br />Love Prospector
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Everything you need to build high-quality lead lists<br />faster and close more deals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureItem 
              icon={<CheckCircle2 className="w-5 h-5" />} 
              title="Verified Data" 
              description="No more stale leads. Get real-time, accurate data directly from Google Maps." 
            />
            <FeatureItem 
              icon={<Clock className="w-5 h-5" />} 
              title="Save Hours of Research" 
              description="Let AI do the heavy lifting of finding, filtering, and qualifying prospects." 
            />
            <FeatureItem 
              icon={<Target className="w-5 h-5" />} 
              title="Targeted Outreach" 
              description="Filter by ratings, reviews, open hours, and specific business attributes." 
            />
            <FeatureItem 
              icon={<Globe className="w-5 h-5" />} 
              title="Global Coverage" 
              description="Find local businesses in any city, state, or country around the world." 
            />
            <FeatureItem 
              icon={<LayoutDashboard className="w-5 h-5" />} 
              title="Export Ready" 
              description="Download clean, formatted data ready for your cold email or calling campaigns." 
            />
            <FeatureItem 
              icon={<Sparkles className="w-5 h-5" />} 
              title="Simple to Use" 
              description="No complex filters. Just type what you're looking for in plain English." 
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-32 px-6 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-sm font-medium">
              How It Works
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
              Get Qualified Leads<br />In 3 Simple Steps
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              From search to outreach—uncover local prospects, verify<br />their data, and grow your pipeline in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col h-[400px] overflow-hidden relative">
              <div className="relative z-10 mb-8">
                <h3 className="text-xl font-bold text-slate-900 mb-3">Describe Your Ideal Customer</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Tell the AI what kind of local businesses you're looking for using plain English.
                </p>
              </div>
              <div className="flex-1 relative mt-auto flex items-end justify-center">
                {/* Concentric circles */}
                <div className="absolute bottom-0 translate-y-1/2 w-[300px] h-[300px] rounded-full border border-slate-100 flex items-center justify-center">
                  <div className="w-[200px] h-[200px] rounded-full border border-slate-100 flex items-center justify-center">
                    <div className="w-[100px] h-[100px] rounded-full border border-indigo-100 bg-indigo-50/50 flex items-center justify-center">
                      <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                        <MessageSquare className="w-6 h-6" />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Floating icons */}
                <div className="absolute top-10 left-4 w-10 h-10 bg-white rounded-xl shadow-md border border-slate-100 flex items-center justify-center text-slate-800 font-bold text-lg -rotate-12">"</div>
                <div className="absolute top-4 right-8 w-10 h-10 bg-white rounded-xl shadow-md border border-slate-100 flex items-center justify-center text-orange-500 font-bold text-lg rotate-12">?</div>
                <div className="absolute bottom-20 left-8 w-10 h-10 bg-white rounded-xl shadow-md border border-slate-100 flex items-center justify-center text-indigo-500 font-bold text-lg rotate-6">!</div>
                <div className="absolute bottom-16 right-4 w-10 h-10 bg-white rounded-xl shadow-md border border-slate-100 flex items-center justify-center text-indigo-600 font-bold text-lg -rotate-6">"</div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col h-[400px] overflow-hidden relative">
              <div className="relative z-10 mb-8">
                <h3 className="text-xl font-bold text-slate-900 mb-3">AI Scours Google Maps</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Our system finds and verifies matching businesses in real-time.
                </p>
              </div>
              <div className="flex-1 relative mt-auto flex items-end justify-center">
                {/* Floating pills */}
                <div className="absolute top-4 left-0 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100 flex items-center gap-2 -rotate-6">
                  <span className="text-[10px] font-medium text-slate-600">Checking Reviews</span>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">...</span>
                </div>
                <div className="absolute top-0 right-0 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100 flex items-center gap-2 rotate-6">
                  <span className="text-[10px] font-medium text-slate-600">Verifying Email</span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">✓</span>
                </div>
                
                {/* Gauge */}
                <div className="relative w-64 h-32 overflow-hidden mt-16">
                  <div className="absolute bottom-0 left-0 w-full h-[200%] rounded-full border-[24px] border-indigo-50" />
                  <div className="absolute bottom-0 left-0 w-full h-[200%] rounded-full border-[24px] border-indigo-500 clip-path-half rotate-45" />
                  <div className="absolute bottom-0 left-0 w-full h-[200%] rounded-full border-[24px] border-indigo-600 clip-path-half -rotate-45 opacity-50" />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rounded-full shadow-md z-10" />
                  <div className="absolute bottom-2 left-1/2 w-1 h-16 bg-indigo-600 origin-bottom rounded-full rotate-45 z-0" style={{ transformOrigin: 'bottom center', transform: 'translateX(-50%) rotate(30deg)' }} />
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col h-[400px] overflow-hidden relative">
              <div className="relative z-10 mb-8">
                <h3 className="text-xl font-bold text-slate-900 mb-3">Export and Outreach</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Download your qualified lead list and start closing deals immediately.
                </p>
              </div>
              <div className="flex-1 relative mt-auto flex items-end justify-center pb-4">
                {/* Envelope/Inbox */}
                <div className="relative w-48 h-32 bg-slate-50 rounded-b-xl border border-slate-200 flex items-end justify-center pb-4 z-10">
                  {/* Envelope flap back */}
                  <div className="absolute top-0 left-0 w-full h-full overflow-hidden rounded-t-xl -z-20">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-slate-100 rotate-45 border border-slate-200" />
                  </div>
                  {/* Envelope flap front */}
                  <div className="absolute bottom-0 left-0 w-full h-full overflow-hidden rounded-b-xl z-20 pointer-events-none">
                    <div className="absolute bottom-0 left-0 w-full h-full bg-white/80 backdrop-blur-sm border-t border-slate-100" style={{ clipPath: 'polygon(0 100%, 50% 30%, 100% 100%)' }} />
                    <div className="absolute bottom-0 left-0 w-full h-full bg-white/50 backdrop-blur-sm border-t border-slate-100" style={{ clipPath: 'polygon(0 0, 50% 50%, 0 100%)' }} />
                    <div className="absolute bottom-0 left-0 w-full h-full bg-white/50 backdrop-blur-sm border-t border-slate-100" style={{ clipPath: 'polygon(100% 0, 50% 50%, 100% 100%)' }} />
                  </div>
                  
                  {/* Insight pills coming out */}
                  <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-full flex flex-col items-center gap-2 z-0">
                    <div className="bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100 text-[8px] font-bold text-indigo-600 -translate-y-8 opacity-60">CSV Export</div>
                    <div className="flex gap-2 -translate-y-4">
                      <div className="bg-indigo-600 px-3 py-1.5 rounded-full text-[8px] font-bold text-white -rotate-12 shadow-md">Salesforce</div>
                      <div className="bg-white px-3 py-1.5 rounded-full border border-slate-200 text-[8px] font-bold text-slate-700 rotate-6 shadow-md">HubSpot</div>
                    </div>
                    <div className="bg-white px-4 py-2 rounded-full border border-slate-200 text-[10px] font-bold text-slate-900 shadow-md flex items-center gap-2">
                      <TrendingUp className="w-3 h-3 text-emerald-500" />
                      Ready for Outreach
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section id="integrations" className="py-32 px-6 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-[2.5rem] p-8 md:p-16 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 text-left">
              <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-sm font-medium">
                Integrations
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
                Seamless Integrations
              </h2>
              <p className="text-lg text-slate-500 mb-8 max-w-md">
                Connect Prospector with your favorite tools to streamline workflows and push leads directly to your CRM.
              </p>
              <button className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
                View All Integrations
              </button>
            </div>
            
            <div className="flex-1 w-full">
              <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 space-y-4">
                <IntegrationItem icon="SF" name="Salesforce" color="text-indigo-600" bg="bg-indigo-100" />
                <IntegrationItem icon="HS" name="HubSpot" color="text-orange-600" bg="bg-orange-100" />
                <IntegrationItem icon="AP" name="Apollo" color="text-slate-900" bg="bg-slate-200" />
                <IntegrationItem icon="CSV" name="CSV Export" color="text-emerald-500" bg="bg-emerald-100" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 px-6 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-sm font-medium">
              Testimonials
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
              Hear What Sales Teams<br />Say About Us
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              See what top teams say after switching<br />to a smarter way of finding local leads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TestimonialItem 
              quote="We used Prospector to find local plumbers in Texas. It saved us hours of manual Google Maps searching and the email bounce rate was incredibly low."
              author="Carter June"
              avatar="https://i.pravatar.cc/100?img=11"
            />
            <TestimonialItem 
              quote="I've tried nearly every lead gen tool out there, and Prospector is by far the most accurate for local businesses. The AI search is a game changer."
              author="Elena Park"
              avatar="https://i.pravatar.cc/100?img=5"
            />
            <TestimonialItem 
              quote="It's like having a dedicated research assistant. We use Prospector to build targeted lists for our cold outreach campaigns in minutes instead of days."
              author="James Nair"
              avatar="https://i.pravatar.cc/100?img=12"
            />
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-32 px-6 bg-[#f8fafc]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-sm font-medium">
              FAQ's
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
              Common Questions<br />With Clear Answers
            </h2>
            <p className="text-lg text-slate-500 max-w-md mx-auto">
              Here are answers to the most common<br />things people ask before getting started.
            </p>
          </div>

          <div className="space-y-4">
            <FAQItem 
              question="How does Prospector find local leads?" 
              answer="We use AI to interpret your search query and then pull verified, real-time data directly from Google Maps to ensure accuracy."
              defaultOpen={true}
            />
            <FAQItem 
              question="Do I need technical skills to use Prospector?" 
              answer="Not at all. Just type what you're looking for in plain English, like 'roofers in Chicago with 4+ stars', and we handle the rest."
            />
            <FAQItem 
              question="Can Prospector integrate with my CRM?" 
              answer="Yes, we offer seamless integrations with popular tools like Salesforce and HubSpot, plus one-click CSV exports."
            />
            <FAQItem 
              question="Is the contact data verified?" 
              answer="Yes, we automatically verify email addresses and phone numbers to ensure high deliverability for your outreach campaigns."
            />
            <FAQItem 
              question="Can I try Prospector before committing?" 
              answer="Absolutely! You can start searching for leads for free to see the quality of our data before upgrading."
            />
          </div>
        </div>
      </section>

      {/* Blogs Section */}
      <section className="py-32 px-6 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center px-4 py-1.5 mb-6 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-sm font-medium">
              Blogs
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight mb-6">
              Helpful Insights<br />For Sales Teams
            </h2>
            <p className="text-lg text-slate-500 max-w-md mx-auto">
              Explore our latest articles to help your<br />sales team succeed and close more deals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* Featured Blog */}
            <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row gap-8 group hover:shadow-md transition-all cursor-pointer">
              <div className="w-full md:w-1/2 h-64 md:h-auto rounded-2xl overflow-hidden">
                <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2940&auto=format&fit=crop" alt="Team meeting" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-center py-4">
                <div className="inline-flex items-center justify-center px-3 py-1 mb-4 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-bold self-start">
                  Prospecting
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4 leading-tight group-hover:text-indigo-600 transition-colors">
                  Streamlining Local<br />Lead Generation
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-8">
                  A clear look at how efficient prospecting helps sales teams reduce friction, stay aligned, and scale without unnecessary...
                </p>
                <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold mt-auto">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                  5 min read
                </div>
              </div>
            </div>

            {/* Side Blogs */}
            <div className="flex flex-col gap-6">
              <BlogCard 
                image="https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=2938&auto=format&fit=crop"
                category="Growth"
                title="Growing a Sales Pipeline Without Breaking Systems"
                description="How sustainable growth comes from strong foundations, clear processes, an..."
              />
            </div>
            
            <div className="flex flex-col gap-6">
              <BlogCard 
                image="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=2940&auto=format&fit=crop"
                category="Workflows"
                title="Designing Cold Outreach Workflows That Scale"
                description="A practical guide to building clear, reliable workflows that support growth without..."
              />
            </div>
            
            <div className="flex flex-col gap-6">
              <BlogCard 
                image="https://images.unsplash.com/photo-1553877522-43269d4ea984?q=80&w=2940&auto=format&fit=crop"
                category="Automation"
                title="The Real Cost of Manual Prospecting"
                description="A practical look at simplifying workflows, reducing manual work, and scaling..."
              />
            </div>
          </div>

          <div className="text-center">
            <button className="inline-flex items-center gap-2 text-slate-900 font-bold hover:text-indigo-600 transition-colors">
              View all <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Request Access Section */}
      <section id="request-access" className="py-32 px-6 bg-white border-t border-slate-200">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight mb-4">
              Request Early Access
            </h2>
            <p className="text-lg text-slate-500">
              Join the waitlist to get exclusive access to LocalBiz Prospector Pro.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 md:p-12 border border-slate-200 shadow-xl shadow-slate-200/50">
            {submitted ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Request Received!</h3>
                <p className="text-slate-500 text-lg">
                  Thanks for your interest. We'll be in touch soon with your access details.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-100">
                    {error}
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-900">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 outline-none transition-all bg-slate-50 focus:bg-white"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-900">Work Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 outline-none transition-all bg-slate-50 focus:bg-white"
                      placeholder="john@company.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-900">Business Name</label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 outline-none transition-all bg-slate-50 focus:bg-white"
                    placeholder="Acme Corp"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-900">How do you plan to use Prospector?</label>
                  <textarea
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 outline-none transition-all bg-slate-50 focus:bg-white resize-none"
                    placeholder="Tell us about your use case..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Request Access <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 bg-[#f8fafc] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                  <Target className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900">Prospector</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed mb-8">
                Find and export local business leads using AI and Google Maps grounding.
              </p>
              <button 
                onClick={onSwitchToLogin}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
              >
                Start Prospecting
              </button>
            </div>
            
            <FooterColumn title="Sections" links={['Features', 'Benefits', 'Integrations', 'FAQ']} />
            <FooterColumn title="Socials" links={['Instagram', 'Twitter/X', 'Linkedin']} />
            <FooterColumn title="Pages" links={['Home', 'Newsletter', 'Blogs', '404']} />
          </div>
          <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-900 text-sm font-medium">Template by Asad Khaleel</p>
            <p className="text-slate-900 text-sm font-medium">&copy; 2026 Prospector Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FloatingIcon({ icon, className, delay }: { icon: React.ReactNode, className: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.5 }}
      className={cn(
        "absolute p-4 bg-white rounded-2xl shadow-xl border border-slate-100 animate-float",
        className
      )}
    >
      {icon}
    </motion.div>
  );
}

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={cn(
      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer",
      active ? "bg-indigo-50 text-indigo-600" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
    )}>
      {icon}
      {label}
    </div>
  );
}

function IntegrationItem({ icon, name, color, bg }: { icon: string, name: string, color: string, bg: string }) {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg", bg, color)}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-4 h-4 rounded-full bg-indigo-500 flex items-center justify-center">
            <CheckCircle2 className="w-3 h-3 text-white" />
          </div>
          <span className="text-sm font-bold text-slate-900">{name}</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 bg-slate-100 rounded-full w-3/4" />
          <div className="h-1.5 bg-slate-100 rounded-full w-1/2" />
        </div>
      </div>
    </div>
  );
}

function TestimonialItem({ quote, author, avatar }: { quote: string, author: string, avatar: string }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-full">
      <div className="p-8 flex-1">
        <div className="text-slate-900 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M14.017 18L14.017 10.609C14.017 4.905 17.748 1.039 23 0L23.995 2.151C21.563 3.068 20 5.789 20 8H24V18H14.017ZM0 18V10.609C0 4.905 3.748 1.038 9 0L9.996 2.151C7.563 3.068 6 5.789 6 8H9.983L9.983 18L0 18Z" />
          </svg>
        </div>
        <p className="text-slate-500 text-sm leading-relaxed">
          {quote}
        </p>
      </div>
      <div className="p-6 border-t border-slate-100 flex items-center gap-4">
        <img src={avatar} alt={author} className="w-12 h-12 rounded-xl object-cover" />
        <div>
          <h4 className="font-bold text-slate-900 text-sm">{author}</h4>
          <div className="flex gap-1 mt-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BlogCard({ image, category, title, description }: { image: string, category: string, title: string, description: string }) {
  return (
    <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm flex flex-col h-full group hover:shadow-md transition-all cursor-pointer">
      <div className="w-full h-48 rounded-2xl overflow-hidden mb-4 relative">
        <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-4 right-4 inline-flex items-center justify-center px-3 py-1 rounded-full border border-indigo-200 bg-white/90 backdrop-blur-sm text-indigo-600 text-[10px] font-bold">
          {category}
        </div>
      </div>
      <div className="flex flex-col flex-1 px-2 pb-2">
        <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug group-hover:text-indigo-600 transition-colors">
          {title}
        </h3>
        <p className="text-slate-500 text-xs leading-relaxed mt-auto">
          {description}
        </p>
      </div>
    </div>
  );
}

function FAQItem({ question, answer, defaultOpen = false }: { question: string, answer: string, defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
      >
        <span className="font-medium text-slate-900">{question}</span>
        {isOpen ? (
          <Minus className="w-5 h-5 text-slate-900 flex-shrink-0" />
        ) : (
          <Plus className="w-5 h-5 text-slate-900 flex-shrink-0" />
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-6 pb-5 text-sm text-slate-500 border-t border-slate-100 pt-5">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-left group hover:shadow-md transition-all">
      <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 mb-6">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function FooterColumn({ title, links }: { title: string, links: string[] }) {
  return (
    <div className="space-y-4">
      <h4 className="text-sm font-bold text-slate-900">{title}</h4>
      <ul className="space-y-2">
        {links.map(link => (
          <li key={link}>
            <a href="#" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">{link}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
