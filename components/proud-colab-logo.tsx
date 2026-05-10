import clsx from "clsx";
import type { ImgHTMLAttributes } from "react";

type ProudColabLogoProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "alt" | "width" | "height"
> & {
  variant?: "hero" | "header";
  /** When true, maps to `fetchPriority="high"` for LCP. */
  priority?: boolean;
};

/** Intrinsic size of `public/logo.png` (swap `src` below for `/logo.svg` when you add a vector export). */
const LOGO_WIDTH = 2855;
const LOGO_HEIGHT = 1251;

const variantClass: Record<
  NonNullable<ProudColabLogoProps["variant"]>,
  { className: string }
> = {
  hero: {
    className: "h-auto w-[190px] sm:w-[250px]",
  },
  header: {
    className: "h-auto w-[90px] sm:w-[110px]",
  },
};

export function ProudColabLogo({
  variant = "hero",
  className,
  priority = true,
  fetchPriority,
  decoding = "async",
  ...rest
}: ProudColabLogoProps) {
  const v = variantClass[variant];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Avoid `/_next/image` so PNG alpha isn’t flattened; use `next/image` for photos.
    <img
      src="/logo.png"
      alt="Proud Colab"
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      decoding={decoding}
      fetchPriority={fetchPriority ?? (priority ? "high" : undefined)}
      className={clsx(v.className, className)}
      {...rest}
    />
  );
}
