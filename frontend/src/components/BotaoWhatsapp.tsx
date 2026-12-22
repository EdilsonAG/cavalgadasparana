import { WHATSAPP_NUMERO } from '../config'

export default function BotaoWhatsapp() {
  const link = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent('Olá! Gostaria de saber mais sobre as cavalgadas.')}`
  return (
    <a href={link} className="whatsapp-flutuante" target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp">
      💬
    </a>
  )
}
