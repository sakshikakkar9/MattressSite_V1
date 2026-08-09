export async function triggerStorefrontRevalidateServer() {
  try {
    const storefrontUrl = process.env.STOREFRONT_URL || process.env.NEXT_PUBLIC_STOREFRONT_URL || 'http://localhost:3000';
    const secret = process.env.REVALIDATE_SECRET || 'mattress_revalidate_secret_key_2026';

    const res = await fetch(`${storefrontUrl}/api/revalidate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': secret,
      },
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`[Revalidation Warning] Server-to-server revalidation failed (${res.status}): ${errText}`);
    } else {
      console.log('[Revalidation Success] Storefront cache revalidated server-to-server.');
    }
  } catch (error) {
    console.error('[Revalidation Error] Failed to connect to storefront revalidate endpoint:', error);
  }
}
