"use client";

import { useRef } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PhotoItem, compressImage, approxBytes, formatBytes } from "@/lib/client/image";
import { cn } from "@/lib/utils";

const TYPES: { key: PhotoItem["type"]; label: string }[] = [
  { key: "BEFORE", label: "Before" },
  { key: "DURING", label: "During" },
  { key: "AFTER", label: "After" },
  { key: "OTHER", label: "Other" },
];

export function PhotoUploader({
  value, onChange, max = 8, disabled,
}: {
  value: PhotoItem[];
  onChange: (v: PhotoItem[]) => void;
  max?: number;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const room = max - value.length;
    if (room <= 0) {
      toast.error(`Maximum ${max} photographs`);
      return;
    }
    const adding: PhotoItem[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      if (!["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(file.type)) {
        toast.error(`${file.name}: only JPEG, PNG or WebP images are allowed`);
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 8MB before compression)`);
        continue;
      }
      try {
        const dataUrl = await compressImage(file);
        adding.push({ type: guessType(value.length + adding.length), dataUrl, existing: false });
      } catch {
        toast.error(`Could not process ${file.name}`);
      }
    }
    if (adding.length > 0) {
      onChange([...value, ...adding]);
      toast.success(`${adding.length} photograph${adding.length > 1 ? "s" : ""} added`);
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  function guessType(count: number): PhotoItem["type"] {
    if (count === 0) return "BEFORE";
    if (count === 1) return "DURING";
    return "AFTER";
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        aria-hidden
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {value.map((p, i) => (
          <div key={i} className="group relative overflow-hidden rounded-lg border bg-muted">
            { }
            <img src={p.dataUrl} alt={`Photograph ${i + 1} (${p.type.toLowerCase()})`} className="h-28 w-full object-cover" />
            <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1 rounded-md bg-black/60 px-1.5 py-1">
              <Select
                disabled={disabled}
                value={p.type}
                onValueChange={(v) => {
                  const next = [...value];
                  next[i] = { ...next[i], type: v as PhotoItem["type"] };
                  onChange(next);
                }}
              >
                <SelectTrigger className="h-6 w-[104px] border-none bg-transparent px-1 text-[11px] font-semibold text-white [&>svg]:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((tp) => (
                    <SelectItem key={tp.key} value={tp.key} className="text-xs">{tp.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <button
                type="button"
                aria-label={`Remove photograph ${i + 1}`}
                className="rounded p-1 text-white/80 hover:bg-white/20 hover:text-white"
                onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            {!p.existing && (
              <span className="absolute right-1 top-1 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {formatBytes(approxBytes(p.dataUrl))}
              </span>
            )}
          </div>
        ))}
        {!disabled && value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              "flex h-28 w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input bg-secondary/40 text-muted-foreground transition hover:border-primary hover:bg-secondary hover:text-primary",
              value.length === 0 && "h-40"
            )}
          >
            <ImagePlus className="h-6 w-6" />
            <span className="text-xs font-semibold">
              {value.length === 0 ? "Add photographs" : "Add more"}
            </span>
            <span className="text-[10px]">Before • During • After</span>
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Photographs are compressed automatically in your browser before upload. Attach at least one Before/After photo as evidence. Only approved photographs are shown publicly.
      </p>
    </div>
  );
}

export function AvatarUpload({ dataUrl, onChange, uploading }: { dataUrl?: string | null; onChange: (f: File) => void; uploading?: boolean }) {
  const ref = useRef<HTMLInputElement | null>(null);
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border bg-muted">
        {dataUrl ? (
           
          <img src={dataUrl} alt="Profile" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onChange(f);
          if (ref.current) ref.current.value = "";
        }}
      />
      <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => ref.current?.click()}>
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {dataUrl ? "Change photo" : "Upload photo"}
      </Button>
    </div>
  );
}
