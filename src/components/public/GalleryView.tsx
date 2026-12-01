"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Images, MapPin, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { api, qs, ApiClientError } from "@/lib/client/api";
import { EmptyState } from "@/components/shared/Primitives";
import { GALLERY_ILLUSTRATIVE } from "@/config/environmentalAssets";

interface GalleryActivity {
  id: string;
  title: string;
  district?: { name: string } | null;
  unionCouncil?: { name: string } | null;
}

interface GalleryPhoto {
  photo: { id: string; type: string; caption?: string | null };
  activity: GalleryActivity;
}

interface LightboxPhoto {
  src: string;
  caption: string;
  title: string;
  district: string;
  type: string;
}

const PAGE_SIZE = 24;

export default function GalleryView() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxPhoto | null>(null);

  const fetchPage = useCallback(async (nextPage: number, append: boolean) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      const d = await api.get<{ total: number; page: number; pageSize: number; items: (GalleryActivity & { photos?: { id: string; type: string; caption?: string | null }[] })[] }>(
        `/api/public/activities${qs({ page: nextPage, pageSize: PAGE_SIZE })}`
      );
      const collected: GalleryPhoto[] = (d.items ?? []).flatMap((a) =>
        (a.photos ?? []).map((photo) => ({
          photo,
          activity: { id: a.id, title: a.title, district: a.district, unionCouncil: a.unionCouncil },
        }))
      );
      setPhotos((prev) => (append ? [...prev, ...collected] : collected));
      setTotal(d.total ?? 0);
      setPage(nextPage);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not load the gallery");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  const hasMore = page * PAGE_SIZE < total;

  function openLightbox(item: GalleryPhoto) {
    setLightbox({
      src: `/api/photos/${item.photo.id}`,
      caption: item.photo.caption ?? "",
      title: item.activity.title,
      district: item.activity.district?.name ?? item.activity.unionCouncil?.name ?? "Malakand Division",
      type: item.photo.type,
    });
  }

  return (
    <div className="bg-background">
      {/* ============ HEADER ============ */}
      <section className="section-pad bg-secondary/40 pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Gallery
            </span>
            <h1 className="mt-3 t-h1 text-foreground">
              Moments from community action
            </h1>
            <p className="mt-3 text-muted-foreground">
              Photographs attached to verified activities across the Division — cleanliness drives, plantation days
              and waste management work, documented by the volunteers who led them.
            </p>
          </div>
        </div>
      </section>

      {/* ============ MASONRY GRID ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="columns-2 gap-4 sm:columns-3 lg:columns-4" aria-hidden="true">
              {[220, 300, 260, 340, 240, 280, 320, 260, 300, 240, 280, 320].map((h, i) => (
                <Skeleton key={i} className="mb-4 block w-full rounded-xl" style={{ height: h }} />
              ))}
            </div>
          ) : photos.length === 0 ? (
            <div className="space-y-8">
              <EmptyState
                icon={Images}
                title="No activity photographs published yet"
                hint="Verified volunteer photos will appear here. Meanwhile, explore illustrative environmental imagery that reflects the initiative’s themes."
              />
              <div>
                <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Illustrative environmental imagery
                </p>
                <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
                  {GALLERY_ILLUSTRATIVE.map((src, i) => (
                    <div key={src} className="relative mb-4 break-inside-avoid overflow-hidden rounded-xl border bg-card" style={{ height: 180 + (i % 3) * 40 }}>
                      <Image src={src} alt="" fill className="object-cover" sizes="(max-width:640px) 50vw, 25vw" aria-hidden="true" />
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-center text-[11px] text-muted-foreground">
                  Stock photography for atmosphere only — not documentary photos of local projects.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
                {photos.map((item) => (
                  <button
                    key={item.photo.id}
                    className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl border bg-card focus-visible:outline-2 focus-visible:outline-primary"
                    onClick={() => openLightbox(item)}
                    aria-label={`View photo from ${item.activity.title}`}
                  >
                    { }
                    <img
                      src={`/api/photos/${item.photo.id}`}
                      alt={item.photo.caption ?? `${item.photo.type} photograph from ${item.activity.title}`}
                      className="w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-black/20 to-transparent p-3 opacity-0 transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="text-left">
                        <span className="block line-clamp-2 text-xs font-bold text-white">{item.activity.title}</span>
                        <span className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-white/80">
                          <MapPin className="h-3 w-3" />
                          {item.activity.district?.name ?? "—"} • {item.photo.type}
                        </span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-col items-center gap-2">
                <p className="text-xs text-muted-foreground" aria-live="polite">
                  Showing {photos.length.toLocaleString()} photograph{photos.length === 1 ? "" : "s"} from verified activities
                </p>
                {hasMore && (
                  <Button
                    variant="outline"
                    className="rounded-full"
                    disabled={loadingMore}
                    onClick={() => fetchPage(page + 1, true)}
                  >
                    {loadingMore ? "Loading…" : "Load more"}
                  </Button>
                )}
              </div>
            </>
          )}

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Demo deployment — records are fictional sample data.
          </p>
        </div>
      </section>

      {/* ============ LIGHTBOX ============ */}
      <Dialog open={!!lightbox} onOpenChange={(v) => !v && setLightbox(null)}>
        <DialogContent className="sm:max-w-3xl">
          {lightbox && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base leading-snug">{lightbox.title}</DialogTitle>
                <DialogDescription className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {lightbox.district}
                </DialogDescription>
              </DialogHeader>
              { }
              <img
                src={lightbox.src}
                alt={`${lightbox.type} photograph from ${lightbox.title}`}
                className="max-h-[70vh] w-full rounded-lg object-contain"
              />
              <div className="space-y-1 text-xs text-muted-foreground">
                {lightbox.caption && <p className="font-semibold text-foreground/80">{lightbox.caption}</p>}
                <p>
                  Activity: {lightbox.title} — {lightbox.district} ({lightbox.type.toLowerCase()} photograph, demo
                  illustration)
                </p>
                <p className="inline-flex items-center gap-1">
                  <BadgeCheck className="h-3 w-3 text-emerald-600" /> From a coordinator-verified activity record
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
