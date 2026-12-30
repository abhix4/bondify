const TARGET_BYTES = 300_000;

function readDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Unreadable image"));
    reader.onerror = () => reject(new Error("Unreadable image"));
    reader.readAsDataURL(file);
  });
}

// Use data URLs so draft images survive reload. Downsize large uploads to leave
// room for the rest of the draft in the browser's localStorage quota.
export async function readDraftImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (file.size <= TARGET_BYTES) return readDataUrl(file);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return readDataUrl(file);

    let best: Blob = file;
    for (const limit of [1600, 1200, 900]) {
      const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const compressed = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.84),
      );
      if (compressed && compressed.size < best.size) best = compressed;
      if (best.size <= TARGET_BYTES) break;
    }
    return readDataUrl(best);
  } finally {
    URL.revokeObjectURL(url);
  }
}
