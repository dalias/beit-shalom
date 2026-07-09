import type { APIRoute } from "astro";
import { members } from "@wix/members";
import { orders } from "@wix/pricing-plans";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const { planId } = await request.json();
    if (!planId) return new Response(JSON.stringify({ error: "Missing planId" }), { status: 400 });

    // Ordering a plan requires a logged-in member.
    let member = null;
    try {
      const res = await members.getCurrentMember({ fieldsets: ["FULL"] });
      member = res?.member ?? null;
    } catch {
      member = null;
    }
    if (!member) {
      return new Response(
        JSON.stringify({ needLogin: true, loginUrl: "/api/auth/login?returnUrl=/membership" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const { order } = await orders.createOnlineOrder(planId);
    return new Response(
      JSON.stringify({
        ok: true,
        status: order?.status ?? "DRAFT",
        planName: order?.planName ?? null,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Could not start your membership." }), {
      status: 500,
    });
  }
};
