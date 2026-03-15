import React, { useState, useEffect } from 'react';
import { Shield, Mail, Key, Loader2, Plus, CheckCircle2, Copy, Clock, User, MessageSquare, Trash2, Building2, Users, ShieldAlert, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { Invitation, User as UserType } from '../../types';

interface AccessRequest {
  id: string;
  email: string;
  name: string;
  business_name: string;
  message: string;
  createdAt: string;
}

interface AdminDashboardProps {
  onInvite: (email: string) => Promise<{ token: string }>;
  onFetchInvitations: () => Promise<Invitation[]>;
}

export default function AdminDashboard({ onInvite, onFetchInvitations }: AdminDashboardProps) {
  const [email, setEmail] = useState('');
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [fetchingRequests, setFetchingRequests] = useState(true);
  const [fetchingUsers, setFetchingUsers] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showConfirmClearAll, setShowConfirmClearAll] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  useEffect(() => {
    loadInvitations();
    loadRequests();
    loadUsers();
  }, []);

  const loadInvitations = async () => {
    setFetching(true);
    try {
      const data = await onFetchInvitations();
      setInvitations(data);
    } catch (err) {
      console.error("Failed to fetch invitations", err);
    } finally {
      setFetching(false);
    }
  };

  const loadRequests = async () => {
    setFetchingRequests(true);
    try {
      const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
      const { db } = await import('../../firebase');
      
      const q = query(collection(db, 'access_requests'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      setRequests(snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AccessRequest[]);
    } catch (err) {
      console.error("Failed to fetch requests", err);
    } finally {
      setFetchingRequests(false);
    }
  };

  const loadUsers = async () => {
    setFetchingUsers(true);
    try {
      const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
      const { db } = await import('../../firebase');
      
      const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      setUsers(snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserType[]);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setFetchingUsers(false);
    }
  };

  const toggleUserRole = async (userId: string, currentRole: string) => {
    setUpdatingUserId(userId);
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const { db } = await import('../../firebase');
      
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error("Failed to update user role", err);
      setError("Failed to update user role. Please try again.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const deleteRequest = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId(null), 3000);
      return;
    }

    setDeletingId(id);
    try {
      const { doc, deleteDoc } = await import('firebase/firestore');
      const { db } = await import('../../firebase');
      
      await deleteDoc(doc(db, 'access_requests', id));
      setRequests(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error("Failed to delete request", err);
      setError("Failed to delete request. Please try again.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const deleteAllRequests = async () => {
    if (requests.length === 0) return;
    if (!showConfirmClearAll) {
      setShowConfirmClearAll(true);
      setTimeout(() => setShowConfirmClearAll(false), 4000);
      return;
    }
    
    setDeletingAll(true);
    try {
      const { doc, deleteDoc } = await import('firebase/firestore');
      const { db } = await import('../../firebase');
      
      await Promise.all(requests.map(r => deleteDoc(doc(db, 'access_requests', r.id))));
      
      setRequests([]);
      setShowConfirmClearAll(false);
    } catch (err) {
      console.error("Failed to delete all requests", err);
      setError("Failed to delete all requests. Please try again.");
    } finally {
      setDeletingAll(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNewToken(null);
    try {
      const { token } = await onInvite(email);
      setNewToken(token);
      setEmail('');
      loadInvitations();
    } catch (err: any) {
      setError(err.message || "Failed to create invitation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Shield className="w-8 h-8 text-indigo-600" /> Admin Control
          </h1>
          <p className="text-slate-500">Manage invitations and platform access.</p>
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-medium flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              {error}
            </div>
            <button onClick={() => setError(null)} className="p-1 hover:bg-red-100 rounded-lg transition-colors">
              <Key className="w-4 h-4 rotate-45" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invite Form */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Plus className="w-5 h-5 text-indigo-600" /> Create New Invitation
        </h2>
        
        <form onSubmit={handleInvite} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              placeholder="client@example.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Key className="w-5 h-5" />}
            {loading ? "Generating..." : "Generate Token"}
          </button>
        </form>

        <AnimatePresence>
          {newToken && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <div>
                  <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Invitation Created</p>
                  <p className="text-sm font-mono text-emerald-600 break-all">{newToken}</p>
                </div>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(newToken)}
                className="p-2 bg-white text-emerald-600 rounded-lg hover:bg-emerald-100 transition-all shadow-sm"
                title="Copy Token"
              >
                <Copy className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Access Requests List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" /> Pending Access Requests
          </h2>
          {requests.length > 0 && (
            <button
              onClick={deleteAllRequests}
              disabled={deletingAll}
              className={cn(
                "text-xs font-bold flex items-center gap-1 px-3 py-1.5 rounded-lg transition-all disabled:opacity-50",
                showConfirmClearAll 
                  ? "bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-100" 
                  : "text-red-500 hover:text-red-600 hover:bg-red-50"
              )}
            >
              {deletingAll ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : showConfirmClearAll ? (
                "Confirm Clear All?"
              ) : (
                <>
                  <Trash2 className="w-3 h-3" />
                  Clear All
                </>
              )}
            </button>
          )}
        </div>

        {fetchingRequests ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
            No access requests yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {requests.map((req) => (
              <div key={req.id} className="bg-white p-6 rounded-2xl border border-slate-100 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{req.name}</h3>
                      <p className="text-sm text-slate-500">{req.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEmail(req.email);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition-all"
                    >
                      Invite
                    </button>
                    <button
                      onClick={() => deleteRequest(req.id)}
                      disabled={deletingId === req.id}
                      className={cn(
                        "p-2 rounded-lg transition-all disabled:opacity-50",
                        confirmDeleteId === req.id 
                          ? "bg-red-600 text-white shadow-lg shadow-red-100" 
                          : "text-slate-400 hover:text-red-500 hover:bg-red-50"
                      )}
                      title={confirmDeleteId === req.id ? "Click again to confirm" : "Delete Request"}
                    >
                      {deletingId === req.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : confirmDeleteId === req.id ? (
                        <span className="text-[10px] font-bold px-1">Confirm?</span>
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span className="font-medium">{req.business_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>{new Date(req.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                {req.message && (
                  <div className="p-4 bg-slate-50 rounded-xl text-sm text-slate-600 italic">
                    "{req.message}"
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invitations List */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" /> Recent Invitations
        </h2>

        {fetching ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
          </div>
        ) : invitations.length === 0 ? (
          <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
            No invitations created yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {invitations.map((inv) => (
              <div key={inv.id} className="bg-white p-6 rounded-2xl border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${inv.used ? 'bg-slate-300' : 'bg-indigo-500'}`}>
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{inv.email}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(inv.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${inv.used ? 'bg-slate-100 text-slate-500' : 'bg-emerald-100 text-emerald-600'}`}>
                    {inv.used ? 'Used' : 'Active'}
                  </div>
                  {!inv.used && (
                    <button
                      onClick={() => navigator.clipboard.writeText(inv.token)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                      title="Copy Token"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Users List */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" /> User Management
        </h2>

        {fetchingUsers ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
            No users found.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {users.map((u) => (
              <div key={u.id} className="bg-white p-6 rounded-2xl border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${u.role === 'admin' ? 'bg-indigo-600' : 'bg-slate-400'}`}>
                    {u.role === 'admin' ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{u.email}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Unknown'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                    {u.role}
                  </div>
                  <button
                    onClick={() => toggleUserRole(u.id, u.role)}
                    disabled={updatingUserId === u.id}
                    className={cn(
                      "px-3 py-1.5 text-xs font-bold rounded-lg transition-all disabled:opacity-50 flex items-center gap-1",
                      u.role === 'admin' 
                        ? "bg-red-50 text-red-600 hover:bg-red-100" 
                        : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                    )}
                  >
                    {updatingUserId === u.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : u.role === 'admin' ? (
                      <>Revoke Admin</>
                    ) : (
                      <>Make Admin</>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
