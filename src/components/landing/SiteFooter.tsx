import GoogleLogo from "./GoogleLogo";

type FooterColumn = {
  title: string;
  links: string[];
};

const COLUMNS: FooterColumn[] = [
  {
    title: "Products",
    links: [
      "Google Ads",
      "YouTube Ads",
      "Merchant Center",
      "Business Profile",
      "Google Analytics",
      "Manufacturer Center",
    ],
  },
  {
    title: "Learning and support",
    links: [
      "Accelerate with Google",
      "Think with Google",
      "Google Ads Help Center",
      "Your guide to Merchant Center",
      "Your guide to Google Ads",
      "Google Advertiser Community",
    ],
  },
  {
    title: "Partners and developers",
    links: [
      "Google Partners",
      "Google Developers site",
      "Google Ads Scripts",
      "Google Ads Remarketing Tags",
      "Google Ads API",
    ],
  },
  {
    title: "More solutions",
    links: ["Workspace", "Chrome", "Google Cloud", "AdSense", "AdMob"],
  },
];

const BOTTOM_LINKS = ["About Google", "Google products", "Privacy", "Terms"];

/** Site footer: four link columns + bottom bar with grayscale Google logo. */
export default function SiteFooter() {
  return (
    <footer className="bg-[#f8f9fa]">
      <div className="mx-auto max-w-[1470px] px-6 pt-7 lg:px-10">
        {/* Link columns */}
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-[15px] font-medium text-[#202124]">{col.title}</h3>
              <ul className="mt-[22px] space-y-[23px]">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-[13px] text-[#5f6368] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8]"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-[71px] border-t border-[#dadce0] pt-10 pb-[52px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-[26px] gap-y-3">
              <GoogleLogo grayscale className="text-[19px] leading-none" />
              {BOTTOM_LINKS.map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-[13px] text-[#5f6368] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8]"
                >
                  {link}
                </a>
              ))}
            </div>

            <a
              href="#"
              className="flex items-center gap-2.5 text-[13px] text-[#5f6368] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8]"
            >
              <span
                aria-hidden="true"
                className="flex h-[21px] w-[21px] items-center justify-center rounded-full border border-[#5f6368] text-[12px] leading-none font-medium text-[#5f6368]"
              >
                ?
              </span>
              Help
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
