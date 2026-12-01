"use client";

export interface PhotoItem {
  id?: string; // existing photo id (served from /api/photos/:id)
  type: "BEFORE" | "DURING" | "AFTER" | "OTHER";
  dataUrl: string; // data: URL for new, /api/photos/:id for existing
  caption?: string;
  existing?: boolean;
}

/**
 * Compress an image file in the browser via canvas.
 * Returns a JPEG data URL (max ~1400px, quality 0.82). SVG passes through.
 */
export async function compressImage(file: File, maxDim = 1400, quality = 0.82): Promise<string> {
  if (file.type === "image/svg+xml") {
    return await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read file"));
    r.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Invalid image"));
    image.src = dataUrl;
  });
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

export function approxBytes(dataUrl: string): number {
  const m = /^data:[^;]+;base64,(.+)$/.exec(dataUrl);
  return m ? Math.floor(m[1].length * 0.75) : Math.floor(dataUrl.length * 0.5);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
