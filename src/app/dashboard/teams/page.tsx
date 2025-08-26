import { PageWrapper } from '@/components/ui/page-wrapper'

const TeamsPage = () => {
  return (
    <PageWrapper>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Teams</h1>
          <p className="text-slate-600 mt-2">Manage team information and rosters</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-700">Teams content will be displayed here with smooth transitions.</p>
        </div>
      </div>
    </PageWrapper>
  )
}

export default TeamsPage;