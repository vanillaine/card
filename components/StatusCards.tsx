import { BookOpen, Gamepad2, Tv, type LucideIcon } from "lucide-react";
import { fetchOverwatchSummary } from "@/lib/overfast";
import { fetchMalActivity } from "@/lib/mal";
import { fetchFfxivProfile } from "@/lib/lodestone";
import { fetchUmaProfile, formatParent } from "@/lib/umamoe";
import { monsterHunterWilds, staticAnimeStatus, staticMangaStatus, umamusume } from "@/data/curated";
import { cn, staggerStyle } from "@/lib/utils";

type StatusItem = { title: string; image: string; lines: string[] };

function StatusRow({ variant, title, image, lines }: StatusItem & { variant: "game" | "poster" }) {
  return (
    <li className="flex items-center gap-3 border-t border-dashed border-border py-2.5 first:border-t-0 first:pt-0 last:pb-0">
      <img
        src={image}
        alt=""
        className={cn("w-12 shrink-0 rounded object-cover", variant === "game" ? "h-12" : "h-16")}
      />
      <div className="min-w-0">
        <div className="text-label font-semibold">{title}</div>
        {lines.map((line) => (
          <div key={line} className="text-caption text-muted-foreground">
            {line}
          </div>
        ))}
      </div>
    </li>
  );
}

function StatusCard({
  icon: Icon,
  heading,
  variant,
  items,
  index,
}: {
  icon: LucideIcon;
  heading: string;
  variant: "game" | "poster";
  items: StatusItem[];
  index: number;
}) {
  return (
    <section
      data-stagger
      style={staggerStyle(index)}
      className="rounded-md border border-border bg-surface p-3.5 transition-[border-color,box-shadow] duration-250 hover:border-border-strong hover:shadow-sm"
    >
      <h2 className="mb-3 flex items-center gap-2 text-micro text-muted-foreground uppercase">
        <Icon className="size-3.5" strokeWidth={1.75} />
        {heading}
      </h2>
      <ul>
        {items.map((item) => (
          <StatusRow key={item.title} variant={variant} {...item} />
        ))}
      </ul>
    </section>
  );
}

const fromMal = (items: { title: string; image: string; progress: string }[] = []): StatusItem[] =>
  items.map((i) => ({ title: i.title, image: i.image, lines: [i.progress] }));

export default async function StatusCards() {
  const [overwatch, activity, ffxiv, uma] = await Promise.all([
    fetchOverwatchSummary(),
    fetchMalActivity(),
    fetchFfxivProfile(),
    fetchUmaProfile(umamusume.accountId),
  ]);

  const watching = [...fromMal(activity?.anime), staticAnimeStatus];
  const reading = [...fromMal(activity?.manga), staticMangaStatus];

  const games: StatusItem[] = [
    ...(ffxiv
      ? [
          {
            title: "Final Fantasy XIV",
            image: ffxiv.avatar,
            lines: [`${ffxiv.name} (${ffxiv.world})`, [ffxiv.job, `Lv ${ffxiv.level}`].filter(Boolean).join(" ")],
          },
        ]
      : []),
    {
      title: "Monster Hunter Wilds",
      image: "https://cdn2.steamgriddb.com/icon_thumb/a82115443df2caf9fd37795fe824a039.png",
      lines: [monsterHunterWilds.hunterName, monsterHunterWilds.weapons],
    },
    {
      title: "Overwatch",
      image: "https://cdn2.steamgriddb.com/icon_thumb/0cf7b480289c0c4b07b6d3bd72fef0c9.png",
      lines: [overwatch.username, overwatch.rankLabel],
    },
    {
      title: "Umamusume",
      image: "https://cdn2.steamgriddb.com/icon/19cba97c59c6ddc49816b65a9cdddd6d/32/256x256.png",
      lines: uma ? [uma.name, ...(uma.parent ? [formatParent(uma.parent)] : [])] : [umamusume.trainerName],
    },
  ];

  return (
    <>
      <StatusCard index={0} icon={Gamepad2} heading="Currently playing" variant="game" items={games} />
      <StatusCard index={2} icon={Tv} heading="Currently watching" variant="poster" items={watching} />
      <StatusCard index={4} icon={BookOpen} heading="Currently reading" variant="poster" items={reading} />
    </>
  );
}
