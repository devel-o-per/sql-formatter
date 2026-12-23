import { disambiguateTokens } from '../../src/lexer/disambiguateTokens.js';
import { Token, TokenType } from '../../src/lexer/token.js';

describe('disambiguateTokens: funcNameToIdent (src/lexer/disambiguateTokens.ts:26)', () => {
  const tok = (type: TokenType, raw: string, text = raw, start = 0): Token => ({
    type,
    raw,
    text,
    start,
  });

  it('converts a RESERVED_FUNCTION_NAME not followed by "(" to IDENTIFIER, using the raw text', () => {
    const input = [
      tok(TokenType.RESERVED_FUNCTION_NAME, 'sqrt', 'SQRT', 0),
      tok(TokenType.IDENTIFIER, 'x', 'x', 5),
    ];

    expect(disambiguateTokens(input)).toEqual([
      tok(TokenType.IDENTIFIER, 'sqrt', 'sqrt', 0),
      tok(TokenType.IDENTIFIER, 'x', 'x', 5),
    ]);
  });

  it('converts a RESERVED_FUNCTION_NAME at the end of input to IDENTIFIER', () => {
    const input = [tok(TokenType.RESERVED_FUNCTION_NAME, 'CURRENT_TIME', 'CURRENT_TIME', 0)];

    expect(disambiguateTokens(input)).toEqual([
      tok(TokenType.IDENTIFIER, 'CURRENT_TIME', 'CURRENT_TIME', 0),
    ]);
  });

  it('keeps a RESERVED_FUNCTION_NAME that is directly followed by "("', () => {
    const input = [
      tok(TokenType.RESERVED_FUNCTION_NAME, 'SQRT', 'SQRT', 0),
      tok(TokenType.OPEN_PAREN, '(', '(', 4),
      tok(TokenType.IDENTIFIER, 'x', 'x', 5),
    ];

    expect(disambiguateTokens(input)).toEqual(input);
  });

  it('skips comments when looking for the "(" after a RESERVED_FUNCTION_NAME', () => {
    const input = [
      tok(TokenType.RESERVED_FUNCTION_NAME, 'SQRT', 'SQRT', 0),
      tok(TokenType.BLOCK_COMMENT, '/* note */', '/* note */', 4),
      tok(TokenType.OPEN_PAREN, '(', '(', 15),
    ];

    expect(disambiguateTokens(input)).toEqual(input);
  });
});
