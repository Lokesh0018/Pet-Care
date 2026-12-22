import { MessageCircle } from 'lucide-react';
import { whatsappLink } from '@/config/site';

/** Rendered only when a valid WhatsApp number is configured in src/config/site.ts */
export function WhatsAppButton() {
  const link = whatsappLink();
  if (!link) return null;
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-[60] grid h-14 w-14 place-items-center rounded-full bg-[#1f8f4e] text-white shadow-[var(--shadow-lift)] transition-transform duration-300 hover:-translate-y-1 hover:scale-105"
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
    </a>
  );
}
