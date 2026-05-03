import { useTranslation } from '@/hooks/useTranslation'
import VoiceAgentWidget from '@/components/voice/VoiceAgentWidget'

export default function Voice() {
  const { t } = useTranslation()
  return (
    <div className="p-6">
      <div className="mb-5">
        <p className="text-lg font-bold text-slate-800">{t('voice.title')}</p>
        <p className="text-sm text-slate-500 mt-0.5">{t('voice.subtitle')}</p>
      </div>
      <VoiceAgentWidget />
    </div>
  )
}
