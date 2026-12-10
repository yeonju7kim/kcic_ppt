import { describe, expect, it } from 'vitest';
import { findMissingPhrases, splitByPhrases } from './emphasis.js';

const bolded = (text, value) => splitByPhrases(text, value).filter((run) => run.bold).map((run) => run.text);

describe('splitByPhrases', () => {
  it('splits a verse into plain and bold runs without losing text', () => {
    const text = 'But even if he does not, we want you to know, Your Majesty, that we will not serve your gods';
    const runs = splitByPhrases(text, 'even if he does not / we will not serve your gods');
    expect(runs.map((run) => run.text).join('')).toBe(text);
    expect(runs.filter((run) => run.bold).map((run) => run.text)).toEqual(['even if he does not', 'we will not serve your gods']);
  });

  it('bolds Korean phrases even when a particle follows', () => {
    expect(bolded('그리하면 모든 지각에 뛰어난 하나님의 평강이 지키시리라', '하나님의 평강')).toEqual(['하나님의 평강']);
  });

  it('matches whole English words, ignoring case and quote style', () => {
    expect(bolded('The peace he gave', 'he')).toEqual(['he']);
    expect(bolded('from Your Majesty’s hand', "your majesty's hand")).toEqual(['Your Majesty’s hand']);
  });

  it('leaves the verse as one plain run when nothing is bold', () => {
    expect(splitByPhrases('verse', '')).toEqual([{ text: 'verse', bold: false }]);
  });
});

describe('findMissingPhrases', () => {
  it('reports only phrases that appear in no verse of the block', () => {
    const passage = {
      reference: { boldEn: 'second / missing', boldKo: '둘째' },
      english: [{ text: 'first verse' }, { text: 'second verse' }],
      korean: [{ text: '첫째 절' }, { text: '둘째 절' }],
    };
    expect(findMissingPhrases([passage]).map(({ phrase }) => phrase)).toEqual(['missing']);
  });
});
