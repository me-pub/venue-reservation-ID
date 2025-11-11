import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/master-data')({
  component: MasterDataPage,
})

function MasterDataPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] p-6">
      <div className="mx-auto max-w-4xl rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-500">Master Data API</p>
        <h1 className="mt-4 text-3xl font-bold text-[#0d141b]">Server functions are ready</h1>
        <p className="mt-2 text-sm text-slate-600">
          Use the Drizzle-backed server helpers under <code className="rounded px-1 text-sm text-[#137fec]">src/server/master-data.server.ts</code> to seed and manage sport types, venues, and courts.
        </p>
      </div>
    </div>
  )
}
