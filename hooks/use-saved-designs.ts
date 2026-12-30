import { useEffect, useState } from "react";
import { toast } from "sonner";
import { templates } from "@/lib/templates";

const key = "bondify:saved-designs";

// Only template IDs are shared between the catalogue and Design, never draft data.
export function useSavedDesigns() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    function read() {
      try {
        const ids = JSON.parse(localStorage.getItem(key) || "[]");
        const available = templates.map((t) => t.name);
        setSaved(Array.isArray(ids) ? available.filter((id) => ids.includes(id)) : []);
      } catch {
        setSaved([]);
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) read();
    }
    read();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", read);
    };
  }, []);

  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      toast.message("Storage unavailable. Favourites will only last on this page.");
    }
  }
  return { saved, toggle };
}
