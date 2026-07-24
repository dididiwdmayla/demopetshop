// Aumigo & Cia — dados mockados do agendamento.
// Troque estas funções por chamadas de API mantendo as mesmas assinaturas.
export const SERVICES = [
  { id: 'banho', name: 'Banho', desc: 'Banho morno, secagem sem gaiola e perfume.', duration: '1h – 1h30', prices: { P: 60, M: 80, G: 105 } },
  { id: 'banho-tosa', name: 'Banho & Tosa', desc: 'O combo clássico, com tosa no estilo dele.', duration: '1h30 – 2h30', prices: { P: 95, M: 115, G: 140 } },
  { id: 'tosa-higienica', name: 'Tosa Higiênica', desc: 'Manutenção rápida: íntimas, patas e face.', duration: '30 – 45 min', prices: { P: 40, M: 55, G: 70 } },
  { id: 'spa', name: 'Hidratação & Spa', desc: 'Máscara, massagem e brilho de comercial.', duration: '2h – 3h', prices: { P: 90, M: 130, G: 180 } },
  { id: 'daycare', name: 'Day Care', desc: 'Dia inteiro de recreação supervisionada.', duration: 'integral', prices: { P: 95, M: 105, G: 120 } },
  { id: 'taxi', name: 'Táxi Pet', desc: 'Adicione busca e entrega em casa.', duration: 'conforme região', prices: { P: 25, M: 25, G: 35 } },
];
export const SIZES = [
  { id: 'P', label: 'Pequeno', hint: 'até 10kg', emoji: '🐕' },
  { id: 'M', label: 'Médio', hint: '10 a 25kg', emoji: '🐕‍🦺' },
  { id: 'G', label: 'Grande', hint: 'mais de 25kg', emoji: '🦮' },
];
const ALL_SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
// Mock determinístico: alguns horários "ocupados" variam por data.
export function getAvailableSlots(dateISO) {
  let h = 0;
  for (const c of dateISO) h = (h * 31 + c.charCodeAt(0)) % 997;
  return ALL_SLOTS.map((time, i) => ({ time, taken: (h + i * 7) % 10 < 3 }));
}
export function isDateOpen(date) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return date >= today && date.getDay() !== 0; // fechado aos domingos
}
export async function submitBooking(booking) {
  // Substituir por POST /api/bookings
  await new Promise((r) => setTimeout(r, 700));
  return { ok: true, protocol: 'AC-' + Math.floor(1000 + Math.random() * 9000) };
}
