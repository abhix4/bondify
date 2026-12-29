import { useAtom, useAtomValue } from "jotai";
import { CustomAtom, UserImagesAtom } from "@/atoms/user";
import ImageSection from "./image-selector";
import { Camera, LoaderCircle, Pencil } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import styles from "./editor-workspace.module.css";

export function PortraitButton({ onManage }: { onManage: () => void }) {
  const [photos, setPhotos] = useAtom(UserImagesAtom);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const first = photos.url[0];
  const position = useAtomValue(CustomAtom).photoPosition ?? "50";
  return (
    <div className={styles.portrait}>
      <input
        hidden
        type="file"
        ref={input}
        accept="image/*"
        aria-label="Upload portrait"
        onChange={async (event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          setBusy(true);
          try {
            const src = await readDraftImage(file);
            setPhotos(({ url }) => ({ url: url.length < 4 ? [src, ...url] : url }));
          } catch {
            toast.error("Could not read the photo. Please try another image.");
          } finally {
            setBusy(false);
          }
        }}
      />
      <button
        type="button"
        disabled={busy}
        className={styles.frame}
        aria-label={first ? "Edit photos" : "Add photo"}
        onClick={first ? onManage : () => input.current?.click()}
      >
        <svg
          viewBox="0 0 88 100"
          fill="none"
          aria-hidden="true"
          stroke="currentColor"
          strokeLinecap="round"
        >
          <path
            d={`M8 8 ${"q3-5 6 0t6 0 ".repeat(6)} ${"q5 3 0 6t0 6 ".repeat(7)} ${"q-3 5-6 0t-6 0 ".repeat(6)} ${"q-5-3 0-6t0-6 ".repeat(7)}Z`}
          />
          <path d="M11 11l66 1-.5 76.5-65 1Z" strokeWidth=".7" />
        </svg>
        {first ? (
          <>
            <img src={first} alt="" style={{ objectPosition: `${position}% ${position}%` }} />
            <span>
              <Pencil size={12} />
            </span>
          </>
        ) : busy ? (
          <LoaderCircle size={22} className="animate-spin" />
        ) : (
          <>
            <Camera size={22} strokeWidth={1.5} />
            Add photo
          </>
        )}
      </button>
    </div>
  );
}

export default function ImageLayout() {
  const [custom, setCustom] = useAtom(CustomAtom);
  const [userImage, setUserImage] = useAtom(UserImagesAtom);
  const profile = custom.photoPlacement === "profile";
  return (
    <div className={styles.photoPanel}>
      <p>Add up to four photos. Choose which one appears first.</p>
      <ImageSection
        images={userImage.url}
        position={profile ? custom.photoPosition : undefined}
        onChange={(update) => {
          const url = update(userImage.url);
          if (url[0] !== userImage.url[0]) setCustom((prev) => ({ ...prev, photoPosition: "50" }));
          setUserImage({ url });
        }}
        maxImages={4}
      />
      {profile && userImage.url[0] && (
        <div className={styles.crop}>
          <label htmlFor="portrait-position">Portrait position</label>
          <button
            type="button"
            onClick={() => setCustom((prev) => ({ ...prev, photoPosition: "50" }))}
          >
            Centre
          </button>
          <input
            type="range"
            min="0"
            max="100"
            id="portrait-position"
            value={custom.photoPosition ?? "50"}
            onChange={(event) =>
              setCustom((prev) => ({ ...prev, photoPosition: event.target.value }))
            }
          />
        </div>
      )}
      <label className={styles.photoPlacement}>
        <input
          type="checkbox"
          checked={custom.photoPlacement === "profile"}
          onChange={(event) => {
            const photoPlacement = event.target.checked ? "profile" : "separate";
            setCustom((current) => ({ ...current, photoPlacement }));
          }}
        />
        <span>
          Show first photo on page one
          <small>
            {custom.photoPlacement === "profile"
              ? "Additional photos appear on a separate page."
              : "All photos appear on a separate page."}
          </small>
        </span>
      </label>
    </div>
  );
}
