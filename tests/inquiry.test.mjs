// Run after npm run build. Both servers bind to loopback on assigned ports.
// SMTP settings are overridden even on a developer machine with .env.local.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import test from "node:test";
import { stripVTControlCharacters } from "node:util";
import { smtpSink } from "./inquiry-sink.mjs";

async function startNext(t, env) {
  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "0"],
    {
      env: {
        ...process.env,
        ...env,
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
        NO_PROXY: "127.0.0.1,localhost",
        no_proxy: "127.0.0.1,localhost",
      },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  t.after(async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const exited = once(child, "exit");
    child.kill();
    await exited;
  });
  const origin = await new Promise((resolve, reject) => {
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += stripVTControlCharacters(chunk.toString());
      const match = output.match(/http:\/\/127\.0\.0\.1:\d+/);
      if (match) resolve(match[0]);
    });
    child.once("error", reject);
    child.once("exit", () =>
      reject(new Error("Next failed to start. Run npm run build first.")),
    );
  });
  return async (body, headers = {}) => {
    const result = await fetch(origin + "/api/inquiry", {
      method: "POST",
      headers: { origin, "content-type": "application/json", ...headers },
      body:
        typeof body === "string" || body instanceof ReadableStream
          ? body
          : JSON.stringify(body),
      duplex: "half",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
    });
    const json = await result.json();
    if (result.ok) assert.deepEqual(json, { ok: true });
    else {
      assert.deepEqual(Object.keys(json), ["error"]);
      assert.doesNotMatch(
        json.error,
        /@|Test rejection|test-only|localhost|SMTP|127\.0\.0\.1/,
      );
    }
    return result.status;
  };
}

const inquiry = {
  name: "Sample Customer",
  email: "customer+office@example.test",
  type: "custom",
  goals: "Track staff schedules.\nExport a weekly report.",
  budget: "Flexible",
  timeline: "Next quarter",
  website: "",
};

test("implicit TLS accepts a project inquiry with a separate Reply-To", async (t) => {
  const { state, env } = await smtpSink(t, { implicitTLS: true });
  const post = await startNext(t, env);
  assert.equal(await post(inquiry), 200);
  assert.equal(state.messages.length, 1);
  const { envelope, text } = state.messages[0];
  assert.deepEqual(envelope, [
    "MAIL FROM:<studio@example.test>",
    "RCPT TO:<wyatt@nodaksolutions.com>",
  ]);
  assert.match(text, /^Reply-To: customer\+office@example\.test$/m);
});

test(
  "project inquiry via the built Next route and a local TLS mail sink",
  { timeout: 45000 },
  async (t) => {
    const { state, env } = await smtpSink(t);
    await t.test(
      "missing credentials return an error without connecting",
      async (t) => {
        const post = await startNext(t, { ...env, SMTP_PASS: "" });
        assert.equal(await post(inquiry), 503);
        assert.equal(state.attempts, 0);
      },
    );
    const post = await startNext(t, env);
    await t.test(
      "cross-origin, invalid, oversized and spam submissions never reach SMTP",
      async () => {
        assert.equal(
          await post(inquiry, { origin: "https://example.test" }),
          403,
        );
        assert.equal(
          await post(inquiry, { "sec-fetch-site": "cross-site" }),
          403,
        );
        assert.equal(
          await post(inquiry, { "content-type": "text/plain" }),
          415,
        );
        assert.equal(await post("{"), 400);
        for (const bad of [
          { website: "autofill" },
          { name: "   " },
          { goals: "" },
          { goals: [] },
          { name: "a".repeat(101) },
          { goals: "a".repeat(4001) },
          { type: "other" },
          { budget: "b".repeat(86) },
          { timeline: "t".repeat(101) },
          { email: "invalid" },
          { email: "a@example.test\r\nBcc: bad@example.test" },
          { email: "a@example.test,b@example.test" },
        ])
          assert.equal(await post({ ...inquiry, ...bad }), 400);
        assert.equal(await post("a".repeat(25000)), 413);
        assert.equal(
          await post(
            new ReadableStream({
              start(controller) {
                controller.enqueue(new Uint8Array(15000));
                controller.enqueue(new Uint8Array(15000));
                controller.close();
              },
            }),
          ),
          413,
        );
        assert.equal(state.attempts, 0);
      },
    );
    await t.test(
      "fixed recipient and sender, correct reply address and all project details",
      async () => {
        assert.equal(await post({ ...inquiry, to: "other@example.test" }), 200);
        assert.equal(state.messages.length, 1);
        const { envelope, text } = state.messages[0];
        assert.deepEqual(envelope, [
          "MAIL FROM:<studio@example.test>",
          "RCPT TO:<wyatt@nodaksolutions.com>",
        ]);
        assert.match(text, /^Reply-To: customer\+office@example\.test$/m);
        assert.match(text, /^Subject: Project inquiry: Custom software$/m);
        assert.doesNotMatch(text, /other@example\.test/);
        for (const field of ["name", "email", "goals", "budget", "timeline"]) {
          assert.ok(text.includes(inquiry[field]), field);
        }
      },
    );
    await t.test(
      "rejected message fails and a subsequent retry can succeed",
      async () => {
        state.refuse = true;
        assert.equal(await post(inquiry), 502);
        assert.equal(state.messages.length, 1);
        state.refuse = false;
        assert.equal(await post(inquiry), 200);
        assert.equal(state.messages.length, 2);
      },
    );
    await t.test(
      "optional fields may be omitted and rapid repeats are limited",
      async () => {
        const { name, email, goals } = inquiry;
        assert.equal(await post({ name, email, goals }), 200);
        assert.match(state.messages[2].text, /Project type: Not sure yet/);
        assert.equal(await post({ ...inquiry, type: "mix" }), 200);
        assert.equal(await post(inquiry), 429);
        assert.equal(state.attempts, 5);
        assert.equal(state.messages.length, 4);
      },
    );
  },
);
