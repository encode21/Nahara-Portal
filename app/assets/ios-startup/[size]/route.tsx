/* eslint-disable @next/next/no-img-element -- ImageResponse renders these images into a PNG. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { THEME_COLOR } from "@/lib/constants/brand";
import { IOS_STARTUP_IMAGES } from "@/lib/constants/ios-startup";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return IOS_STARTUP_IMAGES.map(({ filename }) => ({ size: filename }));
}

export async function GET(_request: Request, { params }: { params: { size: string } }) {
  const image = IOS_STARTUP_IMAGES.find(({ filename }) => filename === params.size);
  if (!image) return new Response("Not found", { status: 404 });

  const [badge, wordmark] = await Promise.all([
    readFile(join(process.cwd(), "public/assets/nahara-badge.png")),
    readFile(join(process.cwd(), "public/assets/nahara-wordmark.png")),
  ]);
  const { width, height, scale } = image;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: THEME_COLOR }}>
      <img src={`data:image/png;base64,${badge.toString("base64")}`} alt="" width={120 * scale} height={108.75 * scale} />
      <img src={`data:image/png;base64,${wordmark.toString("base64")}`} alt="Nahara" width={180 * scale} height={(180 * 125 / 776) * scale} style={{ marginTop: 24 * scale }} />
      <div style={{ display: "flex", marginTop: 18 * scale, fontSize: 14 * scale, letterSpacing: 2 * scale, color: "#5b6478" }}>PORTAL WARGA</div>
    </div>,
    { width, height },
  );
}
