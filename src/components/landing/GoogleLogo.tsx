type GoogleLogoProps = {
  className?: string;
  grayscale?: boolean;
};

/** Google multicolor wordmark built with colored letters. */
export default function GoogleLogo({ className = "", grayscale = false }: GoogleLogoProps) {
  return (
    <span
      className={`font-medium tracking-[-0.02em] select-none ${grayscale ? "grayscale" : ""} ${className}`}
      style={{ fontFamily: "'Product Sans', 'Google Sans', var(--font-roboto), Arial, sans-serif" }}
      aria-label="Google"
      role="img"
    >
      <span className="text-[#4285f4]">G</span>
      <span className="text-[#ea4335]">o</span>
      <span className="text-[#fbbc05]">o</span>
      <span className="text-[#4285f4]">g</span>
      <span className="text-[#34a853]">l</span>
      <span className="text-[#ea4335]">e</span>
    </span>
  );
}
