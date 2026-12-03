'use client';

import { useState, useEffect } from 'react';
import { Megaphone, Trash2, Send, ExternalLink } from 'lucide-react';

interface ActiveAdvisory {
  id: number;
  title: string;
  source_label: string;
  source_url: string | null;
  expires_at: string | null;
}

export default function AdminAdvisoryBox({ password }: { password: string }) {
  const [advisories, setAdvisories] = useState<ActiveAdvisory[]>([]);
  const [title, setTitle] = useState('');
  const [sourceLabel, setSourceLabel] = useState('Lucena City PIO');
  const [sourceUrl, setSourceUrl] = useState('');
  const [hoursValid, setHoursValid] = useState('24');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/advisories', {
      headers: { 'x-admin-password': password },
    })
      .then((res) => (res.ok ? res.json() : { advisories: [] }))
      .then((data) => setAdvisories(data.advisories || []))
      .catch(() => {});
  }, [password]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      const res = await fetch('/api/admin/advisories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({ title, sourceLabel, sourceUrl, hoursValid }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || 'Failed to post advisory.');
      } else if (data.advisory) {
        setAdvisories((prev) => [data.advisory, ...prev]);
        setTitle('');
        setSourceUrl('');
        setMsg('Advisory pinned live on homepage!');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async (id: number) => {
    const res = await fetch('/api/admin/advisories', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setAdvisories((prev) => prev.filter((a) => a.id !== id));
    }
  };

  return (
    <section className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
          <Megaphone className="w-4 h-4 text-amber-700" />
          Pin Urgent Advisory / Walang Pasok Banner
        </h2>
        <span className="text-[11px] font-medium text-amber-800">Manager & Superadmin</span>
      </div>

      {msg && <p className="text-xs font-semibold text-teal-800">{msg}</p>}

      <form onSubmit={handlePost} className="space-y-2.5">
        <input
          type="text"
          required
          placeholder="e.g., WALANG PASOK: Classes suspended in all levels in Lucena City today..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 text-base rounded-xl border border-amber-300 bg-white focus:border-amber-600 outline-none"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Source (e.g., Lucena City PIO)"
            value={sourceLabel}
            onChange={(e) => setSourceLabel(e.target.value)}
            className="px-3 py-1.5 text-base rounded-xl border border-amber-300 bg-white outline-none"
          />
          <input
            type="url"
            placeholder="Official FB/Post Link (Optional)"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="px-3 py-1.5 text-base rounded-xl border border-amber-300 bg-white outline-none"
          />
          <select
            value={hoursValid}
            onChange={(e) => setHoursValid(e.target.value)}
            className="px-3 py-1.5 text-base rounded-xl border border-amber-300 bg-white outline-none"
          >
            <option value="12">Auto-expire in 12 hrs</option>
            <option value="24">Auto-expire in 24 hrs</option>
            <option value="48">Auto-expire in 48 hrs</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold rounded-xl transition disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          {saving ? 'Pinning...' : 'Pin Banner Now'}
        </button>
      </form>

      {advisories.length > 0 && (
        <div className="pt-2 border-t border-amber-200 space-y-2">
          <p className="text-[11px] font-bold uppercase text-amber-900">Currently Active Banners</p>
          {advisories.map((item) => (
            <div
              key={item.id}
              className="bg-white p-2.5 rounded-xl border border-amber-200 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  {item.source_label}
                  {item.source_url && (
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-700 inline-flex items-center gap-0.5 hover:underline"
                    >
                      Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleClear(item.id)}
                className="px-2.5 py-1 bg-red-50 text-red-700 text-xs font-semibold rounded-lg hover:bg-red-100 inline-flex items-center gap-1 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
