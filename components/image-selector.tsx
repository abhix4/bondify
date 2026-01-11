"use client";

import React, { useRef } from "react";

type ImageSelectorProps = {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
};

export default function ImageSection({ images, onChange, maxImages = 4 }: ImageSelectorProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = (files: FileList | null) => {
    if (!files) return;

    const remaining = maxImages - images.length;
    const selectedFiles = Array.from(files).slice(0, remaining);

    selectedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onChange([...images, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div className="w-full">
      {/* Upload Button */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer border border-dashed border-neutral-400 px-4 py-3 text-sm hover:bg-neutral-100"
      >
        Select Photos ({images.length}/{maxImages})
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => handleSelect(e.target.files)}
      />

      {/* Preview Grid */}
      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 lg:grid-cols-5">
          {images.map((src, index) => (
            <div key={index} className="group relative h-40 w-40 overflow-hidden border">
              <img src={src} alt={`Selected ${index + 1}`} className="h-full w-full object-cover" />

              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-1 right-1 hidden rounded bg-black/70 px-2 py-1 text-xs text-white group-hover:block"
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
