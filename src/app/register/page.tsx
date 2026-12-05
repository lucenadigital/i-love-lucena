'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, MapPin, CheckCircle2, Loader2 } from 'lucide-react';

const VALID_CATEGORIES = ['dentists', 'chefs', 'events-party'];

function RegisterFormContent() {
  const searchParams = useSearchParams();
  const claimName = searchParams.get('claim') || '';
  const rawCategory = searchParams.get('category') || 'dentists';
  const initialCategory = VALID_CATEGORIES.includes(rawCategory) ? rawCategory : 'dentists';

  const [form, setForm] = useState({
    name: claimName,
    category: initialCategory,
    specialty: searchParams.get('specialty') || '',
    barangay: searchParams.get('barangay') || '',
    priceLabel: searchParams.get('price') || '',
    phone: '',
    fbUrl: '',
    igUrl: '',
  });
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handlePinLocation = () => {
    if (!navigator.geolocation) {
      setLocationMsg('GPS is not supported on this browser.');
      return;
    }
    setLocating(true);
    setLocationMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocationMsg('Clinic/Store GPS coordinates pinned!');
        setLocating(false);
      },
      () => {
        setLocationMsg('Unable to get location. Please allow GPS permission.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
      } else {
        setSubmitted(true);
      }
    } catch {
      setError('Network error. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };
  if (submitted) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">Application Received!</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Thank you for registering with <strong>I Love Lucena</strong>. We will verify your
            details and publish your listing shortly.
          </p>
          <Link
            href="/"
            className="inline-block w-full py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <Link href="/" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-base text-slate-900">
              {claimName ? 'Claim & Verify Your Listing' : 'List Your Business'}
            </h1>
            <p className="text-xs text-slate-500">Free directory listing for Lucena locals</p>
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-xl mx-auto px-4 pt-5 space-y-4">
        {claimName && (
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900">
            Claiming listing for <strong>{claimName}</strong>. Please review your details and add
            your contact number and social links below.
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Business / Clinic Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Dr. Reyes Dental Clinic or Chef Anna Catering"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 bg-white focus:border-teal-600 outline-none"
            >
              <option value="dentists">Dentist / Dental Clinic</option>
              <option value="chefs">Hire a Chef / Catering</option>
              <option value="events-party">Events & Party (Organizer, Photo/Video, Rentals)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Specialty / Services Offered *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Orthodontics & Cleaning, Wedding Organizer, Fiesta Chef"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Barangay / Landmark *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Gulang-Gulang, Lucena City"
                value={form.barangay}
                onChange={(e) => setForm({ ...form, barangay: e.target.value })}
                className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Starting Rate / Fee
              </label>
              <input
                type="text"
                placeholder="e.g., Consultation ₱500 or From ₱3,500"
                value={form.priceLabel}
                onChange={(e) => setForm({ ...form, priceLabel: e.target.value })}
                className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contact Number (Mobile / Landline) *
            </label>
            <input
              type="tel"
              required
              placeholder="e.g., 09171234567"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Facebook Page Link (Optional)
              </label>
              <input
                type="url"
                placeholder="https://facebook.com"
                value={form.fbUrl}
                onChange={(e) => setForm({ ...form, fbUrl: e.target.value })}
                className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Instagram Link (Optional)
              </label>
              <input
                type="url"
                placeholder="https://instagram.com"
                value={form.igUrl}
                onChange={(e) => setForm({ ...form, igUrl: e.target.value })}
                className="w-full px-3 py-2 text-base rounded-xl border border-slate-300 focus:border-teal-600 outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Clinic / Store GPS Location (Optional — helps nearby customers find you)
            </label>
            <button
              type="button"
              onClick={handlePinLocation}
              disabled={locating}
              className="w-full py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition"
            >
              {locating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MapPin className="w-4 h-4 text-rose-600" />
              )}
              {coords ? `Pinned (${coords.lat}, ${coords.lng})` : 'Pin My Current Location'}
            </button>
            {locationMsg && <p className="text-xs text-teal-700 font-medium">{locationMsg}</p>}
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
          <input type="checkbox" required className="mt-0.5 rounded border-slate-300" />
          <span>
            I confirm that I am authorized to represent this business and consent to publishing my
            contact number and details on the public <strong>I Love Lucena</strong> directory.
          </span>
        </label>

        <p className="text-xs text-slate-600 leading-relaxed bg-slate-100 p-3 rounded-xl">
          To verify ownership, please ensure the mobile number or Facebook Page link you enter
          matches your official public business page (or message{' '}
          <a
            href="https://www.facebook.com/ilovelucena"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-teal-700 underline"
          >
            I Love Lucena
          </a>{' '}
          on Facebook after submitting).
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold rounded-xl shadow-sm transition disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit for Free Listing'}
        </button>
      </form>
    </main>
  );
}

export default function RegisterProPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <RegisterFormContent />
    </Suspense>
  );
}
