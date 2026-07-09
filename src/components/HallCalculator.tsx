import { useState } from "react";

export type HallPackage = {
  id: string;
  packageName: string;
  description: string;
  standardRate: number;
  memberRate: number;
  capacity: number;
  includes: string;
};

function usd(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);
}

export default function HallCalculator({ packages }: { packages: HallPackage[] }) {
  const [pkgId, setPkgId] = useState(packages[0]?.id ?? "");
  const [isMember, setIsMember] = useState(false);
  const pkg = packages.find((p) => p.id === pkgId) ?? packages[0];

  if (!pkg) return <p className="lead">Pricing is being updated — please contact the office.</p>;

  const rate = isMember ? pkg.memberRate : pkg.standardRate;
  const savings = pkg.standardRate - pkg.memberRate;

  return (
    <div className="calc">
      <div className="calc__controls">
        <div className="field">
          <label>Choose a package</label>
          <select value={pkgId} onChange={(e) => setPkgId(e.target.value)}>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.packageName} — up to {p.capacity} guests
              </option>
            ))}
          </select>
        </div>
        <div className="toggle">
          <span>Rate:</span>
          <div className="seg">
            <button className={!isMember ? "on" : ""} onClick={() => setIsMember(false)}>Standard</button>
            <button className={isMember ? "on" : ""} onClick={() => setIsMember(true)}>Member</button>
          </div>
        </div>
      </div>

      <div className="calc__result">
        <div className="calc__price">
          <span className="eyebrow">{isMember ? "Member rate" : "Standard rate"}</span>
          <div className="price big">{usd(rate)}</div>
          {isMember && savings > 0 && (
            <div className="save">Members save {usd(savings)}</div>
          )}
          {!isMember && savings > 0 && (
            <div className="hint">Members pay just {usd(pkg.memberRate)} — <a href="/membership">become a member</a></div>
          )}
        </div>
        <div className="calc__detail">
          <h3 className="mb-0">{pkg.packageName}</h3>
          <p style={{ color: "var(--muted)", margin: "6px 0 10px" }}>{pkg.description}</p>
          <p style={{ fontSize: ".9rem" }}><strong>Includes:</strong> {pkg.includes}</p>
          <p style={{ fontSize: ".9rem" }}><strong>Capacity:</strong> up to {pkg.capacity} guests</p>
        </div>
      </div>

      <style>{`
        .calc { background:#fff; border:1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow-sm); overflow: hidden; }
        .calc__controls { display:grid; grid-template-columns: 1fr auto; gap: 20px; align-items:end; padding: 22px; border-bottom:1px solid var(--line); }
        @media (max-width: 620px){ .calc__controls{ grid-template-columns: 1fr; } }
        .toggle { display:flex; align-items:center; gap:10px; }
        .toggle > span { font-weight:600; color: var(--navy); }
        .seg { display:inline-flex; border:1.5px solid var(--navy); border-radius:999px; overflow:hidden; }
        .seg button { border:none; background:#fff; color:var(--navy); padding:9px 18px; cursor:pointer; font-weight:600; }
        .seg button.on { background:var(--navy); color:#fff; }
        .calc__result { display:grid; grid-template-columns: 260px 1fr; gap: 0; }
        @media (max-width: 620px){ .calc__result{ grid-template-columns: 1fr; } }
        .calc__price { background: var(--cream-2); padding: 26px; text-align:center; }
        .price.big { font-size: 2.6rem; }
        .save { color: var(--ok); font-weight:700; margin-top:6px; }
        .hint { color: var(--muted); font-size:.86rem; margin-top:8px; }
        .calc__detail { padding: 26px; }
      `}</style>
    </div>
  );
}
