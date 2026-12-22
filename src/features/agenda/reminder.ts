import { type Booking, timeIn, whatsappOfCustomer } from "./types";

/** Abre o WhatsApp do cliente com o lembrete escrito: é o dono que envia, sem API e sem custo. */
export function reminderLink(booking: Booking, timeZone: string) {
  const day = new Date(booking.startsAt).toLocaleDateString("pt-BR", { timeZone, weekday: "long", day: "2-digit", month: "2-digit" });
  const text = `Oi, ${booking.customerName}! Passando para lembrar do seu horário de ${booking.serviceName}: ${day}, às ${timeIn(booking.startsAt, timeZone)}. Até lá!`;
  return `${whatsappOfCustomer(booking.customerPhone)}?text=${encodeURIComponent(text)}`;
}

/** Quem dá para lembrar: horário que ainda não passou, não cancelado e com telefone. */
export const canRemind = (b: Booking) => b.status !== "CANCELLED" && Boolean(b.customerPhone) && Date.parse(b.startsAt) > Date.now();
