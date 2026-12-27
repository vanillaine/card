import { Check, Info, OctagonX, X, type LucideIcon } from "lucide-react";
import HomeHeader from "@/components/HomeHeader";
import { PageSection } from "@/components/PageParts";
import { Reveal } from "@/components/Reveal";
import { RichText } from "@/components/RichText";
import { ageOn } from "@/lib/age";
import { birthDate } from "@/data/curated";
import { getHomeContent, type PointerItem } from "@/lib/content";
import { cn, staggerStyle } from "@/lib/utils";

function PointerCard({
  title,
  icon: Icon,
  bullet: Bullet,
  tone,
  items,
}: {
  title: string;
  icon: LucideIcon;
  bullet: LucideIcon;
  tone: { chip: string; bullet: string };
  items: PointerItem[];
}) {
  return (
    <section className="rounded-md border border-border bg-surface p-5 transition-[border-color,box-shadow] duration-250 hover:border-border-strong hover:shadow-sm">
      <h2 className="mb-2 flex items-center gap-3 text-h3">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded", tone.chip)}>
          <Icon className="size-[18px]" strokeWidth={1.75} />
        </span>
        {title}
      </h2>
      <ul>
        {items.map((item, i) => (
          <li
            key={item.id}
            data-stagger
            style={staggerStyle(i + 2)}
            className="flex gap-2.5 border-t border-border py-2.5 text-foreground-2 first:border-t-0 last:pb-0"
          >
            <Bullet aria-hidden className={cn("mt-[3px] size-4 shrink-0", tone.bullet)} strokeWidth={1.75} />
            <span>
              <RichText text={item.body} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function HomePage() {
  const { badges, sections, byf, dni, profile } = await getHomeContent();

  return (
    <>
      <HomeHeader age={ageOn(birthDate)} badges={badges} profile={profile} />

      {sections.map((section, i) => (
        <PageSection key={section.id} title={section.label} description={section.body} index={i + 2} />
      ))}

      <Reveal className="grid items-start gap-4 @3xl:grid-cols-2">
        <PointerCard
          title="Before you follow"
          icon={Info}
          bullet={Check}
          tone={{ chip: "bg-plum-soft text-plum", bullet: "text-plum" }}
          items={byf}
        />
        <PointerCard
          title="Do not interact"
          icon={OctagonX}
          bullet={X}
          tone={{
            chip: "bg-destructive-soft text-destructive-soft-foreground",
            bullet: "text-destructive-soft-foreground",
          }}
          items={dni}
        />
      </Reveal>
    </>
  );
}
