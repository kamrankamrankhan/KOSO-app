type Tile =
  | { kind: "img"; src: string; alt: string }
  | { kind: "ph" };

/**
 * 5 x 5 collage grid (row-major), matching the reference layout:
 * photo tiles are livestream-style headshots; six placeholder tiles
 * (pale Google-brand wedge design) sit at r1c1, r1c5, r2c3, r3c2,
 * r4c4, r5c1.
 */
const TILES: Tile[] = [
  { kind: "ph" }, // r1c1
  { kind: "img", src: "/thumbnails/t01.jpg", alt: "Google Ads expert presenting a livestream" },
  { kind: "img", src: "/thumbnails/t02.jpg", alt: "Expert speaking on a video call" },
  { kind: "img", src: "/thumbnails/t03.jpg", alt: "Presenter talking to camera" },
  { kind: "ph" }, // r1c5
  { kind: "img", src: "/thumbnails/t04.jpg", alt: "Professional on a webcam video call" },
  { kind: "img", src: "/thumbnails/t05.jpg", alt: "Speaker presenting from a home office" },
  { kind: "ph" }, // r2c3
  { kind: "img", src: "/thumbnails/t06.jpg", alt: "Expert sharing best practices on video" },
  { kind: "img", src: "/thumbnails/t07.jpg", alt: "Presenter smiling on a video call" },
  { kind: "img", src: "/thumbnails/t08.jpg", alt: "Google Ads specialist in a livestream" },
  { kind: "ph" }, // r3c2
  { kind: "img", src: "/thumbnails/t09.jpg", alt: "Speaker discussing advertising strategy" },
  { kind: "img", src: "/thumbnails/t10.jpg", alt: "Expert presenting new products" },
  { kind: "img", src: "/thumbnails/t11.jpg", alt: "Professional in a video meeting" },
  { kind: "img", src: "/thumbnails/t12.jpg", alt: "Presenter talking about Google Ads" },
  { kind: "img", src: "/thumbnails/t13.jpg", alt: "Expert on a conference call" },
  { kind: "img", src: "/thumbnails/t14.jpg", alt: "Marketing professional on webcam" },
  { kind: "ph" }, // r4c4
  { kind: "img", src: "/thumbnails/t15.jpg", alt: "Speaker at a desk during a livestream" },
  { kind: "ph" }, // r5c1
  { kind: "img", src: "/thumbnails/t16.jpg", alt: "Expert explaining campaign tips" },
  { kind: "img", src: "/thumbnails/t17.jpg", alt: "Presenter gesturing during a session" },
  { kind: "img", src: "/thumbnails/t18.jpg", alt: "Professional talking on camera" },
  { kind: "img", src: "/thumbnails/t19.jpg", alt: "Google Ads expert hosting a webinar" },
];

/** Pale Google-brand placeholder tile: cream wedge, blue diagonal band, green corner. */
function PlaceholderTile() {
  return (
    <div aria-hidden="true" className="aspect-[1.9/1] overflow-hidden rounded-md">
      <svg
        viewBox="0 0 128 67"
        className="h-full w-full"
        preserveAspectRatio="none"
        role="presentation"
      >
        <defs>
          <linearGradient id="phg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5f6f7" />
            <stop offset="55%" stopColor="#f0f1f2" />
            <stop offset="100%" stopColor="#ced2d6" />
          </linearGradient>
        </defs>
        <rect width="128" height="67" fill="url(#phg)" />
        <path d="M0 0 L46 0 L0 44 Z" fill="#faf0c8" />
        <path d="M0 44 L46 0 L78 0 L18 67 L0 67 Z" fill="#c3d3ec" />
        <path d="M0 47 L30 67 L0 67 Z" fill="#dce6dc" />
      </svg>
    </div>
  );
}

/**
 * Hero section: headline + copy + "View Your Invitation" CTA on the left,
 * 5x5 expert video collage on the right.
 */
export default function Hero({ onContinue }: { onContinue: () => void }) {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-[1470px] items-center gap-x-[140px] gap-y-14 px-6 pt-[72px] pb-[64px] sm:pt-[100px] lg:grid-cols-[0.95fr_1fr] lg:px-10 lg:pt-[119px]">
        {/* Left: copy */}
        <div>
          <h1 className="text-[28px] leading-[1.18] font-bold text-[#202124] sm:text-[44px] lg:text-[50px]">
            Where Google Ads{" "}
            <span className="block">experts come to you</span>
          </h1>
          <p className="mt-8 max-w-[600px] text-[15px] leading-[1.75] text-[#5f6368] lg:text-base">
            Stay up-to-date with new products, best practices, and expert advice.
            Register for upcoming livestreams, or watch previous events on demand.
          </p>
          <button
            type="button"
            onClick={onContinue}
            className="mt-6 inline-flex h-12 items-center rounded-[4px] bg-[#1a73e8] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#1b66c9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8] cursor-pointer"
          >
            View Your Invitation
          </button>
        </div>

        {/* Right: expert video collage */}
        <div>
          <div className="grid grid-cols-5 gap-[7px] sm:gap-2.5 lg:gap-[7px]">
            {TILES.map((tile, i) =>
              tile.kind === "img" ? (
                <div
                  key={i}
                  className="aspect-[1.9/1] overflow-hidden rounded-md bg-[#f1f3f4]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tile.src}
                    alt={tile.alt}
                    width={320}
                    height={168}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <PlaceholderTile key={i} />
              ),
            )}
          </div>
          <p className="mt-[18px] flex items-baseline justify-center gap-[7px] text-sm text-[#5f6368]">
            With support from{" "}
            <span className="text-[15px] font-bold tracking-[-0.02em] text-[#2e2e2e]">
              YouTube
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
