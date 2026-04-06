export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2 mb-8">
        <div className="h-10 w-64 bg-card rounded-lg" />
        <div className="h-5 w-96 bg-card rounded-lg" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4 h-20" />
        ))}
      </div>
      <div className="bg-card border border-border rounded-xl p-6 h-32" />
      <div className="bg-card border border-border rounded-xl h-96" />
    </div>
  );
}
