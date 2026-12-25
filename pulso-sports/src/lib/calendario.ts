import { normalizar } from "./texto";

type Evento = { titulo: string; descricao: string; inicio: Date; fim: Date };

const carimbo = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escapar = (t: string) => t.replace(/([\\,;])/g, "\\$1").replace(/\n/g, "\\n");

/** Baixa um arquivo .ics, aceito por Google Agenda, Apple e Outlook. */
export function baixarLembrete({ titulo, descricao, inicio, fim }: Evento) {
  const slug = normalizar(titulo).replace(/[^a-z0-9]+/g, "-");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pulso Sports//Programacao//PT-BR",
    "BEGIN:VEVENT",
    `UID:${carimbo(inicio)}-${slug}@pulsosports`,
    `DTSTAMP:${carimbo(new Date())}`,
    `DTSTART:${carimbo(inicio)}`,
    `DTEND:${carimbo(fim)}`,
    `SUMMARY:${escapar(titulo)}`,
    `DESCRIPTION:${escapar(descricao)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT10M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapar(titulo)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
