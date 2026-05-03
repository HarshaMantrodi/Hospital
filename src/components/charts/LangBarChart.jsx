import SectionHeader from '@/components/ui/SectionHeader'
import { langData } from '@/data/mockData'

export default function LangBarChart() {
  const max = Math.max(...langData.map((l) => l.sessions))

  return (
    <div className="card p-5">
      <SectionHeader title="Language Analytics" subtitle="Session distribution" />
      <div className="flex flex-col gap-4 mt-1">
        {langData.map((l) => (
          <div key={l.name}>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-sm font-medium text-slate-700">{l.name}</span>
              <span className="text-sm font-bold" style={{ color: l.fill }}>
                {l.sessions}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(l.sessions / max) * 100}%`,
                  background: l.fill,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
