/** Is this "picture" really text? Latin letters, digits, ¥, or Japanese (kana, kanji, full-width forms).
 *  Dec 14 2026: answer buttons only tested for Latin text, so a Japanese stand-in like 「もう、すでに」 (Grade 8–9
 *  words with no picture) got the emoji style: one huge unbreakable line that spilled out of its box. Text gets the
 *  .u-txt style, which wraps and shrinks to fit. */
export const TEXT_PIC_RE = /^[A-Za-z0-9¥]|[　-ヿ㐀-鿿豈-﫿＀-￯]/;
export const isTextPic = (p: string | undefined | null): boolean => !!p && p[0] !== '#' && TEXT_PIC_RE.test(p);
/** Japanese text: gets the extra .u-ja class (breaks after 、 or between words, a little smaller in answer boxes) */
export const isJaPic = (p: string | undefined | null): boolean => !!p && /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(p);
