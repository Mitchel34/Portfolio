import { getProjectBySlug } from "@/lib/content";
import { socialImage } from "@/lib/social";

export const alt = "A case study by Mitchel Carson";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProjectImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return socialImage(getProjectBySlug(slug));
}
