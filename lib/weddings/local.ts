import { photoLimit, type Draft } from "./model";

let database: Promise<IDBDatabase> | undefined;
function connect() {
  return (database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("bondify-weddings", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
}

async function transaction<T>(
  operation: (store: IDBObjectStore) => IDBRequest<T>,
  mode: IDBTransactionMode = "readonly",
) {
  const db = await connect();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction("drafts", mode);
    const request = operation(tx.objectStore("drafts"));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}
export const readDraft = (id: string) => transaction<Draft | undefined>((store) => store.get(id));
export const listDrafts = () => transaction<Draft[]>((store) => store.getAll());
export const saveDraft = (draft: Draft) => transaction((store) => store.put(draft), "readwrite");
export const removeDraft = (id: string) => transaction((store) => store.delete(id), "readwrite");

export async function readPhoto(file: File) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 15_000_000) {
    throw new Error("Choose a JPG, PNG or WebP up to 15 MB.");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This device couldn’t process the photo.");
    for (const length of [1600, 1200, 900, 640]) {
      const scale = Math.min(1, length / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      let encoded = canvas.toDataURL("image/webp", 0.84);
      // Some mobile browsers can display WebP but only encode JPEG or PNG.
      if (!encoded.startsWith("data:image/webp;base64,"))
        encoded = canvas.toDataURL("image/jpeg", 0.84);
      if (encoded.startsWith("data:image/") && encoded.length < (photoLimit * 4) / 3)
        return encoded;
    }
    throw new Error("Choose a smaller photo.");
  } finally {
    bitmap.close();
  }
}
