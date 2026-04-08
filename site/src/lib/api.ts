const fallbackCommerceApiBase = "";
const fallbackStripePaymentLinkUrl =
  "https://buy.stripe.com/7sY6oHdeN0TD0qf17RfMA0p";

export const supportEmail =
  import.meta.env.VITE_SUPPORT_EMAIL ?? "support@neara.cc";
export const stripePaymentLinkUrl =
  import.meta.env.VITE_STRIPE_PAYMENT_LINK_URL?.trim() ||
  fallbackStripePaymentLinkUrl;

function resolveCommerceApiBase() {
  const configuredCommerceApiBase =
    import.meta.env.VITE_COMMERCE_API_BASE?.trim() ?? "";

  if (configuredCommerceApiBase.length === 0) {
    return fallbackCommerceApiBase;
  }

  return configuredCommerceApiBase.replace(/\/$/, "");
}

async function readErrorMessage(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const responseBody = (await response.json()) as { error?: string };
    return responseBody.error ?? "Something went wrong.";
  }

  const responseText = await response.text();
  return responseText || "Something went wrong.";
}

async function commerceFetch<TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> {
  const commerceApiBase = resolveCommerceApiBase();
  const response = await fetch(`${commerceApiBase}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as TResponse;
}

export async function createCheckoutSession() {
  const commerceApiBase = resolveCommerceApiBase();

  if (commerceApiBase.length > 0) {
    return commerceFetch<{ checkoutUrl: string }>("/api/checkout/session", {
      method: "POST",
    });
  }

  return { checkoutUrl: stripePaymentLinkUrl };
}

export async function getDownloadSession(sessionId: string) {
  const encodedSessionId = encodeURIComponent(sessionId);

  return commerceFetch<{
    artifactFileName: string;
    downloadUrl: string;
    expiresAt: string;
  }>(`/api/download/session?session_id=${encodedSessionId}`);
}

export async function createBillingPortal(email: string) {
  return commerceFetch<{ portalUrl: string }>("/api/billing/portal", {
    body: JSON.stringify({ email }),
    method: "POST",
  });
}
