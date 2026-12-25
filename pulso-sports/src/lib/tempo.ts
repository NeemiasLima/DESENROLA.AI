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

/** Converte "19:30" em minutos desde a meia-noite. */
export function paraMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/** Instante UTC de um dia corrido e horário de Brasília. */
export function instanteDe(dia: number, minutos: number): Date {
  return new Date(dia * DIA + (minutos - DESLOCAMENTO_MIN) * MINUTO);
}

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function rotuloDoDia(dia: number, hoje: number) {
  const data = new Date(dia * DIA);
  const nome =
    dia === hoje ? "Hoje" : dia === hoje + 1 ? "Amanhã" : SEMANA[(dia + 4) % 7];
  return {
    nome,
    numero: String(data.getUTCDate()).padStart(2, "0"),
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

export function diasAte(iso: string, agora: number) {
  const alvo = Date.parse(`${iso}T00:00:00Z`) / DIA;
  return Math.max(0, alvo - emBrasilia(agora).dia);
}
