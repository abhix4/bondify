import { useAtom, useAtomValue } from "jotai";
import { CustomAtom, UserImagesAtom } from "@/atoms/user";
import ImageSection from "./image-selector";
import { Camera, LoaderCircle, Pencil } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import styles from "./editor-workspace.module.css";
import { useLocale } from "./locale-provider";

export function PortraitButton({ onManage }: { onManage: () => void }) {
  const { t } = useLocale();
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
        aria-label={t("images.uploadPortrait")}
        onChange={async (event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          setBusy(true);
          try {
            const src = await readDraftImage(file);
            setPhotos(({ url }) => ({ url: url.length < 4 ? [src, ...url] : url }));
          } catch {
            toast.error(t("editor.couldNotReadPhoto"));
          } finally {
            setBusy(false);
          }
        }}
      />
      <button
        type="button"
        disabled={busy}
        className={styles.frame}
        aria-label={first ? t("images.editPhotos") : t("images.addPhoto")}
        onClick={first ? onManage : () => input.current?.click()}
      >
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
            {t("images.addPhoto")}
          </>
        )}
      </button>
    </div>
  );
}

export default function ImageLayout() {
  const { t } = useLocale();
  const [custom, setCustom] = useAtom(CustomAtom);
  const [userImage, setUserImage] = useAtom(UserImagesAtom);
  const profile = custom.photoPlacement === "profile";
  return (
    <div className={`ui-enter ${styles.photoPanel}`}>
      <p>{t("images.addUpToFour")}</p>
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
          <label htmlFor="portrait-position">{t("images.portraitPosition")}</label>
          <button
            type="button"
            onClick={() => setCustom((prev) => ({ ...prev, photoPosition: "50" }))}
          >
            {t("images.centre")}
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
          {t("images.showFirstPhoto")}
          <small>
            {custom.photoPlacement === "profile"
              ? t("images.separateProfile")
              : t("images.separateAll")}
          </small>
        </span>
      </label>
    </div>
  );
}
