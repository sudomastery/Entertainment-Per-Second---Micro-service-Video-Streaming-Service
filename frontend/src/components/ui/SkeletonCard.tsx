export default function SkeletonCard() {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      {/* Thumbnail */}
      <div className="aspect-video rounded-xl bg-surface-elevated" />
      {/* Footer row */}
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-surface-elevated flex-shrink-0 mt-0.5" />
        {/* Text lines */}
        <div className="flex flex-col gap-2 flex-1">
          <div className="h-4 bg-surface-elevated rounded w-full" />
          <div className="h-3 bg-surface-elevated rounded w-3/4" />
          <div className="h-3 bg-surface-elevated rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}
