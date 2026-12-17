import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BrandMark } from "@/components/Brand";
import { site, type Project } from "@/lib/content";

export function iconImage(size: number) {
  return new ImageResponse(
    <div style={{ display: "flex", width: size, height: size, alignItems: "center", justifyContent: "center", color: "#e9f8ff", background: "#115b86" }}>
      <BrandMark size={Math.round(size * .8)} />
    </div>,
    { height: size, width: size },
  );
}

export async function socialImage(project?: Project) {
  const image = await readFile(join(process.cwd(), "src/lib/valley-social.jpg"));
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "66px 75px",
      backgroundColor: "#edf6fb", backgroundImage: "url(data:image/jpeg;base64," + image.toString("base64") + ")",
      backgroundSize: "cover", backgroundPosition: "center bottom", color: "#0c2136",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, color: "#115b86", fontSize: 30 }}>
        <BrandMark size={51} />
        <span>{project ? site.name + "  ·  Case study" : "mitchelcarson.com"}</span>
      </div>
      <div style={{ display: "flex", fontSize: 111, fontWeight: 700, letterSpacing: "-.045em", marginTop: 48, lineHeight: 1.1 }}>
        {project?.title ?? site.name}
      </div>
      <div style={{ display: "flex", maxWidth: 1040, color: "#154568", fontSize: 41, lineHeight: 1.21, letterSpacing: "-.024em", marginTop: 21 }}>
        {project?.subtitle ?? "Software engineer & AI researcher"}
      </div>
    </div>,
    { width: 1200, height: 630, renderer: "sharp" },
  );
}
