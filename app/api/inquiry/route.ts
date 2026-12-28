import nodemailer from "nodemailer";

export const runtime = "nodejs";

const recipient = "wyatt@nodaksolutions.com";
const maxBytes = 24 * 1024;
const projects = new Map([
  ["", "Not sure yet"],
  ["web", "Web design & development"],
  ["ai", "AI integration & automation"],
  ["custom", "Custom software"],
  ["mix", "A mix of services"],
]);

function failure(status: number, error: string) {
  return Response.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host")?.toLowerCase();
  const site = request.headers.get("sec-fetch-site");
  if (!origin || !host || (site && site !== "same-origin")) return false;
  if (origin === `https://${host}`) return true;
  return (
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) &&
    origin === `http://${host}`
  );
}

// A process-local backstop. Only Vercel's own forwarding header is trusted on Vercel.
const attempts = new Map<string, number>();
let windowEnd = 0;
let total = 0;

function canSend(request: Request) {
  const now = Date.now();
  if (now >= windowEnd) {
    windowEnd = now + 10 * 60 * 1000;
    total = 0;
    attempts.clear();
  }
  const ip =
    process.env.VERCEL === "1" && request.headers.get("x-vercel-forwarded-for");
  const key = ip || "local";
  const count = attempts.get(key) ?? 0;
  if (count >= 5 || total >= 60) return false;
  attempts.set(key, count + 1);
  total++;
  return true;
}

function mailbox(address: string) {
  const parts = address.split("@");
  if (parts.length !== 2 || address.length > 254 || /\p{Cc}/u.test(address))
    return false;
  const [local, domain] = parts;
  return (
    local.length <= 64 &&
    /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/i.test(local) &&
    !local.startsWith(".") &&
    !local.endsWith(".") &&
    !local.includes("..") &&
    domain.includes(".") &&
    domain
      .split(".")
      .every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  );
}

function validate(data: unknown) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const {
    name,
    email,
    type = "",
    goals,
    budget = "",
    timeline = "",
    website = "",
  } = data as Record<string, unknown>;
  if (
    website !== "" ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 100 ||
    typeof email !== "string" ||
    !mailbox(email) ||
    typeof type !== "string" ||
    typeof goals !== "string" ||
    !goals.trim() ||
    goals.length > 4000 ||
    typeof budget !== "string" ||
    budget.length > 85 ||
    typeof timeline !== "string" ||
    timeline.length > 100 ||
    [name, budget, timeline].some((value) => /\p{Cc}/u.test(value)) ||
    /\p{Cc}/u.test(goals.replace(/[\r\n\t]/g, ""))
  )
    return null;
  const project = projects.get(type);
  if (!project) return null;
  return {
    replyTo: { name: "", address: email },
    subject: `Project inquiry: ${project}`,
    text: [
      `Name: ${name.trim()}`,
      `Email: ${email}`,
      `Project type: ${project}`,
      `Budget: ${budget.trim() || "Not specified"}`,
      `Timeline: ${timeline.trim() || "Not specified"}`,
      "",
      "Project goals:",
      goals.trim(),
    ].join("\n"),
  };
}

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return failure(403, "Please send this from the NoDak Solutions website.");
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return failure(415, "Please use the project inquiry form.");
  }
  const tooLarge = () => failure(413, "Please shorten your message.");
  if (Number(request.headers.get("content-length")) > maxBytes)
    return tooLarge();
  const reader = request.body?.getReader();
  if (!reader) return failure(400, "Please complete the form.");
  let message;
  try {
    // Enforce the same limit for chunked requests and inaccurate Content-Length values.
    const bytes = new Uint8Array(maxBytes);
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > maxBytes) {
        void reader.cancel().catch(() => {});
        return tooLarge();
      }
      bytes.set(value, size);
      size += value.length;
    }
    const json = new TextDecoder("utf-8", { fatal: true }).decode(
      bytes.subarray(0, size),
    );
    message = validate(JSON.parse(json));
  } catch {
    return failure(400, "Please check your message and try again.");
  }
  if (!message)
    return failure(400, "Please check your name, email and project details.");

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const port = Number(SMTP_PORT);
  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !SMTP_FROM ||
    !mailbox(SMTP_FROM) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    return failure(503, "The form is unavailable. Please email me directly.");
  }
  if (!canSend(request))
    return failure(
      429,
      "Please try again in ten minutes or email me directly.",
    );

  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      // Port 465 always uses implicit TLS. An explicit opt-in supports
      // encrypted relays on nonstandard ports, including our local test sink.
      secure: port === 465 || process.env.SMTP_SECURE === "true",
      requireTLS: true,
      tls: { minVersion: "TLSv1.2" },
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 6000,
      greetingTimeout: 6000,
      socketTimeout: 10000,
      disableUrlAccess: true,
      disableFileAccess: true,
    });
    const result = await transport.sendMail({
      from: { name: "NoDak Solutions", address: SMTP_FROM },
      to: recipient,
      ...message,
    });
    if (result.accepted.includes(recipient)) {
      return Response.json(
        { ok: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
  } catch {
    // SMTP errors can include addresses, credentials and fragments of the inquiry.
  }
  return failure(
    502,
    "I couldn’t confirm delivery. Please try again or email me directly.",
  );
}
