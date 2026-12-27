export function BrandMark({ subtitle, logo = true }: { subtitle?: string; logo?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      {logo && <img src="/assets/loonaColors.svg" alt="" className="size-7" />}
      <div>
        <div translate="no" className="text-base leading-5 font-extrabold tracking-tight">
          Vanillaine
        </div>
        {subtitle && <div className="text-caption text-muted-foreground">{subtitle}</div>}
      </div>
    </div>
  );
}
