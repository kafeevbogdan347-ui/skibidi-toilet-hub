import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root');

if (!container) {
  // Лучше понятное сообщение, чем немой белый экран.
  document.body.innerHTML =
    '<div style="padding:2rem;font-family:system-ui;color:#fff;background:#09090b">Не найден корневой элемент #root.</div>';
} else {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  // Убираем стартовую заставку из index.html после первой отрисовки React.
  requestAnimationFrame(() => {
    const splash = document.getElementById('boot-splash');
    if (splash) {
      splash.style.opacity = '0';
      setTimeout(() => splash.remove(), 320);
    }
    document.documentElement.classList.add('app-ready');
  });
}

/* Service worker: офлайн-оболочка и мгновенный повторный запуск.
   Регистрируем только в продакшене — в dev он мешал бы HMR. */
if ('serviceWorker' in navigator && (import.meta as any).env?.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${(import.meta as any).env.BASE_URL}sw.js`).catch((err) => {
      console.warn('[sw] Регистрация не удалась:', err);
    });
  });
} else if ('serviceWorker' in navigator) {
  // В режиме разработки снимаем ранее установленный SW, чтобы не отдавал старый кэш.
  navigator.serviceWorker.getRegistrations?.().then((regs) => regs.forEach((r) => r.unregister()));
}
