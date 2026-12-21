// Meta Pixel (Facebook/Instagram Ads).
// Só carrega se a variável VITE_META_PIXEL_ID estiver cadastrada na Vercel.
// Eventos: PageView ao abrir o site e Contact a cada clique em link do WhatsApp.

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const PIXEL_ID = env?.VITE_META_PIXEL_ID?.trim();

export const iniciarMetaPixel = () => {
  if (!PIXEL_ID || typeof window === 'undefined' || window.fbq) return;

  const fbq: any = function (...args: unknown[]) {
    fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');

  document.addEventListener('click', (evento) => {
    const link = (evento.target as HTMLElement | null)?.closest?.('a');
    if (link && /wa\.me|whatsapp\.com/.test(link.href)) {
      window.fbq?.('track', 'Contact');
    }
  });
};
