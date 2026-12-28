// Never reuse the user's SMTP credentials, even if .env.local is present.
import { spawn } from "node:child_process";
import { smtpSink } from "./inquiry-sink.mjs";

const cleanup = [];
const { env } = await smtpSink({ after: (fn) => cleanup.unshift(fn) });
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3433"],
  {
    env: {
      ...process.env,
      ...env,
      NODE_ENV: "production",
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: "inherit",
  },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.kill());
server.once("exit", (code) => {
  for (const fn of cleanup) fn();
  process.exitCode = code ?? 0;
});
