'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import AdminAdvisoryBox from '@/components/AdminAdvisoryBox';
import AdminPostBox from '@/components/AdminPostBox';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  ExternalLink,
  MapPin,
  Lock,
  Loader2,
  Pencil,
  Save,
  X,
  LogOut,
  BadgeCheck,
} from 'lucide-react';

const CATEGORIES = [
  { value: 'dentists', label: 'Dentists' },
  { value: 'chefs', label: 'Hire a Chef' },
  { value: 'events-party', label: 'Events & Party' },
];

interface AdminPro {
  id: number;
  name: string;
  category: string;
  specialty: string;
  barangay: string;
  price_label: string;
  phone: string;
  fb_url: string | null;
  ig_url: string | null;
  lat: string | number | null;
  lng: string | number | null;
  status: 'pending' | 'approved' | 'rejected';
  claimed: boolean;
  verified?: boolean;
}

const safeHref = (u: string | null): string | undefined => {
  if (!u) return undefined;
  try {
    const url = new URL(u);
    return url.protocol === 'https:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
};
export default function AdminDashboardPage() {
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'superadmin' | 'manager' | null>(null);
  const [pros, setPros] = useState<AdminPro[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [editingPro, setEditingPro] = useState<AdminPro | null>(null);
  const [error, setError] = useState('');

  const handleLogout = useCallback(() => {
    setPassword('');
    setRole(null);
    setPros([]);
    setEditingPro(null);
    setError('');
  }, []);

  useEffect(() => {
    if (!role) return;
    let timer = setTimeout(handleLogout, 30 * 60 * 1000);
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(handleLogout, 30 * 60 * 1000);
    };
    window.addEventListener('pointerdown', resetTimer);
    window.addEventListener('keydown', resetTimer);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [role, handleLogout]);

  const fetchListings = async (pwd: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin', {
        headers: { 'x-admin-password': pwd },
      });
      if (res.status === 401) {
        setError('Incorrect password.');
        return;
      }
      if (!res.ok) {
        setError(`Server error (${res.status}). Please try again.`);
        return;
      }
      const data = await res.json();
      setPros(data.pros || []);
      setRole(data.role);
    } catch {
      setError('Network error. Unable to reach server.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (
    id: number,
    name: string,
    action: 'approve' | 'unapprove' | 'reject' | 'verify' | 'unverify'
  ) => {
    if (action === 'reject' && !window.confirm(`Reject listing for "${name}"?`)) {
      return;
    }

    setUpdatingId(id);
    setError('');
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({ id, action }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || `Action failed (${res.status}).`);
        return;
      }

      setPros((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          if (action === 'approve') {
            return { ...p, status: 'approved' };
          }
          if (action === 'unapprove') {
            return { ...p, status: 'pending', verified: false };
          }
          if (action === 'reject') {
            return { ...p, status: 'rejected', verified: false };
          }
          if (action === 'verify') {
            return { ...p, verified: true, claimed: true };
          }
          return { ...p, verified: false };
        })
      );
    } catch {
      setError('Network error while updating status.');
    } finally {
      setUpdatingId(null);
    }
  };



  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPro) return;
    setUpdatingId(editingPro.id);
    setError('');

    try {
      const res = await fetch('/api/admin', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify(editingPro),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update listing.');
      } else if (data.pro) {
        setPros((prev) => prev.map((p) => (p.id === editingPro.id ? data.pro : p)));
        setEditingPro(null);
      }
    } catch {
      setError('Network error while saving changes.');
    } finally {
      setUpdatingId(null);
    }
  };
  if (!role) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchListings(password);
          }}
          className="max-w-sm w-full bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
        >
          <div className="flex items-center gap-2 text-slate-900">
            <Lock className="w-5 h-5 text-teal-700" />
            <h1 className="font-bold text-base">I Love Lucena Admin</h1>
          </div>
          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
          <input
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter Superadmin or Manager password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Unlock Dashboard
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Back to Home" className="p-1.5 rounded-lg hover:bg-slate-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base">Directory Admin</h1>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-900 text-white">
                  {role}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {pros.filter((p) => p.status === 'pending').length} pending review
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchListings(password)}
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 pt-5 space-y-3">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        <AdminAdvisoryBox password={password} />
        <AdminPostBox password={password} />
        {pros.map((pro) => {
          const validFb = safeHref(pro.fb_url);
          const validIg = safeHref(pro.ig_url);
          const categoryOptions = CATEGORIES.some((c) => c.value === editingPro?.category)
            ? CATEGORIES
            : [...CATEGORIES, { value: editingPro?.category || '', label: editingPro?.category || '' }];

          return (
            <div key={pro.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
              {editingPro?.id === pro.id && role === 'superadmin' ? (
                <form onSubmit={handleSaveEdit} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold text-teal-700">Editing Listing #{pro.id}</span>
                    <button
                      type="button"
                      aria-label="Cancel editing"
                      onClick={() => setEditingPro(null)}
                      className="p-1 text-slate-500 hover:text-slate-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={editingPro.name}
                    onChange={(e) => setEditingPro({ ...editingPro, name: e.target.value })}
                    placeholder="Business Name"
                    className="w-full px-3 py-1.5 text-base rounded-lg border border-slate-300"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={editingPro.category}
                      onChange={(e) => setEditingPro({ ...editingPro, category: e.target.value })}
                      className="px-3 py-1.5 text-base rounded-lg border border-slate-300 bg-white"
                    >
                      {categoryOptions.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={editingPro.specialty}
                      onChange={(e) => setEditingPro({ ...editingPro, specialty: e.target.value })}
                      placeholder="Specialty"
                      className="px-3 py-1.5 text-base rounded-lg border border-slate-300"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={editingPro.barangay}
                      onChange={(e) => setEditingPro({ ...editingPro, barangay: e.target.value })}
                      placeholder="Barangay"
                      className="px-3 py-1.5 text-base rounded-lg border border-slate-300"
                    />
                    <input
                      type="text"
                      value={editingPro.price_label}
                      onChange={(e) => setEditingPro({ ...editingPro, price_label: e.target.value })}
                      placeholder="Rate / Price"
                      className="px-3 py-1.5 text-base rounded-lg border border-slate-300"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editingPro.phone}
                      onChange={(e) => setEditingPro({ ...editingPro, phone: e.target.value })}
                      placeholder="Phone"
                      className="px-3 py-1.5 text-base rounded-lg border border-slate-300"
                    />
                    <input
                      type="url"
                      value={editingPro.fb_url || ''}
                      onChange={(e) => setEditingPro({ ...editingPro, fb_url: e.target.value })}
                      placeholder="Facebook URL"
                      className="px-3 py-1.5 text-base rounded-lg border border-slate-300"
                    />
                    <input
                      type="url"
                      value={editingPro.ig_url || ''}
                      onChange={(e) => setEditingPro({ ...editingPro, ig_url: e.target.value })}
                      placeholder="Instagram URL"
                      className="px-3 py-1.5 text-base rounded-lg border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={editingPro.claimed}
                        onChange={(e) => setEditingPro({ ...editingPro, claimed: e.target.checked })}
                      />
                      Claimed (Show Phone & Socials publicly)
                    </label>
                    <button
                      type="submit"
                      disabled={updatingId === pro.id}
                      className="px-4 py-1.5 bg-teal-700 text-white text-xs font-semibold rounded-lg hover:bg-teal-800 flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-sm text-slate-900">{pro.name}</h2>
                      <p className="text-xs text-teal-700 font-medium">
                        {pro.category} • {pro.specialty}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {role === 'superadmin' && (
                        <button
                          type="button"
                          aria-label={`Edit ${pro.name}`}
                          onClick={() => setEditingPro(pro)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 rounded-lg"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                      )}
                      <span
                        className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          pro.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : pro.status === 'approved'
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {pro.status}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {pro.barangay} ({pro.price_label})
                    </p>
                    <p>
                      Phone: <strong>{pro.phone || 'None'}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {validFb && (
                      <a
                        href={validFb}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg flex items-center gap-1"
                      >
                        Verify FB <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {validIg && (
                      <a
                        href={validIg}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-pink-50 text-pink-700 text-xs font-semibold rounded-lg flex items-center gap-1"
                      >
                        Verify IG <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={updatingId === pro.id}
                    onClick={() =>
                      handleAction(pro.id, pro.name, pro.status === 'approved' ? 'unapprove' : 'approve')
                    }
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${
                      pro.status === 'approved'
                        ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                        : 'bg-teal-700 text-white hover:bg-teal-800'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {pro.status === 'approved' ? 'Unapprove' : 'Approve'}
                  </button>

                    <button
                      type="button"
                      disabled={updatingId === pro.id}
                      onClick={() => handleAction(pro.id, pro.name, pro.verified ? 'unverify' : 'verify')}
                      className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 ${
                        pro.verified
                          ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                          : 'bg-sky-700 text-white hover:bg-sky-800'
                      }`}
                    >
                      <BadgeCheck className="w-4 h-4" />
                      {pro.verified ? 'Unverify' : 'Verify Owner'}
                    </button>

                    <button
                      type="button"
                      disabled={updatingId === pro.id || pro.status === 'rejected'}
                      onClick={() => handleAction(pro.id, pro.name, 'reject')}
                      className="flex-1 py-2 bg-slate-100 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-50 disabled:opacity-40 flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
