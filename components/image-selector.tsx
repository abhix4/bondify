"use client";

import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";

type ImageSelectorProps = {
  images: string[];
  onChange: (update: (images: string[]) => string[]) => void;
  maxImages?: number;
};

export default function ImageSection({ images, onChange, maxImages = 4 }: ImageSelectorProps) {
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = async (files: FileList | null) => {
    if (!files) return;

    const remaining = maxImages - images.length;
    const selectedFiles = Array.from(files).slice(0, remaining);

    setLoading(true);
    try {
      const uploaded = await Promise.all(selectedFiles.map(readDraftImage));
      onChange((current) => [...current, ...uploaded].slice(0, maxImages));
    } catch {
      toast.error("Unable to upload photos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index: number) => {
    onChange((current) => current.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full">
      {/* Upload Button */}
      <button
        type="button"
        disabled={loading || images.length >= maxImages}
        onClick={() => inputRef.current?.click()}
        className="w-full cursor-pointer rounded-none border border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-xs text-neutral-500 hover:bg-neutral-100"
      >
        {loading ? "Adding photos…" : `Select Photos (${images.length}/${maxImages})`}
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
              className="group relative aspect-[0.8] w-full overflow-hidden rounded-none border border-neutral-200"
            >
              <img src={src} alt={`Selected ${index + 1}`} className="h-full w-full object-cover" />

              <button
                type="button"
                disabled={loading}
                aria-label={`Remove photo ${index + 1}`}
                onClick={() => removeImage(index)}
                className="absolute top-1 right-1 rounded-none bg-black/70 px-2 py-1 text-xs text-white"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
