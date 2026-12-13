export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#EAAA00]/20 bg-white overflow-hidden animate-pulse">
      <div className="aspect-square bg-[#DDE3E8]" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 rounded bg-[#CDD5DC]" />
        <div className="h-4 w-3/4 rounded bg-[#CDD5DC]" />
        <div className="h-3 w-1/2 rounded bg-[#CDD5DC]" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-24 rounded bg-[#CDD5DC]" />
          <div className="h-9 w-24 rounded-full bg-[#CDD5DC]" />
        </div>
      </div>
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#EAAA00]/20 bg-[#DDE3E8] overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-[#CDD5DC]" />
      <div className="p-4 space-y-2">
        <div className="h-4 w-2/3 rounded bg-[#C2CCD5]" />
        <div className="h-3 w-1/3 rounded bg-[#C2CCD5]" />
      </div>
    </div>
  );
}
