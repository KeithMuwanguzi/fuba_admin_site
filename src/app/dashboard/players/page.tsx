import { PageWrapper } from '@/components/ui/page-wrapper'

const PlayersPage = () => {
  return (
    <PageWrapper>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Players</h1>
          <p className="text-slate-600 mt-2">Manage player information and statistics</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-700">Players content will be displayed here with smooth transitions.</p>
        </div>
      </div>
    </PageWrapper>
  )
}

export default PlayersPage;