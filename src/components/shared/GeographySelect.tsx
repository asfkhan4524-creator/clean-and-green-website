"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { useAppStore } from "@/lib/client/store";
import { useT } from "@/lib/client/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Fetches and caches the geography tree */
export function useGeography() {
  const geo = useAppStore((s) => s.geo);
  const setGeo = useAppStore((s) => s.setGeo);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (geo.length > 0) return;
    let alive = true;
    Promise.resolve().then(() => {
      if (alive) setLoading(true);
    });
    api.get<{ districts: any[] }>("/api/geography")
      .then((d) => {
        if (alive) setGeo(d.districts);
      })
      .catch(() => undefined)
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [geo.length, setGeo]);

  return { geo, loading };
}

export interface GeoValue {
  districtId?: string | null;
  tehsilId?: string | null;
  unionCouncilId?: string | null;
  village?: string | null;
}

export function GeographySelect({
  value, onChange, requiredAll = true, className, disabled = false,
}: {
  value: GeoValue;
  onChange: (v: GeoValue) => void;
  requiredAll?: boolean;
  className?: string;
  disabled?: boolean;
}) {
  const { geo } = useGeography();
  const { t } = useT();

  const district = geo.find((d) => d.id === value.districtId);
  const tehsil = district?.tehsils?.find((x) => x.id === value.tehsilId);
  const uc = tehsil?.ucs?.find((x) => x.id === value.unionCouncilId);

  return (
    <div className={cn("grid gap-3 sm:grid-cols-3", className)}>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-foreground/80">{t("district")} *</label>
        <Select
          disabled={disabled}
          value={value.districtId ?? undefined}
          onValueChange={(v) => onChange({ districtId: v, tehsilId: undefined, unionCouncilId: undefined })}
        >
          <SelectTrigger aria-label={t("district")} className="w-full">
            <SelectValue placeholder={t("district")} />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {geo.map((d) => (
              <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-foreground/80">{t("tehsil")} *</label>
        <Select
          disabled={disabled || !district}
          value={value.tehsilId ?? undefined}
          onValueChange={(v) => onChange({ districtId: value.districtId, tehsilId: v, unionCouncilId: undefined })}
        >
          <SelectTrigger aria-label={t("tehsil")} className="w-full">
            <SelectValue placeholder={t("tehsil")} />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {(district?.tehsils ?? []).map((x) => (
              <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-foreground/80">{t("unionCouncil")} *</label>
        <Select
          disabled={disabled || !tehsil}
          value={value.unionCouncilId ?? undefined}
          onValueChange={(v) => onChange({ districtId: value.districtId, tehsilId: value.tehsilId, unionCouncilId: v })}
        >
          <SelectTrigger aria-label={t("unionCouncil")} className="w-full">
            <SelectValue placeholder={t("unionCouncil")} />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {(tehsil?.ucs ?? []).map((x) => (
              <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
