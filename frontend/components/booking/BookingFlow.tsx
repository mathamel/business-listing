"use client";
import { useEffect, useMemo, useState } from "react";
import { createBooking, fetchAvailability, fetchBookableServices, fetchEmployeesForService } from "@/lib/api";

type Props = { listingId: number; listingName?: string };

type Service = { id: number; name: string; priceRange?: { min: number; max: number } | null; defaultPrice?: string | number; defaultDurationMin?: number };
type EmployeeOption = { id: number; name: string; price?: number; durationMin?: number };

export default function BookingFlow({ listingId, listingName }: Props) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<{ start: string; end: string }[]>([]);
  const [chosenSlot, setChosenSlot] = useState<{ start: string; end: string } | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const durationMin = useMemo(() => {
    const emp = employees.find((e) => e.id === employeeId);
    return emp?.durationMin || 30;
  }, [employees, employeeId]);

  useEffect(() => {
    fetchBookableServices(listingId).then((r) => setServices(r.data || [])).catch(() => setServices([]));
  }, [listingId]);

  useEffect(() => {
    if (serviceId) {
      fetchEmployeesForService(listingId, serviceId).then((r) => setEmployees(r.data || [])).catch(() => setEmployees([]));
    } else {
      setEmployees([]);
    }
  }, [serviceId, listingId]);

  useEffect(() => {
    async function loadSlots() {
      if (!employeeId) return;
      const from = new Date(date + "T00:00:00Z");
      const to = new Date(from.getTime() + 7 * 24 * 60 * 60 * 1000); // 7-day window
      const resp = await fetchAvailability(employeeId, from.toISOString(), to.toISOString(), durationMin);
      setSlots(resp.data || []);
    }
    loadSlots().catch(() => setSlots([]));
  }, [employeeId, date, durationMin]);

  async function onConfirm() {
    if (!serviceId || !employeeId || !chosenSlot) return;
    setSubmitting(true);
    try {
      await createBooking({
        listing: listingId,
        employee: employeeId,
        service: serviceId,
        customerName: name || "Guest",
        customerEmail: email || undefined,
        customerPhone: phone || undefined,
        start: chosenSlot.start,
        end: chosenSlot.end,
      });
      setStep(4);
    } catch (e) {
      alert("Unable to create booking. Try another slot.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {step === 1 && (
        <div className="bg-white rounded-xl border border-black/10 p-4">
          <h2 className="font-semibold mb-3">1. Choose a service</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {services.map((s) => (
              <button
                key={s.id}
                onClick={() => { setServiceId(s.id); setStep(2); }}
                className={`text-left rounded-lg border px-4 py-3 hover:bg-gray-50 ${serviceId === s.id ? 'border-purple-400' : 'border-black/10'}`}
              >
                <div className="font-medium">{s.name}</div>
                <div className="text-sm text-gray-600">
                  {s.priceRange ? (
                    <>From ${s.priceRange.min.toFixed?.(2) ?? s.priceRange.min} {s.priceRange.max !== s.priceRange.min && <>to ${s.priceRange.max.toFixed?.(2) ?? s.priceRange.max}</>} </>
                  ) : (
                    <>${Number(s.defaultPrice || 0)}</>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-xl border border-black/10 p-4">
          <h2 className="font-semibold mb-3">2. Choose an employee</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {employees.map((e) => (
              <button key={e.id} onClick={() => { setEmployeeId(e.id); setStep(3); }} className={`text-left rounded-lg border px-4 py-3 hover:bg-gray-50 ${employeeId === e.id ? 'border-purple-400' : 'border-black/10'}`}>
                <div className="font-medium">{e.name}</div>
                <div className="text-sm text-gray-600">{e.price ? `$${Number(e.price)}` : 'Price varies'} • {e.durationMin || 30} min</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white rounded-xl border border-black/10 p-4">
          <h2 className="font-semibold mb-3">3. Pick a time</h2>
          <div className="flex items-center gap-3 mb-3">
            <label className="text-sm text-gray-700">Start week</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border rounded px-2 py-1" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-auto">
            {slots.map((s) => (
              <button key={s.start} onClick={() => setChosenSlot(s)} className={`rounded border px-3 py-2 text-sm hover:bg-gray-50 ${chosenSlot?.start === s.start ? 'border-purple-400' : 'border-black/10'}`}>
                {new Date(s.start).toLocaleString()}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="border rounded px-3 py-2" />
            <input placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} className="border rounded px-3 py-2" />
            <input placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} className="border rounded px-3 py-2" />
          </div>
          <button disabled={!chosenSlot || submitting} onClick={onConfirm} className="mt-4 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 font-medium disabled:opacity-60">
            {submitting ? 'Booking…' : 'Confirm Booking'}
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="bg-white rounded-xl border border-black/10 p-4 text-green-700">
          <h2 className="font-semibold">Booking requested!</h2>
          <p className="text-sm">Well send a confirmation soon.</p>
        </div>
      )}
    </div>
  );
}


