import { useState } from "react";

type Field = {
  target: string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "select";
  required?: boolean;
  options?: string[];
  placeholder?: string;
};

export default function FormEmbed({
  formId,
  fields,
  submitLabel = "Send",
  successMessage = "Thank you — we've received your message and will be in touch soon.",
}: {
  formId: string;
  fields: Field[];
  submitLabel?: string;
  successMessage?: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      const res = await fetch("/api/forms/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formId, submissions: data }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || "Submission failed");
      }
      setState("ok");
      form.reset();
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
      setState("error");
    }
  }

  if (state === "ok") {
    return (
      <div className="notice notice--info" role="status" style={{ padding: "22px" }}>
        {successMessage}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      {fields.map((f) => (
        <div className="field" key={f.target}>
          <label htmlFor={f.target}>
            {f.label}
            {f.required ? " *" : ""}
          </label>
          {f.type === "textarea" ? (
            <textarea id={f.target} name={f.target} rows={4} required={f.required} placeholder={f.placeholder} />
          ) : f.type === "select" ? (
            <select id={f.target} name={f.target} required={f.required} defaultValue="">
              <option value="" disabled>
                Select…
              </option>
              {(f.options || []).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={f.target}
              name={f.target}
              type={f.type || "text"}
              required={f.required}
              placeholder={f.placeholder}
            />
          )}
        </div>
      ))}
      <button className="btn btn--primary" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : submitLabel}
      </button>
      {state === "error" && (
        <div className="notice notice--warn form-msg" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}
