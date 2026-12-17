import { socialImage } from "@/lib/social";

export const alt = "Mitchel Carson · Software engineer and AI researcher";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function PortfolioImage() {
  return socialImage();
}
