export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <div className="h-[74px] border-b border-[#E2D9CC] bg-[#FAF7F2]/95" />
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8 animate-pulse">
        <div className="h-64 sm:h-96 rounded-2xl bg-[#EFE9DF]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="aspect-[4/3] rounded-xl bg-[#EFE9DF]" />
          <div className="aspect-[4/3] rounded-xl bg-[#EFE9DF]" />
          <div className="aspect-[4/3] rounded-xl bg-[#EFE9DF] hidden lg:block" />
        </div>
      </div>
    </div>
  );
}
