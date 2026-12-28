import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pages } from "@/lib/metadata";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.values(pages).map(({ card }) => ({ card }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ card: string }> },
) {
  const { card } = await params;
  const page = Object.values(pages).find((p) => p.card === card);
  if (!page) return new Response(null, { status: 404 });
  // The static WOFF carries the same 550 outlines as the website's variable font.
  const [font, wordmark] = await Promise.all([
    readFile(join(process.cwd(), "app/share/saira-550.woff")),
    readFile(join(process.cwd(), "app/share/wordmark.png")),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "68px 80px",
        color: "#f6f8fd",
        backgroundColor: "#050d19",
        fontFamily: "Saira",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 33,
          letterSpacing: -1,
        }}
      >
        {/* ImageResponse embeds the local logo directly in the static card. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/png;base64,${wordmark.toString("base64")}`}
          alt="NoDak Solutions"
          width={258}
          height={78}
        />
        <span style={{ color: "#a1b4cf" }}>Fargo, ND</span>
      </div>
      <div
        style={{
          width: "100%",
          marginTop: 32,
          height: 2,
          backgroundColor: "#233146",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 65,
          lineHeight: 1.12,
          letterSpacing: "-0.027em",
          fontSize: page.lines[1].length > 19 ? 79 : 94,
        }}
      >
        <span>{page.lines[0]}</span>
        <span style={{ color: "#79acff" }}>{page.lines[1]}</span>
      </div>
      <span style={{ marginTop: "auto", fontSize: 28, color: "#a1b4cf" }}>
        nodaksolutions.com
      </span>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Saira", data: font }],
    },
  );
}
