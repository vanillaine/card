export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex max-w-[1280px] flex-col gap-10">{children}</div>;
}
