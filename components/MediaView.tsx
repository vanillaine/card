import type { CSSProperties } from "react";
import { isVideoUrl } from "@/lib/media-spec";

export function MediaView({
  src,
  alt,
  className,
  style,
  loading,
  video = isVideoUrl(src),
  onReady,
  onError = onReady,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  loading?: "lazy";
  video?: boolean;
  onReady?: () => void;
  onError?: () => void;
}) {
  if (!video)
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        style={style}
        loading={loading}
        onLoad={onReady}
        onError={onError}
      />
    );

  return (
    <video
      src={src}
      aria-label={alt || undefined}
      className={className}
      style={style}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      controlsList="nodownload noplaybackrate noremoteplayback"
      onLoadedData={onReady}
      onError={onError}
    />
  );
}
