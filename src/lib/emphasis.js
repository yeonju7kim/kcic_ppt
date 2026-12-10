const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "stand your ground / to stand" -> ["stand your ground", "to stand"]
export function parsePhrases(value) {
  return String(value || '').split('/').map((phrase) => phrase.trim()).filter(Boolean);
}

function phrasePattern(phrase) {
  const source = escapeRegExp(phrase)
    .replace(/\s+/g, '\\s+')
    .replace(/['‘’]/g, "['‘’]")
    .replace(/["“”]/g, '["“”]');
  // English phrases match whole words only, so "he" does not bold part of "the".
  const before = /^[A-Za-z]/.test(phrase) ? '(?<![A-Za-z])' : '';
  const after = /[A-Za-z]$/.test(phrase) ? '(?![A-Za-z])' : '';
  return `${before}${source}${after}`;
}

function phrasesRegExp(phrases) {
  const alternatives = [...phrases].sort((a, b) => b.length - a.length).map(phrasePattern);
  return new RegExp(alternatives.join('|'), 'giu');
}

export function splitByPhrases(text, value) {
  const phrases = parsePhrases(value);
  if (!phrases.length) return [{ text, bold: false }];

  const runs = [];
  let cursor = 0;
  for (const match of text.matchAll(phrasesRegExp(phrases))) {
    if (match.index > cursor) runs.push({ text: text.slice(cursor, match.index), bold: false });
    runs.push({ text: match[0], bold: true });
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) runs.push({ text: text.slice(cursor), bold: false });
  return runs;
}

// A phrase that is not in the Scripture text would silently stay plain, so report it instead.
export function findMissingPhrases(passages) {
  return passages.flatMap(({ reference, english, korean }) => [
    ...parsePhrases(reference.boldEn).map((phrase) => ({ phrase, verses: english })),
    ...parsePhrases(reference.boldKo).map((phrase) => ({ phrase, verses: korean })),
  ].filter(({ phrase, verses }) => !verses.some((verse) => phrasesRegExp([phrase]).test(verse.text)))
    .map(({ phrase }) => ({ reference, phrase })));
}
