"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import { useLocale } from "./locale-provider";

type ImageSelectorProps = {
  images: string[];
  onChange: (update: (images: string[]) => string[]) => void;
  maxImages?: number;
  position?: string;
};

export default function ImageSection({
  images,
  onChange,
  maxImages = 4,
  position = "50",
}: ImageSelectorProps) {
  const { t } = useLocale();
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const selectRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = async (files: FileList | null) => {
    if (!files?.length || loading || images.length >= maxImages) return;

    const remaining = maxImages - images.length;
    const selectedFiles = Array.from(files).slice(0, remaining);

    setLoading(true);
    try {
      const uploaded = await Promise.all(selectedFiles.map(readDraftImage));
      onChange((current) => [...current, ...uploaded].slice(0, maxImages));
    } catch {
      toast.error(t("images.uploadError"));
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index: number) => {
    onChange((current) => current.filter((_, i) => i !== index));
    requestAnimationFrame(() => selectRef.current?.focus());
  };

  return (
    <div className="w-full">
      {/* Upload Button */}
      <button
        ref={selectRef}
        type="button"
        disabled={loading || images.length >= maxImages}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleSelect(event.dataTransfer.files);
        }}
        className={`border-input text-secondary-foreground hover:bg-muted w-full cursor-pointer border border-dashed px-4 py-6 text-sm ${dragging ? "bg-secondary" : "bg-white"}`}
      >
        <ImagePlus size={24} className="text-primary mx-auto mb-2" strokeWidth={1.5} />
        <span className="font-medium">
          {loading
            ? t("images.addingPhotos")
            : t("images.selectPhotos", { current: images.length, max: maxImages })}
        </span>
        <span className="text-muted-foreground pointer-events-none mt-1 hidden text-xs md:block">
          {t("images.orDrop")}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void handleSelect(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Preview Grid */}
      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {images.map((src, index) => (
            <div
              key={index}
              className="group relative aspect-[0.8] w-full max-w-48 overflow-hidden rounded-xl border border-neutral-200"
            >
              <img
                style={{ objectPosition: index === 0 ? `${position}% ${position}%` : undefined }}
                src={src}
                alt={t("images.selected", { number: index + 1 })}
                className="h-full w-full object-cover"
              />

              {images.length > 1 &&
                (index === 0 ? (
                  <span className="text-primary absolute bottom-2 left-2 rounded-md bg-white px-2.5 py-1.5 text-xs font-medium">
                    {t("images.firstPhoto")}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    aria-label={t("images.makePhotoFirst", { number: index + 1 })}
                    onClick={() => {
                      onChange((current) => [
                        current[index],
                        ...current.filter((_, i) => i !== index),
                      ]);
                    }}
                    className="text-foreground hover:bg-secondary absolute bottom-2 left-2 bg-white px-2.5 py-1.5 text-xs font-medium"
                  >
                    {t("images.makeFirst")}
                  </button>
                ))}
              <button
                type="button"
                disabled={loading}
                aria-label={t("images.removePhoto", { number: index + 1 })}
                onClick={() => removeImage(index)}
                className="absolute top-2 right-2 grid size-8 place-items-center bg-black/70 text-white"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
