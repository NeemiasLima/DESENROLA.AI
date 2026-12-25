/** Todo horário do site é o de Brasília (UTC-3, sem horário de verão). */
const DESLOCAMENTO_MIN = -180;
const MINUTO = 60_000;
const DIA = 86_400_000;

export type Brasilia = {
  /** Número do dia corrido, para somar e comparar datas. */
  dia: number;
  minutos: number;
  diaDaSemana: number;
};

export function emBrasilia(instante: number): Brasilia {
  const local = instante + DESLOCAMENTO_MIN * MINUTO;
  const dia = Math.floor(local / DIA);
  return {
    dia,
    minutos: Math.floor((local - dia * DIA) / MINUTO),
    diaDaSemana: (dia + 4) % 7, // 1/1/1970 foi quinta-feira
  };
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** Horário de Brasília com dois-pontos, como "09:30". */
export function relogioEmBrasilia(instante: number): string {
  const { minutos } = emBrasilia(instante);
  return `${doisDigitos(Math.floor(minutos / 60))}:${doisDigitos(minutos % 60)}`;
}

/** Horário de Brasília de um instante, como "9h30" ou "17h". */
export function horaEmBrasilia(instante: number): string {
  const { minutos } = emBrasilia(instante);
  const m = minutos % 60;
  return `${Math.floor(minutos / 60)}h${m ? doisDigitos(m) : ""}`;
}

/** Converte "19:30" em minutos desde a meia-noite. */
export function paraMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function rotuloDoDia(dia: number, hoje: number) {
  const data = new Date(dia * DIA);
  const nome =
    dia === hoje ? "Hoje" : dia === hoje + 1 ? "Amanhã" : SEMANA[(dia + 4) % 7];
  return {
    nome,
    numero: doisDigitos(data.getUTCDate()),
    completo: data.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }),
  };
}

export function dataPorExtenso(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function dataCurta(iso: string) {
  return new Date(`${iso}T12:00:00Z`)
    .toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" })
    .replace(" de ", " ")
    .replace(".", "");
}

export function diasAte(iso: string, agora: number) {
  const alvo = Date.parse(`${iso}T00:00:00Z`) / DIA;
  return Math.max(0, alvo - emBrasilia(agora).dia);
}

/** Data de hoje em Brasília, como "2026-12-25". */
export const hojeEmBrasilia = () => new Date(Date.now() + DESLOCAMENTO_MIN * MINUTO).toISOString().slice(0, 10);
