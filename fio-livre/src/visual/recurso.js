/** Arquivos que o WebGL precisa ler. Aberto direto do disco (file://) o navegador bloqueia, então vêm do pacote embutido. */
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
export async function embutido(caminho) {
  if (location.protocol !== 'file:') return null;
  await (window.__pacoteOffline ??= script('assets/js/modelos-offline.js'));
  const b = window.MODELOS_OFFLINE?.[caminho]; return b ? Uint8Array.from(atob(b), c => c.charCodeAt(0)) : null;
}
export async function imagem(caminho) {
  const bytes = await embutido(caminho), blob = bytes ? new Blob([bytes], { type: 'image/webp' }) : await (await fetch(caminho)).blob();
  const i = new Image(); i.src = URL.createObjectURL(blob); await i.decode(); URL.revokeObjectURL(i.src); return i;
}
