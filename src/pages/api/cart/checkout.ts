import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";
import { redirects } from "@wix/redirects";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const { origin } = await request.json();
    // The published https:// origin must come from the client (window.location.origin).
    const base = typeof origin === "string" && origin.startsWith("https://") ? origin : origin;
    const checkout = await currentCart.createCheckoutFromCurrentCart({
      channelType: currentCart.ChannelType.WEB,
    });
    const session = await redirects.createRedirectSession({
      ecomCheckout: { checkoutId: checkout.checkoutId },
      callbacks: {
        postFlowUrl: `${base}/`,
        thankYouPageUrl: `${base}/?checkout=thanks`,
      },
    });
    return new Response(JSON.stringify({ ok: true, url: session?.redirectSession?.fullUrl ?? null }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Checkout failed" }), { status: 500 });
  }
};
