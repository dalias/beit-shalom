import { useState } from "react";

export default function SubscribePlan({
  planId,
  planName,
  recommended = false,
}: {
  planId: string;
  planName: string;
  recommended?: boolean;
}) {
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function join() {
    setState("working");
    setMsg("");
    try {
      const r = await fetch("/api/membership/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      if (r.status === 401) {
        const j = await r.json();
        window.location.href = j.loginUrl || "/api/auth/login?returnUrl=/membership";
        return;
      }
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Could not start your membership.");
      setState("done");
      if (j.status === "ACTIVE") {
        setMsg("Welcome! Your membership is active.");
      } else {
        setMsg(
          "Your membership request has been recorded. The office will confirm your dues payment and activate your membership shortly."
        );
      }
    } catch (e: any) {
      setState("error");
      setMsg(e?.message || "Something went wrong. Please try again or call the office.");
    }
  }

  if (state === "done")
    return <div className="notice notice--info" style={{ padding: 16 }}>{msg}</div>;

  return (
    <div>
      <button
        className={recommended ? "btn btn--gold" : "btn btn--primary"}
        style={{ width: "100%" }}
        onClick={join}
        disabled={state === "working"}
      >
        {state === "working" ? "Just a moment…" : `Join — ${planName}`}
      </button>
      {state === "error" && <div className="notice notice--warn form-msg">{msg}</div>}
    </div>
  );
}
