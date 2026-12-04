import Image from "next/image";
import { clsx } from "@/lib/clsx";
import { AVATAR_COLORS, DEFAULT_AVATAR_COLOR, type AvatarColor } from "@/lib/avatar";

/**
 * A person's circle: their photo if they've added one, otherwise their
 * initials on the colour they chose. Decorative (their name always sits
 * beside it), so it carries no alt text of its own.
 */
export function Avatar({
  initials,
  url,
  color,
  size = 40,
  className,
}: {
  initials: string;
  url?: string | null;
  color?: AvatarColor | null;
  size?: number;
  className?: string;
}) {
  const box = { width: size, height: size };
  if (url) {
    return (
      <span aria-hidden className={clsx("relative block shrink-0 overflow-hidden rounded-full bg-paper-sunk", className)} style={box}>
        <Image
          src={url}
          alt=""
          fill
          sizes={`${size}px`}
          // A photo just picked in the form is a local blob: show it as is.
          unoptimized={url.startsWith("blob:")}
          className="object-cover"
        />
      </span>
    );
  }
  const tone = AVATAR_COLORS[color ?? DEFAULT_AVATAR_COLOR];
  return (
    <span
      aria-hidden
      className={clsx("grid shrink-0 select-none place-items-center rounded-full font-semibold text-white", className)}
      style={{
        ...box,
        fontSize: Math.round(size * 0.36),
        backgroundImage: `linear-gradient(140deg, ${tone.from}, ${tone.to})`,
        boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.18)",
      }}
    >
      {initials}
    </span>
  );
}
