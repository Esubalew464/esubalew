export default function NewsLoading() {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="mb-8">
        <div className="h-10 bg-card rounded-lg w-48 mb-2 animate-pulse" />
        <div className="h-4 bg-card rounded-lg w-96 animate-pulse" />
      </div>

      {/* Filters Skeleton */}
      <div className="flex gap-3 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-10 bg-card rounded-lg w-24 animate-pulse" />
        ))}
      </div>

      {/* News Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="h-6 bg-muted rounded-lg w-3/4 animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded-lg animate-pulse" />
              <div className="h-4 bg-muted rounded-lg w-5/6 animate-pulse" />
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-border">
              <div className="h-3 bg-muted rounded-lg w-20 animate-pulse" />
              <div className="h-8 bg-muted rounded-lg w-16 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
