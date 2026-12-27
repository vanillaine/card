"use client";

import type { BadgeItem, ProfileImages } from "@/lib/content";
import { resolveActivity } from "@/lib/lanyard";
import { staggerStyle } from "@/lib/utils";
import { ActivityInfo, HeaderCover, ProfileAvatar, ProfileName } from "./DiscordStatus";
import { useDiscordStatus } from "./useDiscordStatus";

export default function HomeHeader({
  age,
  badges,
  profile,
}: {
  age: number;
  badges: BadgeItem[];
  profile: ProfileImages;
}) {
  const { data, settled } = useDiscordStatus();
  const activity = resolveActivity(data);
  const facts = [{ id: "age", label: "age", value: String(age) }, ...badges];

  return (
    <section>
      <div className="profile-header-bleed profile-header-empty relative isolate overflow-hidden">
        <HeaderCover headerImage={profile.headerImage} active={activity !== null} />
        {activity && <ActivityInfo activity={activity} />}
      </div>

      <div className="flex flex-col gap-x-6 gap-y-4 @4xl:flex-row @4xl:justify-between">
        <div className="flex min-w-0 items-start gap-4 max-md:gap-3">
          <ProfileAvatar data={data} settled={settled} profile={profile} />
          <ProfileName data={data} />
        </div>

        <dl className="flex flex-wrap content-start gap-2 @4xl:min-h-16 @4xl:content-center @4xl:justify-end">
          {facts.map((fact, i) => (
            <div
              key={fact.id}
              data-stagger
              style={staggerStyle(i + 1)}
              className="flex h-[34px] items-center gap-2 rounded border border-border bg-surface px-3"
            >
              <dt className="text-trim text-micro text-gold-soft-foreground uppercase">{fact.label}</dt>
              <dd className="text-trim text-label font-semibold">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
