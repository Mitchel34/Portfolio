import { useId } from "react";

/** Decorative plates for the three case studies. Only ForecastChart displays measurements. */
export function ProjectArtwork({ slug }: { slug: string }) {
  const id = useId();
  return (
    <div className={"work-art art-" + slug} aria-hidden="true">
      <svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <pattern id={id + "grid"} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="8" cy="8" r=".75" fill="currentColor" fillOpacity=".43" />
          </pattern>
          <linearGradient id={id + "fade"} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="currentColor" stopOpacity=".28" />
            <stop offset=".6" stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".5" />
          </linearGradient>
        </defs>
        <rect width="400" height="190" fill={"url(#" + id + "grid)"} />
        {slug === "hydra-temporal" ? (
          <g stroke={"url(#" + id + "fade)"} className="art-wave">
            {Array.from({ length: 27 }, (_, n) => (
              <path key={n} strokeWidth="1.1" d={
                "M-30 " + (170 - n * 2.2) +
                " C90 " + (210 - n * 6) + " 103 " + (-90 + n * 10) + " 207 " + (64 + n * 2.3) +
                " S339 " + (121 - n * 7.25) + " 430 " + (7 + n * 4.8)
              }/>
            ))}
          </g>
        ) : slug === "usaa-risk-services" ? (
          <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            {[-1, 1].map(dir => (
              <g key={dir} transform={"translate(200 95) scale(" + dir + ")"}>
                {[0, 18, 36, 54, 72].map((d,i) => <path key={d} d={"M-216 " + (-68 + d) + " H-141Q-126 " + (-68 + d) + " -116 " + (-58 + d) + "L-82 " + (-24 + d) + "H-25"}
                  opacity={1 - i * .155} />)}
                <g transform={"translate(-87 -17) scale(" + dir + ")"}>
                  <rect x="-43" y="-31" width="86" height="62" rx="9" className="art-fill" strokeWidth="1.5" />
                  <circle cx="-22" cy="-7" r="6" strokeWidth="1.8"/>
                  <path d="M-33 11a11 10 0 0 1 22 0M0-9H29M0 1H29M0 11H14" strokeWidth="1.9" />
                </g>
              </g>
            ))}
            <path d="M-32 -8 H29 l-7 -7 M32 8 H-29 l7 7" transform="translate(200 95)" strokeWidth="2.2"/>
          </g>
        ) : (
          <g stroke="currentColor" className="art-orbit">
            {Array.from({ length: 17 }, (_, i) =>
              <ellipse key={i} cx="200" cy="95" rx="145" ry="47" transform={"rotate(" + (i * 4 - 32) + " 200 95)"}
                strokeOpacity={i % 4 ? .51 : .88} />
            )}
            <circle cx="200" cy="95" r="31" strokeWidth="1.3" className="art-fill" />
            <path d="m187 95 9 9 17-19" strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="345" cy="95" r="5" fill="currentColor" />
            <circle cx="65.55" cy="40.68" r="4" fill="currentColor"/>
          </g>
        )}
      </svg>
    </div>
  );
}
