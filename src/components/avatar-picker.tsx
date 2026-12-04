"use client";

import { useEffect, useRef, useState } from "react";
import { CameraIcon, CheckIcon, TrashIcon } from "@phosphor-icons/react";
import { clsx } from "@/lib/clsx";
import { AVATAR_COLORS, DEFAULT_AVATAR_COLOR, type AvatarColor } from "@/lib/avatar";
import { Avatar } from "./avatar";

/**
 * The photo-or-colour part of a profile form. It names its fields `photo`,
 * `removePhoto` and `avatarColor`, so the form's server action reads them like
 * any other field. The preview changes the moment something is picked; the
 * save still happens with the rest of the form.
 */
export function AvatarPicker({
  initials,
  url,
  color,
}: {
  initials: string;
  url: string | null;
  color: AvatarColor | null;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(url);
  const [removed, setRemoved] = useState(false);
  const [tone, setTone] = useState<AvatarColor>(color ?? DEFAULT_AVATAR_COLOR);

  // A picked photo is shown from a local URL until the save; free it after.
  useEffect(() => () => {
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
  }, [preview]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setRemoved(false);
  };

  const remove = () => {
    if (fileRef.current) fileRef.current.value = "";
    setPreview(null);
    setRemoved(true);
  };

  const showing = removed ? null : preview;

  return (
    // Laid out by the room the picker has, not the window: side by side only
    // when the swatches fit beside the photo, otherwise stacked.
    <div className="@container">
    <div className="flex flex-col items-center gap-5 @md:flex-row @md:items-center @md:gap-6">
      <div className="relative">
        <Avatar initials={initials} url={showing} color={tone} size={104} className="shadow-[var(--shadow-card)] ring-4 ring-paper" />
        <label
          className="pressable tap-44 absolute -bottom-1 -right-1 grid size-10 cursor-pointer place-items-center rounded-full border border-line bg-paper-raised text-ink shadow-[var(--shadow-pop)] transition-colors hover:bg-paper-sunk"
          aria-label={showing ? "Change photo" : "Add a photo"}
        >
          <CameraIcon size={18} weight="bold" aria-hidden />
          <input
            ref={fileRef}
            type="file"
            name="photo"
            accept="image/png,image/jpeg,image/webp,image/avif"
            className="sr-only"
            onChange={(event) => pick(event.target.files?.[0])}
          />
        </label>
      </div>

      <div className="flex w-full min-w-0 flex-col items-center gap-3 @md:items-start">
        <input type="hidden" name="removePhoto" value={removed ? "1" : ""} />
        <fieldset className="flex min-w-0 flex-col items-center gap-2 @md:items-start">
          <legend className="mb-2 text-center text-[13px] font-medium text-ink-soft @md:text-left">
            {showing ? "Colour, for when there's no photo" : "Pick your colour"}
          </legend>
          <div className="flex flex-wrap justify-center gap-2.5 @md:justify-start">
            {(Object.keys(AVATAR_COLORS) as AvatarColor[]).map((key) => {
              const swatch = AVATAR_COLORS[key];
              const on = tone === key;
              return (
                <label key={key} className="pressable tap-44 relative grid size-9 cursor-pointer place-items-center rounded-full" title={swatch.label}>
                  <input
                    type="radio"
                    name="avatarColor"
                    value={key}
                    checked={on}
                    onChange={() => setTone(key)}
                    className="peer sr-only"
                    aria-label={swatch.label}
                  />
                  <span
                    aria-hidden
                    className={clsx(
                      "absolute inset-0 rounded-full transition-[box-shadow,scale] duration-200 ease-[var(--ease-out)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-coffee",
                      on ? "scale-100 shadow-[0_0_0_2px_var(--color-paper),0_0_0_4px_var(--color-ink)]" : "scale-90 hover:scale-100",
                    )}
                    style={{ backgroundImage: `linear-gradient(140deg, ${swatch.from}, ${swatch.to})` }}
                  />
                  {on && <CheckIcon size={15} weight="bold" className="relative text-white" aria-hidden />}
                </label>
              );
            })}
          </div>
        </fieldset>
        {showing && (
          <button
            type="button"
            onClick={remove}
            className="pressable tap-44 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-soft transition-colors hover:text-warn"
          >
            <TrashIcon size={15} weight="bold" aria-hidden />
            Remove photo
          </button>
        )}
      </div>
    </div>
    </div>
  );
}
