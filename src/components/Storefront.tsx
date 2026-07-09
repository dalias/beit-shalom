import { useEffect, useState } from "react";

export type ShopProduct = {
  id: string;
  name: string;
  slug?: string;
  price: string;
  description: string;
  image: string;
};

type CartLine = { id: string; name: string; quantity: number; price: string; image: string };

export default function Storefront({
  products,
  addLabel = "Add to cart",
  emptyText = "No items available yet.",
  accent = "gold",
}: {
  products: ShopProduct[];
  addLabel?: string;
  emptyText?: string;
  accent?: "gold" | "navy";
}) {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [subtotal, setSubtotal] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  async function refresh() {
    try {
      const r = await fetch("/api/cart", { headers: { "cache-control": "no-cache" } });
      const j = await r.json();
      setCount(j.count || 0);
      setLines(j.lineItems || []);
      setSubtotal(j.subtotal || null);
    } catch {
      /* ignore */
    }
  }
  useEffect(() => {
    refresh();
  }, []);

  async function add(p: ShopProduct) {
    setBusy(p.id);
    setNote("");
    try {
      const r = await fetch("/api/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: p.id, quantity: 1 }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Could not add to cart");
      setCount(j.count || 0);
      setNote(`Added "${p.name}" to your basket.`);
      setOpen(true);
      refresh();
    } catch (e: any) {
      setNote(e?.message || "Could not add to cart.");
    } finally {
      setBusy(null);
    }
  }

  async function checkout() {
    setCheckingOut(true);
    try {
      const r = await fetch("/api/cart/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: window.location.origin }),
      });
      const j = await r.json();
      if (!r.ok || !j.url) throw new Error(j.error || "Checkout is not available yet.");
      window.location.href = j.url;
    } catch (e: any) {
      setNote(e?.message || "Checkout is not available yet — a payment method must be connected.");
      setCheckingOut(false);
    }
  }

  const btnClass = accent === "navy" ? "btn btn--primary" : "btn btn--gold";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 18 }}>
        <button className="btn btn--ghost" onClick={() => { setOpen(true); refresh(); }}>
          🛒 Basket ({count})
        </button>
      </div>

      {products.length === 0 ? (
        <p className="lead">{emptyText}</p>
      ) : (
        <div className="grid grid-3">
          {products.map((p) => (
            <div className="card" key={p.id}>
              <div className="card__media">
                {p.image ? (
                  <img src={p.image} alt={p.name} loading="lazy" />
                ) : (
                  <div className="imgfallback">✡</div>
                )}
              </div>
              <div className="card__body">
                <h3 style={{ marginBottom: 6 }}>{p.name}</h3>
                <p style={{ color: "var(--muted)", fontSize: ".92rem", minHeight: 60 }}>{p.description}</p>
                <div className="hstack" style={{ justifyContent: "space-between", marginTop: 8 }}>
                  <span className="price" style={{ fontSize: "1.2rem" }}>{p.price}</span>
                  <button className={btnClass} onClick={() => add(p)} disabled={busy === p.id}>
                    {busy === p.id ? "Adding…" : addLabel}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {note && <div className="notice notice--info form-msg" style={{ marginTop: 18 }}>{note}</div>}

      {open && (
        <div className="drawer-overlay" onClick={() => setOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer__head">
              <h3 className="mb-0">Your Basket</h3>
              <button className="drawer__x" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            </div>
            {lines.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>Your basket is empty.</p>
            ) : (
              <>
                <ul className="drawer__list">
                  {lines.map((li) => (
                    <li key={li.id}>
                      {li.image ? <img src={li.image} alt="" /> : <span className="drawer__ph">✡</span>}
                      <div>
                        <strong>{li.name}</strong>
                        <div style={{ color: "var(--muted)", fontSize: ".86rem" }}>
                          Qty {li.quantity} · {li.price}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                {subtotal && (
                  <div className="drawer__total">
                    <span>Subtotal</span>
                    <span className="price">{subtotal}</span>
                  </div>
                )}
                <button className="btn btn--primary" style={{ width: "100%" }} onClick={checkout} disabled={checkingOut}>
                  {checkingOut ? "Redirecting…" : "Proceed to secure checkout"}
                </button>
                <p style={{ fontSize: ".78rem", color: "var(--muted)", marginTop: 12 }}>
                  Checkout is handled securely by Wix. A payment method must be connected in the
                  synagogue office for purchases to complete.
                </p>
              </>
            )}
          </aside>
        </div>
      )}

      <style>{`
        .drawer-overlay { position: fixed; inset: 0; background: rgba(23,36,76,.45); z-index: 100; display: flex; justify-content: flex-end; }
        .drawer { width: min(420px, 92vw); background: #fff; height: 100%; padding: 24px; overflow-y: auto; box-shadow: -10px 0 40px rgba(0,0,0,.2); }
        .drawer__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .drawer__x { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--muted); }
        .drawer__list { list-style: none; margin: 0 0 16px; padding: 0; }
        .drawer__list li { display: flex; gap: 12px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); }
        .drawer__list img { width: 54px; height: 54px; object-fit: cover; border-radius: 8px; }
        .drawer__ph { width: 54px; height: 54px; border-radius: 8px; background: var(--navy); color: var(--gold-2); display:flex;align-items:center;justify-content:center; }
        .drawer__total { display: flex; justify-content: space-between; align-items: center; padding: 14px 0; font-size: 1.05rem; }
      `}</style>
    </div>
  );
}
