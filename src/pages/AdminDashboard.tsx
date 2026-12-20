import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw, UtensilsCrossed, Check } from 'lucide-react';
import {
  fetchAdminOverview,
  seedMenuItemsIfAdmin,
  updateContactStatus,
  updateReservationStatus,
} from '../services/firestore';
import { ContactMessage, ContactStatus, Reservation, ReservationStatus } from '../types';
import { AnimatedCounter, PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const RESERVATION_STATUSES: ReservationStatus[] = [
  'pending',
  'confirmed',
  'seated',
  'completed',
  'cancelled',
  'no_show',
];

export function AdminDashboard() {
  useDocumentMeta({
    title: 'Admin Console – LUMIÈRE',
    description: 'Manage restaurant reservations, contact enquiries, and customer statistics.',
    canonicalPath: '/admin',
  });

  const [tab, setTab] = useState<'reservations' | 'enquiries'>('reservations');
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seedNote, setSeedNote] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOverview();
      setReservations(data.reservations);
      setMessages(data.messages);
      setCustomerCount(data.customerCount);
    } catch {
      setError('Unable to load admin records. Ensure your administrator account is verified.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleStatusChange = async (id: string, nextStatus: ReservationStatus) => {
    setBusyId(id);
    try {
      await updateReservationStatus(id, nextStatus);
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleMessageStatus = async (id: string, nextStatus: ContactStatus) => {
    setBusyId(id);
    try {
      await updateContactStatus(id, nextStatus);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: nextStatus } : m))
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedMenu = async () => {
    setSeedNote('');
    try {
      const count = await seedMenuItemsIfAdmin();
      setSeedNote(`Synced ${count} menu items into Firestore menu_items collection.`);
    } catch {
      setSeedNote('Could not sync menu catalog. Check permissions.');
    }
  };

  const newEnquiriesCount = messages.filter((m) => m.status === 'new').length;
  const pendingResCount = reservations.filter((r) => r.status === 'pending').length;

  return (
    <PageTransition>
      <section className="pt-28 pb-20 lg:pt-36 bg-[#FBF8F2] min-h-screen">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#0D1F17]/14 mb-10">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-2">Hospitality Management</p>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#0D1F17]">Admin Dashboard</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSeedMenu}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#1B4332]/20 bg-white text-xs text-[#0D1F17] hover:border-[#C86D4B] hover:text-[#B85634] transition-colors cursor-pointer whitespace-nowrap"
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-[#B85634]" />
                Sync Menu to Firestore
              </button>
              <button
                type="button"
                onClick={loadOverview}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.1em] hover:bg-[#2D6A4F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>
          </div>

          {seedNote && (
            <div className="mb-6 p-4 rounded-xl bg-[#EDF7F0] border border-[#2D6A4F]/35 text-xs text-[#0D1F17] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0 text-[#2D6A4F]" />
              <span>{seedNote}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-[#FDF2F0] border border-[#C86D4B]/40 text-sm text-[#9B3325]">
              {error}
            </div>
          )}

          {/* KPI Summary Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            <div className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-xs p-6">
              <div className="text-xs text-[#24302A] mb-2">Total Reservations</div>
              <div className="font-serif text-3xl text-[#0D1F17]">
                <AnimatedCounter value={reservations.length} />
              </div>
            </div>
            <div className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-xs p-6">
              <div className="text-xs text-[#24302A] mb-2">Pending Approval</div>
              <div className="font-serif text-3xl text-[#B85634]">
                <AnimatedCounter value={pendingResCount} />
              </div>
            </div>
            <div className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-xs p-6">
              <div className="text-xs text-[#24302A] mb-2">New Enquiries</div>
              <div className="font-serif text-3xl text-[#0D1F17]">
                <AnimatedCounter value={newEnquiriesCount} />
              </div>
            </div>
            <div className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-xs p-6">
              <div className="text-xs text-[#24302A] mb-2">Registered Customers</div>
              <div className="font-serif text-3xl text-[#0D1F17]">
                <AnimatedCounter value={customerCount} />
              </div>
            </div>
          </div>

          {/* Section Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EDF2EC] border border-[#0D1F17]/14 w-fit mb-6">
            <button
              type="button"
              onClick={() => setTab('reservations')}
              className={`px-5 py-2 rounded-lg text-xs tracking-[0.08em] cursor-pointer transition-colors ${
                tab === 'reservations' ? 'bg-white text-[#0D1F17] font-semibold shadow-xs' : 'text-[#24302A] hover:text-[#0D1F17]'
              }`}
            >
              Reservations ({reservations.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('enquiries')}
              className={`px-5 py-2 rounded-lg text-xs tracking-[0.08em] cursor-pointer transition-colors ${
                tab === 'enquiries' ? 'bg-white text-[#0D1F17] font-semibold shadow-xs' : 'text-[#24302A] hover:text-[#0D1F17]'
              }`}
            >
              Contact Enquiries ({messages.length})
            </button>
          </div>

          {loading ? (
            <div className="bg-white border border-[#0D1F17]/14 rounded-2xl py-20 flex items-center justify-center gap-2 text-sm text-[#24302A]">
              <Loader2 className="w-5 h-5 animate-spin text-[#B85634]" />
              Loading records...
            </div>
          ) : tab === 'reservations' ? (
            <div className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-xs overflow-x-auto">
              {reservations.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#24302A]">No reservations recorded yet.</div>
              ) : (
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-[#0D1F17]/14 text-xs text-[#18241E] bg-[#EDF2EC]">
                      <th className="py-3.5 px-5 font-semibold">Reference</th>
                      <th className="py-3.5 px-5 font-semibold">Guest</th>
                      <th className="py-3.5 px-5 font-semibold">Date &amp; Time</th>
                      <th className="py-3.5 px-5 font-semibold">Party</th>
                      <th className="py-3.5 px-5 font-semibold">Requests</th>
                      <th className="py-3.5 px-5 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1B4332]/10 text-sm">
                    {reservations.map((res) => (
                      <tr key={res.id} className="hover:bg-[#FBF8F2]">
                        <td className="py-4 px-5 font-mono text-xs font-medium text-[#0D1F17] whitespace-nowrap">
                          {res.reservationCode}
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-medium text-[#0D1F17]">{res.customerName}</div>
                          <div className="text-xs text-[#24302A]">
                            {res.email} · {res.phone}
                          </div>
                        </td>
                        <td className="py-4 px-5 tabular-nums whitespace-nowrap text-[#111815]">
                          {res.date} · {res.time}
                        </td>
                        <td className="py-4 px-5 tabular-nums text-[#111815]">{res.guests}</td>
                        <td className="py-4 px-5 text-xs text-[#24302A] max-w-[220px] truncate">
                          {res.specialRequests || '—'}
                        </td>
                        <td className="py-4 px-5">
                          <select
                            aria-label={`Update status for ${res.reservationCode}`}
                            value={res.status}
                            disabled={busyId === res.id}
                            onChange={(e) =>
                              handleStatusChange(res.id, e.target.value as ReservationStatus)
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#FBF8F2] border border-[#0D1F17]/18 text-xs text-[#111815] capitalize focus:outline-none focus:border-[#C86D4B]"
                          >
                            {RESERVATION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st.replace('_', ' ')}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="bg-white border border-[#0D1F17]/14 rounded-2xl p-12 text-center text-sm text-[#24302A]">
                  No contact enquiries received yet.
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-xs p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#24302A] mb-1">
                          <span className="font-medium text-[#B85634] capitalize">{msg.status.replace('_', ' ')}</span>
                          <span aria-hidden="true">·</span>
                          <span>{msg.fullName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{msg.email}</span>
                          {msg.phone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{msg.phone}</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-serif text-xl text-[#0D1F17]">{msg.subject}</h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {msg.status !== 'resolved' && (
                          <button
                            type="button"
                            disabled={busyId === msg.id}
                            onClick={() => handleMessageStatus(msg.id, 'resolved')}
                            className="px-4 py-2 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.08em] hover:bg-[#2D6A4F] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Mark Resolved
                          </button>
                        )}
                        {msg.status === 'new' && (
                          <button
                            type="button"
                            disabled={busyId === msg.id}
                            onClick={() => handleMessageStatus(msg.id, 'in_review')}
                            className="px-4 py-2 rounded-xl border border-[#1B4332]/20 bg-white text-[#0D1F17] text-xs hover:border-[#C86D4B] hover:text-[#B85634] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            In Review
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-[#18241E] leading-relaxed whitespace-pre-wrap">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
