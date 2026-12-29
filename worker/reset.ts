/**
 * Nödutgång när appen inte startar, t.ex. för att en service worker har hängt sig.
 * Ligger under /api/ eftersom service workern aldrig svarar på de adresserna (se vite.config.ts).
 * Tar bara bort service workern och dess cache. Recepten ligger i IndexedDB och rörs inte.
 */
const PAGE = `<!doctype html>
<html lang="sv">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Återställ Min Kokbok</title>
    <style>
      body { max-width: 32rem; margin: 3rem auto; padding: 0 1.25rem; font: 1.125rem/1.5 system-ui, sans-serif; color: #22311f; background: #fbf7ee; }
      button, a { display: inline-block; padding: 0.75rem 1.25rem; border: 0; border-radius: 0.5rem; font: inherit; color: white; background: #4f6b4a; text-decoration: none; }
      [hidden] { display: none; }
    </style>
  </head>
  <body>
    <h1>Återställ appen</h1>
    <p>Rensar appens sparade filer så att den senaste versionen hämtas. Dina recept på enheten påverkas inte.</p>
    <button id="reset">Återställ</button>
    <p id="status" role="status"></p>
    <a id="open" href="/" hidden>Öppna Min Kokbok</a>
    <script>
      const button = document.getElementById('reset');
      const status = document.getElementById('status');
      button.addEventListener('click', async () => {
        button.disabled = true;
        status.textContent = 'Återställer …';
        try {
          const registrations = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistrations() : [];
          for (const registration of registrations) await registration.unregister();
          const names = 'caches' in window ? await caches.keys() : [];
          for (const name of names) await caches.delete(name);
          status.textContent = 'Klart.';
          button.hidden = true;
          document.getElementById('open').hidden = false;
        } catch (error) {
          status.textContent = 'Det gick inte: ' + error;
          button.disabled = false;
        }
      });
    </script>
  </body>
</html>
`;

export function resetPage(): Response {
  return new Response(PAGE, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
