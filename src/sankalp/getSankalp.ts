export function getSankalp(
  maas: string,
  paksha: string,
  tithi: string,
  weekday: string
) {
  return `
अद्य ${maas} मासस्य
${paksha} पक्षस्य
${tithi} तिथौ
${weekday} वासरे
अहं पितृ तर्पण करिष्ये।
`;
}