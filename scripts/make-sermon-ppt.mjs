// Builds a sermon deck from a JSON file with the same code the web page uses.
// Usage: npm run sermon -- sermons/261211.json
import fs from 'node:fs/promises';
import path from 'node:path';
import { fetchPassages } from '../src/lib/bible.js';
import { findMissingPhrases } from '../src/lib/emphasis.js';
import { buildPresentation } from '../src/lib/presentation.js';
import { extractReferences, formatReference } from '../src/lib/references.js';

const root = path.resolve(import.meta.dirname, '..');

function parseReference(text, extra) {
  const references = extractReferences(text, extra);
  if (references.length !== 1) throw new Error(`"${text}" 에서 구절 하나를 읽지 못했습니다.`);
  return references[0];
}

const configPath = process.argv[2];
if (!configPath) throw new Error('사용법: npm run sermon -- sermons/YYMMDD.json');
const config = JSON.parse(await fs.readFile(configPath, 'utf8'));

const references = config.blocks.map((block) => parseReference(block.ref, {
  englishTranslation: block.english || config.english,
  koreanTranslation: block.korean || config.korean,
  boldEn: block.boldEn,
  boldKo: block.boldKo,
}));
const mainReference = config.mainPassage ? parseReference(config.mainPassage) : references[0];

const passages = await fetchPassages(references, undefined, 'ko');
const missing = findMissingPhrases(passages);
if (missing.length) {
  throw new Error(`본문에 없는 볼드 문구: ${missing.map(({ reference, phrase }) => `${formatReference(reference)} "${phrase}"`).join(', ')}`);
}

const image = await fs.readFile(path.join(root, 'public/assets/sermon-background.png'));
const presentation = buildPresentation({
  background: `data:image/png;base64,${image.toString('base64')}`,
  passages,
  titleEn: config.titleEn,
  titleKo: config.titleKo,
  mainReference,
  language: 'ko',
});

const output = path.join(root, `${config.fileName.replace(/[<>:"/\\|?*]/g, '_')}.pptx`);
await fs.writeFile(output, await presentation.write({ outputType: 'nodebuffer' }));

let slide = 1;
if (config.titleEn || config.titleKo) {
  console.log(`${slide}. 제목: ${config.titleEn} / ${config.titleKo}`);
  slide += 1;
}
passages.forEach(({ reference, english }, index) => {
  const bold = [reference.boldEn, reference.boldKo].filter(Boolean).join(' | ');
  const last = slide + english.length - 1;
  const number = last > slide ? `${slide}-${last}` : slide;
  console.log(`${number}. ${formatReference(reference)}${bold ? ` [볼드: ${bold}]` : ''}${config.blocks[index].cue ? ` ← ${config.blocks[index].cue}` : ''}`);
  slide = last + 1;
});
console.log(output);
