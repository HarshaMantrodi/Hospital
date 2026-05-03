import { useApp } from '@/context/AppContext'
import Landing from '@/pages/Landing'
import Dashboard from '@/pages/Dashboard'
import Patients from '@/pages/Patients'
import Analytics from '@/pages/Analytics'
import Calendar from '@/pages/Calendar'
import Calls from '@/pages/Calls'
import AISummary from '@/pages/AISummary'
import Voice from '@/pages/Voice'
import Appointments from '@/pages/Appointments'
import Settings from '@/pages/Settings'
import MainLayout from '@/layouts/MainLayout'
import ToastContainer from '@/components/ui/ToastContainer'

const PAGE_MAP = {
  dashboard: Dashboard,
  appointments: Appointments,
  patients: Patients,
  calls: Calls,
  analytics: Analytics,
  ai: AISummary,
  voice: Voice,
  calendar: Calendar,
  settings: Settings,
}

export default function App() {
  const { view, activePage, setActivePage, enterApp } = useApp()

  return (
    <>
      {view === 'landing' ? (
        <Landing onEnter={enterApp} />
      ) : (
        <MainLayout active={activePage} setActive={setActivePage}>
          {(() => {
            const PageComponent = PAGE_MAP[activePage] || Dashboard
            return <PageComponent />
          })()}
        </MainLayout>
      )}
      {/* Toast notifications — always rendered regardless of view */}
      <ToastContainer />
    </>
  )
}
