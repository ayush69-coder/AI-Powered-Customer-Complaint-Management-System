function LoadingSkeleton({ type = 'card', count = 1 }) {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="card space-y-3">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-8 w-16" />
            <div className="skeleton h-3 w-36" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="card space-y-4">
        <div className="skeleton h-8 w-48" />
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <div className="skeleton h-6 flex-1" />
            <div className="skeleton h-6 w-24" />
            <div className="skeleton h-6 w-20" />
            <div className="skeleton h-6 w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'detail') {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="card space-y-4">
          <div className="skeleton h-6 w-48" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      </div>
    );
  }

  return null;
}

export default LoadingSkeleton;
