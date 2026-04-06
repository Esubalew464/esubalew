export default function Loading() {
  return (
    <div className="space-y-4">
      {/* Header Skeleton */}
      <div className="h-12 bg-card rounded-lg animate-pulse" />
      
      {/* Filters Skeleton */}
      <div className="flex gap-4">
        <div className="h-10 w-32 bg-card rounded-lg animate-pulse" />
        <div className="h-10 w-32 bg-card rounded-lg animate-pulse" />
        <div className="h-10 w-32 bg-card rounded-lg animate-pulse" />
      </div>

      {/* Table Rows Skeleton */}
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-card rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  );
}
