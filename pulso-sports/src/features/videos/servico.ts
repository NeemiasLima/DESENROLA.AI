import { videos } from "./dados";
import type { Video } from "./tipos";

export async function listarVideos(): Promise<Video[]> {
  return videos;
}

export const urlDoPlayer = ({ provedor, id }: NonNullable<Video["fonte"]>) =>
  provedor === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`
    : `https://player.vimeo.com/video/${id}?autoplay=1`;
