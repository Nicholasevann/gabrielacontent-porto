// Accept international numbers and Indonesian mobile numbers starting with 08.
export function whatsappDigits(value: string) {
  if (value.length > 40 || !/^\+?[0-9][0-9 ()-]*$/.test(value.trim())) return;
  const digits = value.replace(/\D/g, '').replace(/^08/, '628');
  if (/^[1-9]\d{7,14}$/.test(digits)) return digits;
}
