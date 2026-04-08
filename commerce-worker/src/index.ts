interface Env {
  APP_DOWNLOAD_OBJECT_KEY: string;
  DOWNLOAD_BUCKET: R2Bucket;
  DOWNLOAD_URL_SIGNING_SECRET: string;
  DOWNLOAD_URL_TTL_SECONDS?: string;
  SITE_ORIGIN: string;
  STRIPE_PRICE_ID_MONTHLY: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET?: string;
  SUPPORT_EMAIL: string;
}

interface StripeCheckoutSession {
  payment_status: string;
  status: string;
  subscription?: string | null;
  url?: string;
}

interface StripeCustomer {
  id: string;
}

interface StripeListResponse<TItem> {
  data: TItem[];
}

interface StripePortalSession {
  url: string;
}

interface StripeSubscription {
  status: string;
}

interface DownloadTokenPayload {
  artifactFileName: string;
  expiresAt: number;
  objectKey: string;
  sessionId: string;
}

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

const activeSubscriptionStatuses = new Set(["active", "trialing"]);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const requestUrl = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: buildCorsHeaders(env),
        status: 204,
      });
    }

    try {
      if (requestUrl.pathname === "/api/checkout/session") {
        assertMethod(request, "POST");
        return await handleCheckoutSession(request, env);
      }

      if (requestUrl.pathname === "/api/download/session") {
        assertMethod(request, "GET");
        return await handleDownloadSession(request, env);
      }

      if (requestUrl.pathname === "/api/download/file") {
        assertMethod(request, "GET");
        return await handleDownloadFile(request, env);
      }

      if (requestUrl.pathname === "/api/billing/portal") {
        assertMethod(request, "POST");
        return await handleBillingPortal(request, env);
      }

      throw new HttpError(404, "Not found.");
    } catch (error) {
      if (error instanceof HttpError) {
        return jsonResponse(
          { error: error.message },
          env,
          error.status,
        );
      }

      console.error(`[${requestUrl.pathname}] unexpected error`, error);

      return jsonResponse(
        {
          error: `Something went wrong. If the problem continues, email ${env.SUPPORT_EMAIL}.`,
        },
        env,
        500,
      );
    }
  },
};

function assertMethod(request: Request, expectedMethod: string) {
  if (request.method !== expectedMethod) {
    throw new HttpError(405, "Method not allowed.");
  }
}

function buildCorsHeaders(env: Env) {
  return {
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-origin": trimTrailingSlash(env.SITE_ORIGIN),
    vary: "Origin",
  };
}

function jsonResponse(
  payload: unknown,
  env: Env,
  status = 200,
): Response {
  return new Response(JSON.stringify(payload), {
    headers: {
      ...buildCorsHeaders(env),
      "cache-control": "no-store",
      "content-type": "application/json; charset=utf-8",
    },
    status,
  });
}

function trimTrailingSlash(value: string) {
  return value.replace(/\/$/, "");
}

function fileNameFromObjectKey(objectKey: string) {
  const objectKeySegments = objectKey.split("/");
  return objectKeySegments[objectKeySegments.length - 1] || "neara-mac-latest.zip";
}

function readDownloadUrlTtlSeconds(env: Env) {
  const parsedValue = Number.parseInt(env.DOWNLOAD_URL_TTL_SECONDS ?? "900", 10);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return 900;
  }

  return parsedValue;
}

function isValidEmailAddress(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function handleCheckoutSession(
  request: Request,
  env: Env,
): Promise<Response> {
  const requestUrl = new URL(request.url);
  const requestOrigin = requestUrl.origin;
  const siteOrigin = trimTrailingSlash(env.SITE_ORIGIN);
  const sessionParameters = new URLSearchParams();

  sessionParameters.set("mode", "subscription");
  sessionParameters.set(
    "cancel_url",
    `${siteOrigin}/?canceled=1`,
  );
  sessionParameters.set("line_items[0][price]", env.STRIPE_PRICE_ID_MONTHLY);
  sessionParameters.set("line_items[0][quantity]", "1");
  sessionParameters.set("success_url", `${siteOrigin}/download?session_id={CHECKOUT_SESSION_ID}`);

  const checkoutSession = await stripeRequest<StripeCheckoutSession>(
    env,
    "/v1/checkout/sessions",
    {
      body: sessionParameters,
      method: "POST",
    },
  );

  if (!checkoutSession.url) {
    throw new HttpError(
      502,
      `Stripe did not return a checkout URL. If this continues, email ${env.SUPPORT_EMAIL}.`,
    );
  }

  return new Response(
    JSON.stringify({
      checkoutUrl: checkoutSession.url.replace(siteOrigin, siteOrigin).replace(requestOrigin, siteOrigin),
    }),
    {
      headers: {
        ...buildCorsHeaders(env),
        "cache-control": "no-store",
        "content-type": "application/json; charset=utf-8",
      },
      status: 200,
    },
  );
}

async function handleDownloadSession(
  request: Request,
  env: Env,
): Promise<Response> {
  const requestUrl = new URL(request.url);
  const sessionId = requestUrl.searchParams.get("session_id")?.trim();

  if (!sessionId) {
    throw new HttpError(400, "Missing checkout session.");
  }

  const checkoutSession = await stripeRequest<StripeCheckoutSession>(
    env,
    `/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
  );

  if (checkoutSession.status !== "complete") {
    throw new HttpError(403, "This checkout session is not complete.");
  }

  if (
    checkoutSession.payment_status !== "paid" &&
    checkoutSession.payment_status !== "no_payment_required"
  ) {
    throw new HttpError(403, "This checkout session has not been paid.");
  }

  if (!checkoutSession.subscription) {
    throw new HttpError(403, "This checkout session does not have an active subscription.");
  }

  const subscription = await stripeRequest<StripeSubscription>(
    env,
    `/v1/subscriptions/${encodeURIComponent(checkoutSession.subscription)}`,
  );

  if (!activeSubscriptionStatuses.has(subscription.status)) {
    throw new HttpError(403, "This subscription is not active.");
  }

  const artifactFileName = fileNameFromObjectKey(env.APP_DOWNLOAD_OBJECT_KEY);
  const expiresAt = Date.now() + readDownloadUrlTtlSeconds(env) * 1000;
  const token = await signDownloadToken(
    {
      artifactFileName,
      expiresAt,
      objectKey: env.APP_DOWNLOAD_OBJECT_KEY,
      sessionId,
    },
    env.DOWNLOAD_URL_SIGNING_SECRET,
  );

  return jsonResponse(
    {
      artifactFileName,
      downloadUrl: `${requestUrl.origin}/api/download/file?token=${encodeURIComponent(token)}`,
      expiresAt: new Date(expiresAt).toISOString(),
    },
    env,
  );
}

async function handleDownloadFile(
  request: Request,
  env: Env,
): Promise<Response> {
  const requestUrl = new URL(request.url);
  const token = requestUrl.searchParams.get("token")?.trim();

  if (!token) {
    throw new HttpError(400, "Missing download token.");
  }

  const payload = await verifyDownloadToken(
    token,
    env.DOWNLOAD_URL_SIGNING_SECRET,
  );

  if (Date.now() > payload.expiresAt) {
    throw new HttpError(403, "This download link has expired.");
  }

  const object = await env.DOWNLOAD_BUCKET.get(payload.objectKey);

  if (!object) {
    throw new HttpError(
      404,
      `The Neara download is unavailable right now. Please email ${env.SUPPORT_EMAIL}.`,
    );
  }

  const responseHeaders = new Headers();
  object.writeHttpMetadata(responseHeaders);
  responseHeaders.set("cache-control", "private, no-store");
  responseHeaders.set(
    "content-disposition",
    `attachment; filename="${payload.artifactFileName}"`,
  );
  responseHeaders.set("etag", object.httpEtag);

  return new Response(object.body, {
    headers: responseHeaders,
    status: 200,
  });
}

async function handleBillingPortal(
  request: Request,
  env: Env,
): Promise<Response> {
  const requestBody = (await request.json()) as { email?: string };
  const email = requestBody.email?.trim().toLowerCase();

  if (!email || !isValidEmailAddress(email)) {
    throw new HttpError(400, "Please enter a valid email address.");
  }

  const customerList = await stripeRequest<StripeListResponse<StripeCustomer>>(
    env,
    `/v1/customers?email=${encodeURIComponent(email)}&limit=1`,
  );

  const customer = customerList.data[0];

  if (!customer) {
    throw new HttpError(
      404,
      `We couldn't find a purchase for that email. If you think that's wrong, email ${env.SUPPORT_EMAIL}.`,
    );
  }

  const billingPortalParameters = new URLSearchParams();
  billingPortalParameters.set("customer", customer.id);
  billingPortalParameters.set(
    "return_url",
    `${trimTrailingSlash(env.SITE_ORIGIN)}/manage`,
  );

  const billingPortalSession = await stripeRequest<StripePortalSession>(
    env,
    "/v1/billing_portal/sessions",
    {
      body: billingPortalParameters,
      method: "POST",
    },
  );

  return jsonResponse(
    {
      portalUrl: billingPortalSession.url,
    },
    env,
  );
}

async function stripeRequest<TResponse>(
  env: Env,
  pathname: string,
  options?: {
    body?: URLSearchParams;
    method?: "GET" | "POST";
  },
): Promise<TResponse> {
  const response = await fetch(`https://api.stripe.com${pathname}`, {
    body: options?.body?.toString(),
    headers: {
      authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(options?.body
        ? { "content-type": "application/x-www-form-urlencoded" }
        : {}),
    },
    method: options?.method ?? "GET",
  });

  if (!response.ok) {
    const errorBody = (await response.json()) as {
      error?: {
        message?: string;
      };
    };

    throw new HttpError(
      response.status,
      errorBody.error?.message ??
        `Stripe request failed with status ${response.status}.`,
    );
  }

  return (await response.json()) as TResponse;
}

async function signDownloadToken(
  payload: DownloadTokenPayload,
  secret: string,
) {
  const serializedPayload = JSON.stringify(payload);
  const encodedPayload = encodeBase64Url(
    new TextEncoder().encode(serializedPayload),
  );
  const signature = await createHmacSignature(serializedPayload, secret);
  const encodedSignature = encodeBase64Url(signature);

  return `${encodedPayload}.${encodedSignature}`;
}

async function verifyDownloadToken(
  token: string,
  secret: string,
): Promise<DownloadTokenPayload> {
  const [encodedPayload, encodedSignature] = token.split(".");

  if (!encodedPayload || !encodedSignature) {
    throw new HttpError(400, "Invalid download token.");
  }

  const payloadText = new TextDecoder().decode(decodeBase64Url(encodedPayload));
  const expectedSignature = await createHmacSignature(payloadText, secret);
  const providedSignature = decodeBase64Url(encodedSignature);

  if (!timingSafeEquals(expectedSignature, providedSignature)) {
    throw new HttpError(403, "Invalid download token.");
  }

  return JSON.parse(payloadText) as DownloadTokenPayload;
}

async function createHmacSignature(message: string, secret: string) {
  const encoder = new TextEncoder();
  const signingKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { hash: "SHA-256", name: "HMAC" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    signingKey,
    encoder.encode(message),
  );

  return new Uint8Array(signature);
}

function timingSafeEquals(left: Uint8Array, right: Uint8Array) {
  if (left.length !== right.length) {
    return false;
  }

  let result = 0;

  for (let byteIndex = 0; byteIndex < left.length; byteIndex += 1) {
    result |= left[byteIndex] ^ right[byteIndex];
  }

  return result === 0;
}

function encodeBase64Url(value: Uint8Array) {
  let binary = "";

  for (const byte of value) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodeBase64Url(value: string) {
  const base64Value = value.replace(/-/g, "+").replace(/_/g, "/");
  const paddingLength = (4 - (base64Value.length % 4)) % 4;
  const paddedValue = `${base64Value}${"=".repeat(paddingLength)}`;
  const binary = atob(paddedValue);
  const bytes = new Uint8Array(binary.length);

  for (let byteIndex = 0; byteIndex < binary.length; byteIndex += 1) {
    bytes[byteIndex] = binary.charCodeAt(byteIndex);
  }

  return bytes;
}
