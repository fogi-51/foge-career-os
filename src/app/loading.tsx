export default function Loading() {
  return (
    <main className="min-h-screen bg-[#f5f7f4] p-6 md:p-10">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-5 w-40 rounded bg-[#e4ebe5]" />
        <div className="mt-8 h-36 rounded-[24px] bg-[#e4ebe5]" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-28 rounded-2xl bg-white" />)}
        </div>
        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <div className="h-64 rounded-2xl bg-white" />
          <div className="h-64 rounded-2xl bg-white" />
        </div>
      </div>
    </main>
  );
}
