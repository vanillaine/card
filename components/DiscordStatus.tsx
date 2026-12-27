"use client";

import { useEffect, useState } from "react";
import type { ProfileImages } from "@/lib/content";
import { statusLabel, type LanyardData, type ResolvedActivity } from "@/lib/lanyard";
import { cn } from "@/lib/utils";
import { Marquee } from "./Marquee";
import { MediaView } from "./MediaView";

export function ProfileAvatar({
  data,
  settled,
  profile,
}: {
  data: LanyardData | null;
  settled: boolean;
  profile: ProfileImages;
}) {
  const [avatarReady, setAvatarReady] = useState(false);
  const status = data?.discord_status ?? "offline";
  const discordAvatar = data?.discord_user.avatar
    ? `https://cdn.discordapp.com/avatars/${data.discord_user.id}/${data.discord_user.avatar}.png?size=256`
    : null;
  const preferred = profile.useDiscordAvatar ? (discordAvatar ?? profile.avatarImage) : profile.avatarImage;
  const avatarUrl = preferred ?? discordAvatar ?? "https://cdn.discordapp.com/embed/avatars/0.png";

  return (
    <div className="relative z-10 -mt-16 size-32 shrink-0 rounded-full bg-background p-1 max-md:-mt-11 max-md:size-[88px]">
      <div className="relative size-full">
        {!avatarReady && <div className="absolute inset-0 animate-pulse rounded-full bg-muted" />}
        {settled && (
          <div
            className={cn(
              "relative size-full transition-[opacity,scale] duration-300 ease-baton",
              !avatarReady && "scale-95 opacity-0",
            )}
          >
            <MediaView
              src={avatarUrl}
              alt="Profile picture"
              className="size-full rounded-full object-cover"
              onReady={() => setAvatarReady(true)}
            />
            <span className="absolute right-0.5 bottom-0.5 flex size-8 items-center justify-center rounded-full bg-background max-md:-right-0.5 max-md:-bottom-0.5 max-md:size-[26px]">
              <span
                role="img"
                aria-label={statusLabel[status]}
                title={statusLabel[status]}
                className="discord-dot size-[22px] max-md:size-[18px]"
                data-status={status}
              />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProfileName({ data }: { data: LanyardData | null }) {
  const displayName = data?.discord_user.display_name || data?.discord_user.username || "Haseulbintaro";

  return (
    <h1 className="flex min-h-16 min-w-0 items-center text-display font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere] max-md:min-h-11 max-md:text-[1.75rem] max-md:leading-9">
      {displayName}
    </h1>
  );
}

function formatTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

function ActivityProgress({ start, end }: { start: number; end?: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!end || end <= start) {
    return <div className="text-caption tabular-nums">{formatTime(now - start)} elapsed</div>;
  }

  const duration = end - start;
  const elapsed = Math.min(Math.max(now - start, 0), duration);

  return (
    <div>
      <div aria-hidden className="mt-1 h-[5px] overflow-hidden max-md:h-[3px] rounded-full bg-foreground/25">
        <div
          className="h-full rounded-full bg-foreground transition-[width] duration-1000 ease-linear"
          style={{ width: `${(elapsed / duration) * 100}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-caption tabular-nums max-md:mt-0.5 max-md:text-[0.625rem] max-md:leading-3">
        <span>{formatTime(elapsed)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}

export function HeaderCover({ headerImage, active }: { headerImage: string | null; active: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      {headerImage && <MediaView src={headerImage} alt="" className="absolute inset-0 size-full object-cover" />}
      <div className={cn("activity-glass", !active && "opacity-0")} />
    </div>
  );
}

export function ActivityInfo({ activity }: { activity: ResolvedActivity }) {
  const byline = [activity.subtitle, activity.detail].filter(Boolean).join(" · ");

  return (
    <div
      key={`${activity.title}-${activity.start}`}
      className="activity-info fade-swap absolute right-8 bottom-5 w-80 max-w-[calc(100%-9rem)] text-right max-mobile:right-5 max-md:bottom-2.5 max-md:w-48"
    >
      <div className="flex items-center justify-end gap-3 max-md:gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-micro uppercase max-md:text-[0.5625rem] max-md:leading-3">Currently playing</div>
          <Marquee
            text={activity.title}
            className="mt-1 text-title max-md:mt-0 max-md:text-caption max-md:font-semibold"
          />
          {byline && <Marquee text={byline} className="text-caption max-md:text-[0.6875rem] max-md:leading-4" />}
        </div>
        {activity.art && (
          <img
            key={activity.art}
            src={activity.art}
            alt=""
            className="size-16 shrink-0 rounded object-cover shadow-md max-md:size-10"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
        )}
      </div>
      {activity.start && (
        <div className="mt-3 max-md:mt-1.5">
          <ActivityProgress start={activity.start} end={activity.end} />
        </div>
      )}
    </div>
  );
}
