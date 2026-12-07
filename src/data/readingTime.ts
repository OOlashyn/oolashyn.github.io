// Reading speed for a post's reading time (getReadingTime() in utils.ts) and the time left in the
// post rail (PostTools.astro), so the two agree. Prose is read at a words-per-minute rate. Code is
// read line by line, not word by word: each non-empty line costs a few seconds, and a long block
// stops counting after its first lines, because readers skim the rest.
export const wordsPerMinute = 230;
export const secondsPerCodeLine = 3;
export const maxCodeLinesPerBlock = 40;

/**
 * Reading cost of one code block, in prose words (so it adds to a word count): its non-empty
 * lines, capped at maxCodeLinesPerBlock, at secondsPerCodeLine each.
 */
export function codeBlockWords(code: string): number {
  const lines = code.split('\n').filter((line) => line.trim()).length;
  return (Math.min(lines, maxCodeLinesPerBlock) * secondsPerCodeLine * wordsPerMinute) / 60;
}
