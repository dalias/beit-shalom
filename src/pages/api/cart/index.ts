import type { APIRoute } from "astro";
import { currentCart } from "@wix/ecom";
import { imgSrc, money } from "../../../lib/wix";

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    let cart: any = null;
    try {
      cart = await currentCart.getCurrentCart();
    } catch {
      cart = null; // no cart yet
    }
    const lineItems = (cart?.lineItems ?? []).map((li: any) => ({
      id: li._id,
      name: li.productName?.original ?? li.productName ?? "Item",
      quantity: li.quantity ?? 1,
      price: money(li.price?.amount, cart?.currency || "USD"),
      image: imgSrc(li.image, 160, 160),
    }));
    const count = lineItems.reduce((n: number, li: any) => n + li.quantity, 0);
    const subtotal = cart?.subtotal?.amount
      ? money(cart.subtotal.amount, cart?.currency || "USD")
      : null;
    return new Response(JSON.stringify({ ok: true, count, lineItems, subtotal }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ ok: true, count: 0, lineItems: [], subtotal: null }), { status: 200 });
  }
};
