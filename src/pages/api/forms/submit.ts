import type { APIRoute } from "astro";
import { submissions } from "@wix/forms";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const formId: string = body?.formId;
    const map: Record<string, string> = body?.submissions ?? {};
    if (!formId) {
      return new Response(JSON.stringify({ error: "Missing formId" }), { status: 400 });
    }
    // strip empty optional values so they don't trip validation
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(map)) {
      if (v !== undefined && v !== null && String(v).trim() !== "") clean[k] = String(v);
    }
    const result = await submissions.createSubmission({ formId, submissions: clean });
    return new Response(JSON.stringify({ ok: true, id: result?._id ?? null }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    const msg = err?.message || "Submission failed";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
