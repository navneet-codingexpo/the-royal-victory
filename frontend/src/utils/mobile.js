export const TEN_DIGIT_MOBILE = /^\d{10}$/;

export function tenDigitMobile(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(2, 12);
  return digits.slice(0, 10);
}
