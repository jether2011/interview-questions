window.mountExcalidraw = async function mountExcalidraw(host, storageKey) {
  try {
    const [React, ReactDOMClient, ExcalidrawModule] = await Promise.all([
      import('react'),
      import('react-dom/client'),
      import('https://esm.sh/@excalidraw/excalidraw@0.18.0/dist/dev/index.js?external=react,react-dom')
    ]);
    const Excalidraw = ExcalidrawModule.Excalidraw;
    if (!Excalidraw) throw new Error('Excalidraw export not found');
    host.innerHTML = '';
    const root = ReactDOMClient.createRoot(host);
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch (_) {}
    let timer = null;
    const save = (elements, appState, files) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(storageKey, JSON.stringify({ elements, appState: { viewBackgroundColor: appState?.viewBackgroundColor }, files }));
        } catch (_) {}
      }, 500);
    };
    const initialData = saved && Array.isArray(saved.elements) ? saved : undefined;
    root.render(React.createElement(Excalidraw, { initialData, onChange: save, theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark' }));
    host.dataset.ready = 'true';
    window.__excalidrawRoot = root;
    return true;
  } catch (error) {
    console.error('Excalidraw failed to load', error);
    host.innerHTML = '<div class="lx-loading">Excalidraw could not be loaded. Check your network connection or open Excalidraw in a new tab.</div>';
    return false;
  }
};
