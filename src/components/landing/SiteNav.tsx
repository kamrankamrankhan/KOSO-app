import GoogleLogo from "./GoogleLogo";

/** Top navigation bar: Google Ads logo + Sign in button (wired to the app's login). */
export default function SiteNav({ onSignIn }: { onSignIn: () => void }) {
  return (
    <header className="border-b border-[#e0e0e0] bg-white">
      <div className="mx-auto flex h-[65px] max-w-[1470px] items-center justify-between px-6 lg:px-10">
        <a href="#" className="flex items-baseline gap-[6px]" aria-label="Google Ads home">
          <GoogleLogo className="text-[25px] leading-none" />
          <span
            className="text-[25px] leading-none font-medium text-[#5f6368]"
            style={{ fontFamily: "'Product Sans', 'Google Sans', var(--font-roboto), Arial, sans-serif" }}
          >
            Ads
          </span>
        </a>
        <button
          type="button"
          onClick={onSignIn}
          className="rounded-[4px] border border-[#dadce0] bg-white px-[22px] py-[9px] text-sm font-medium text-[#1a73e8] transition-colors hover:bg-[#f8f9fa] cursor-pointer"
        >
          Sign in
        </button>
      </div>
    </header>
  );
}
