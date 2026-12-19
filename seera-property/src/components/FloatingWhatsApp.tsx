import { waLink, GENERIC_MESSAGE } from '@/lib/whatsapp'
import { Icon } from './Icon'

export function FloatingWhatsApp({ whatsapp }: { whatsapp: string }) {
  return (
    <a className="float-wa" href={waLink(whatsapp, GENERIC_MESSAGE)} target="_blank" rel="noopener" aria-label="Chat WhatsApp">
      <Icon name="wa" />
    </a>
  )
}
