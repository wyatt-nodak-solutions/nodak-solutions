// Test-only SMTP sink. It accepts STARTTLS or implicit TLS, authenticates dummy
// credentials, and retains messages in memory. It cannot relay or forward mail.
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import {
  createSecureContext,
  createServer as createTLSServer,
  TLSSocket,
} from "node:tls";

export async function smtpSink(t, { implicitTLS = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "nodak-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const cert = join(dir, "cert.pem");
  const key = join(dir, "key.pem");
  execFileSync(
    "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-days",
      "1",
      "-subj",
      "/CN=localhost",
      "-addext",
      "subjectAltName=IP:127.0.0.1,DNS:localhost",
      "-keyout",
      key,
      "-out",
      cert,
    ],
    { stdio: "pipe" },
  );
  const credentials = {
    cert: readFileSync(cert),
    key: readFileSync(key),
  };
  const secureContext = createSecureContext(credentials);
  const user = "studio@example.test";
  const pass = "test-only";
  const auth = Buffer.from(`\0${user}\0${pass}`).toString("base64");
  const state = { messages: [], attempts: 0, refuse: false };
  function session(socket) {
    const send = (text) => socket.write(text + "\r\n");
    const lines = createInterface({ input: socket });
    let authenticated = false;
    const envelope = [];
    let body;
    lines.on("line", (line) => {
      if (body) {
        if (line !== ".") return body.push(line.replace(/^\.\./, "."));
        if (!state.refuse)
          state.messages.push({ envelope, text: body.join("\n") });
        body = undefined;
        return send(state.refuse ? "550 Test rejection" : "250 Captured");
      }
      if (line.startsWith("EHLO ")) {
        return send(
          "250-localhost\r\n" +
            (socket.encrypted ? "250 AUTH PLAIN" : "250 STARTTLS"),
        );
      }
      if (line === "STARTTLS" && !socket.encrypted) {
        lines.close();
        send("220 Ready");
        return session(
          new TLSSocket(socket, { isServer: true, secureContext }),
        );
      }
      if (line === "QUIT") return socket.end("221 Bye\r\n");
      if (socket.encrypted && line === "AUTH PLAIN " + auth) {
        authenticated = true;
        return send("235 Authenticated");
      }
      if (!authenticated) return send("530 Authentication required");
      if (/^(MAIL FROM|RCPT TO):/.test(line)) {
        envelope.push(line);
        return send("250 OK");
      }
      if (line === "DATA") {
        body = [];
        return send("354 Go ahead");
      }
      send("502 Unknown command");
    });
  }

  function greet(socket) {
    state.attempts++;
    session(socket);
    socket.write("220 localhost\r\n");
  }
  const server = implicitTLS
    ? createTLSServer(credentials, greet)
    : createServer(greet);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  return {
    state,
    env: {
      SMTP_HOST: "127.0.0.1",
      SMTP_PORT: String(server.address().port),
      SMTP_SECURE: String(implicitTLS),
      SMTP_USER: user,
      SMTP_PASS: pass,
      SMTP_FROM: user,
      NODE_EXTRA_CA_CERTS: cert,
    },
  };
}
