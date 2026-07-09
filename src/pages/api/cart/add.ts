import type { APIRoute } from "astro";
import { readOnlyVariantsV3 } from "@wix/stores";
import { currentCart } from "@wix/ecom";

export const prerender = false;
const STORES_APP_ID = "215238eb-22a5-4c36-9e7b-e7c08025e04e";

export const POST: APIRoute = async ({ request }) => {
  try {
    const { productId, quantity = 1 } = await request.json();
    if (!productId) return new Response(JSON.stringify({ error: "Missing productId" }), { status: 400 });

    // Resolve the (mandatory) variantId — variants are a separate resource.
    let variantId: string | undefined;
    try {
      const { items } = await readOnlyVariantsV3
        .queryVariants()
        .eq("productData.productId", productId)
        .find();
      const v: any = items?.[0];
      variantId = v?.variantId ?? v?._id;
    } catch {
      /* single-variant fallback: proceed without explicit id */
    }

    await currentCart.addToCurrentCart({
      lineItems: [
        {
          quantity,
          catalogReference: {
            catalogItemId: productId,
            appId: STORES_APP_ID,
            ...(variantId ? { options: { variantId } } : {}),
          },
        },
      ],
    });

    const cart = await currentCart.getCurrentCart();
    const count = (cart?.lineItems ?? []).reduce((n, li) => n + (li.quantity ?? 0), 0);
    return new Response(JSON.stringify({ ok: true, count }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Add to cart failed" }), { status: 500 });
  }
};
