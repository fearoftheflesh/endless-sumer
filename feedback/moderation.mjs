// Match whole words so names and ordinary words such as “classroom” pass.
const profanity =
  /\b(?:fuck(?:ing|ed|er|ers|s)?|shit(?:ty|ting|s|head)?|bullshit|bitch(?:es|ing)?|assholes?|cunts?|motherfuck(?:er|ers|ing)|dickheads?|faggots?|nigg(?:er|ers|a|as))\b/i;

export const categories = Object.freeze({
  bug: 'Bug report',
  feedback: 'General feedback',
  qc: 'QC volunteer',
});

export function checkReport(category, message) {
  if (
    typeof category !== 'string' ||
    !Object.hasOwn(categories, category) ||
    typeof message !== 'string'
  )
    return 'invalid';
  if (message.trim().length < 10 || message.length > 1500) return 'length';
  const normalized = message
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\p{Cf}/gu, '')
    .replace(
      /[013457@$]/g,
      (char) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' })[char],
    );
  return profanity.test(normalized) ? 'language' : null;
}
