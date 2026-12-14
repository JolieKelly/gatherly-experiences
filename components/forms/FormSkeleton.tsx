/** Placeholder shown while the enquiry form reads the query string. Mirrors the form's layout. */
export function FormSkeleton() {
  const block = "rounded-2xl bg-ivory";
  const legend = (
    <div className="flex items-center gap-3">
      <div className="size-7 rounded-full bg-blush" />
      <div className={`h-4 w-24 ${block}`} />
      <div className="h-px flex-1 bg-line/70" />
    </div>
  );
  return (
    <div>
      <p className="sr-only">Loading the enquiry form…</p>
      <div aria-hidden="true" className="animate-pulse">
        <div className={`h-9 w-3/4 ${block}`} />
        <div className={`mt-3 h-5 w-2/3 ${block}`} />
        <div className="mt-8 space-y-5">
          {legend}
          <div className={`h-4 w-48 ${block}`} />
          <div className={`h-[54px] ${block}`} />
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={`h-[54px] ${block}`} />
            <div className={`h-[54px] ${block}`} />
          </div>
        </div>
        <div className="mt-9 space-y-5">
          {legend}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={`h-[54px] ${block}`} />
            <div className={`h-[54px] ${block}`} />
          </div>
          <div className={`h-[54px] ${block}`} />
          <div className={`h-[112px] ${block}`} />
        </div>
        <div className="mt-9 h-14 rounded-full bg-blush" />
      </div>
    </div>
  );
}
