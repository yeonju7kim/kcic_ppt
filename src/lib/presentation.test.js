import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { buildPresentation } from './presentation.js';
import { extractReferences } from './references.js';

// 1x1 PNG
const BACKGROUND = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('buildPresentation', () => {
  it('stores the background image once no matter how many slides there are', async () => {
    const [reference] = extractReferences('Ephesians 6:10-13');
    const verses = [10, 11, 12, 13].map((number) => ({ number, text: `verse ${number}` }));
    const presentation = buildPresentation({
      background: BACKGROUND,
      passages: [{ reference, english: verses, korean: verses }],
      titleEn: 'Ordinary Faithfulness',
      titleKo: '일상의 신실함',
      mainReference: reference,
    });

    const zip = await JSZip.loadAsync(await presentation.write({ outputType: 'nodebuffer' }));
    const files = Object.keys(zip.files).filter((name) => !zip.files[name].dir);
    expect(files.filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))).toHaveLength(5);
    expect(files.filter((name) => name.startsWith('ppt/media/'))).toHaveLength(1);
  });

  it('bolds only the chosen phrase of a verse', async () => {
    const [reference] = extractReferences('Daniel 3:18', { boldEn: 'even if he does not' });
    const presentation = buildPresentation({
      background: BACKGROUND,
      passages: [{
        reference,
        english: [{ number: 18, text: 'But even if he does not, we want you to know' }],
        korean: [{ number: 18, text: '그렇게 하지 아니하실지라도' }],
      }],
    });

    const zip = await JSZip.loadAsync(await presentation.write({ outputType: 'nodebuffer' }));
    const xml = await zip.file('ppt/slides/slide1.xml').async('string');
    const bold = [...xml.matchAll(/<a:r>(.*?)<\/a:r>/gs)]
      .filter(([, run]) => / b="1"/.test(run))
      .map(([, run]) => run.match(/<a:t>(.*?)<\/a:t>/s)[1]);
    expect(bold).toEqual(['Daniel 3:18', 'even if he does not', '다니엘 3:18']);
  });
});
