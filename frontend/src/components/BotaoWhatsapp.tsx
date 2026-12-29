import { useLocation } from 'react-router-dom'
import { useSite } from '../services/api'

export default function BotaoWhatsapp() {
  const { pathname } = useLocation()
  const site = useSite()
  if (!site) return null
  const link = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Olá! Gostaria de saber mais sobre as cavalgadas.')}`

  // Na página do evento, no celular, a barra de compra ocupa o rodapé da tela.
  const classe = pathname.startsWith('/agenda/') ? 'whatsapp-flutuante esconder-no-celular' : 'whatsapp-flutuante'

  return (
    <a href={link} className={classe} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z" />
      </svg>
    </a>
  )
}
