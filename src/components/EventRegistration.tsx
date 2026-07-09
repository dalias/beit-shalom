import { useState } from "react";
import { ticketReservations, rsvpV2 } from "@wix/events";
import { redirects } from "@wix/redirects";

export type Tier = {
  id: string;
  name: string;
  description?: string;
  price: string;
  currency: string;
  free: boolean;
  onSale: boolean;
  formattedPrice: string;
};

export default function EventRegistration({
  eventId,
  eventSlug,
  type,
  tiers,
}: {
  eventId: string;
  eventSlug: string;
  type: "TICKETING" | "RSVP";
  tiers: Tier[];
}) {
  if (type === "RSVP") return <RsvpForm eventId={eventId} />;
  return <TicketPicker eventSlug={eventSlug} tiers={tiers} />;
}

function TicketPicker({ eventSlug, tiers }: { eventSlug: string; tiers: Tier[] }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const total = tiers.reduce((sum, t) => sum + (qty[t.id] || 0), 0);

  async function reserve() {
    setError("");
    setBusy(true);
    try {
      const tickets = tiers
        .filter((t) => (qty[t.id] || 0) > 0)
        .map((t) => ({ ticketDefinitionId: t.id, quantity: qty[t.id] }));
      if (tickets.length === 0) {
        setError("Please choose at least one ticket.");
        setBusy(false);
        return;
      }
      const reservation = await ticketReservations.createTicketReservation({ tickets });
      const origin = window.location.origin;
      const { redirectSession } = await redirects.createRedirectSession({
        eventsCheckout: { reservationId: reservation._id!, eventSlug },
        callbacks: {
          thankYouPageUrl: `${origin}/event-confirmation`,
          postFlowUrl: `${origin}/events/${eventSlug}`,
        },
      });
      window.location.href = redirectSession!.fullUrl!;
    } catch (e: any) {
      const msg = String(e?.message || "");
      if (/payment method|not configured|premium/i.test(msg)) {
        setError(
          "Ticket sales aren't switched on yet — the synagogue office needs to connect a payment method before online ticket purchases can complete."
        );
      } else {
        setError(msg || "Something went wrong reserving your tickets.");
      }
      setBusy(false);
    }
  }

  return (
    <div className="reg-box">
      <h3>Reserve tickets</h3>
      {tiers.length === 0 && <p className="lead">No ticket types are on sale for this event yet.</p>}
      {tiers.map((t) => (
        <div className="tier" key={t.id}>
          <div>
            <strong>{t.name}</strong>
            {t.description && <div className="tier__desc">{t.description}</div>}
            <div className="price">{t.free ? "Free" : t.formattedPrice}</div>
          </div>
          <select
            value={qty[t.id] || 0}
            disabled={!t.onSale}
            onChange={(e) => setQty({ ...qty, [t.id]: parseInt(e.target.value, 10) })}
            style={{ width: 80 }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      ))}
      {tiers.length > 0 && (
        <button className="btn btn--gold mt-1" style={{ width: "100%" }} onClick={reserve} disabled={busy || total === 0}>
          {busy ? "Reserving…" : total > 0 ? `Reserve ${total} ticket${total > 1 ? "s" : ""}` : "Select tickets"}
        </button>
      )}
      {error && <div className="notice notice--warn form-msg">{error}</div>}
      <style>{`
        .reg-box { background:#fff; border:1px solid var(--line); border-radius: var(--radius); padding: 22px; box-shadow: var(--shadow-sm); }
        .tier { display:flex; justify-content:space-between; align-items:center; gap:16px; padding:14px 0; border-bottom:1px solid var(--line); }
        .tier__desc { color: var(--muted); font-size:.86rem; margin:2px 0; }
      `}</style>
    </div>
  );
}

function RsvpForm({ eventId }: { eventId: string }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget)) as any;
    try {
      await rsvpV2.createRsvp({
        eventId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        status: "YES",
      });
      setState("ok");
    } catch (e: any) {
      setError(e?.message || "We couldn't record your RSVP. Please try again.");
      setState("error");
    }
  }

  if (state === "ok")
    return (
      <div className="reg-box">
        <div className="notice notice--info" style={{ padding: 20 }}>
          🎉 You're on the list! We look forward to celebrating with you.
        </div>
      </div>
    );

  return (
    <div className="reg-box">
      <h3>RSVP — it's free</h3>
      <form onSubmit={submit}>
        <div className="field"><label>First name *</label><input name="firstName" required /></div>
        <div className="field"><label>Last name *</label><input name="lastName" required /></div>
        <div className="field"><label>Email *</label><input name="email" type="email" required /></div>
        <button className="btn btn--gold" style={{ width: "100%" }} disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Reserve my spot"}
        </button>
        {state === "error" && <div className="notice notice--warn form-msg">{error}</div>}
      </form>
      <style>{`.reg-box { background:#fff; border:1px solid var(--line); border-radius: var(--radius); padding: 22px; box-shadow: var(--shadow-sm); }`}</style>
    </div>
  );
}
