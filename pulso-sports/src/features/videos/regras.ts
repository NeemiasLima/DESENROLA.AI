/** Endereço de incorporação de YouTube e Vimeo; undefined para os demais. */
export function urlDoPlayer(url: string): string | undefined {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return undefined;
  }
  const host = u.hostname.replace(/^www\./, "");
  const youtube = host === "youtu.be" ? u.pathname.slice(1) : host === "youtube.com" ? u.searchParams.get("v") : null;
  if (youtube && /^[\w-]{6,20}$/.test(youtube)) return `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1`;
  const vimeo = host === "vimeo.com" ? u.pathname.slice(1) : null;
  if (vimeo && /^\d+$/.test(vimeo)) return `https://player.vimeo.com/video/${vimeo}?autoplay=1`;
  return undefined;
}

export const origemDoVideo = (url: string) => new URL(url).hostname.replace(/^www\./, "");
