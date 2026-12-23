import { disambiguateTokens } from '../../src/lexer/disambiguateTokens.js';
import { Token, TokenType } from '../../src/lexer/token.js';

const tok = (type: TokenType, raw: string, text: string = raw): Token => ({
  type,
  raw,
  text,
  start: 0,
});

describe('disambiguateTokens: keywordAliasAfterAs (src/lexer/disambiguateTokens.ts:25)', () => {
  it('turns a clause word directly after AS into an IDENTIFIER with the raw text', () => {
    // SELECT id AS set FROM tbl
    const tokens = [
      tok(TokenType.RESERVED_CLAUSE, 'SELECT'),
      tok(TokenType.IDENTIFIER, 'id'),
      tok(TokenType.RESERVED_KEYWORD, 'AS'),
      tok(TokenType.RESERVED_CLAUSE, 'set', 'SET'),
      tok(TokenType.RESERVED_CLAUSE, 'FROM'),
      tok(TokenType.IDENTIFIER, 'tbl'),
    ];

    const result = disambiguateTokens(tokens);

    expect(result[3].type).toBe(TokenType.IDENTIFIER);
    expect(result[3].text).toBe('set');
    expect(result[4].type).toBe(TokenType.RESERVED_CLAUSE);
  });

  it('converts a LIMIT token after AS to an IDENTIFIER', () => {
    const tokens = [tok(TokenType.RESERVED_KEYWORD, 'AS'), tok(TokenType.LIMIT, 'limit', 'LIMIT')];

    const result = disambiguateTokens(tokens);

    expect(result[1].type).toBe(TokenType.IDENTIFIER);
    expect(result[1].text).toBe('limit');
  });

  it('leaves a SELECT clause after AS as a keyword (CREATE TABLE t AS SELECT)', () => {
    const tokens = [
      tok(TokenType.RESERVED_CLAUSE, 'CREATE'),
      tok(TokenType.RESERVED_KEYWORD, 'TABLE'),
      tok(TokenType.IDENTIFIER, 't'),
      tok(TokenType.RESERVED_KEYWORD, 'AS'),
      tok(TokenType.RESERVED_CLAUSE, 'SELECT'),
      tok(TokenType.IDENTIFIER, 'id'),
    ];

    const result = disambiguateTokens(tokens);

    expect(result[4].type).toBe(TokenType.RESERVED_CLAUSE);
    expect(result[4].text).toBe('SELECT');
  });

  it('skips comments between AS and the word when looking for the AS keyword', () => {
    const tokens = [
      tok(TokenType.RESERVED_KEYWORD, 'AS'),
      tok(TokenType.BLOCK_COMMENT, '/* alias */'),
      tok(TokenType.LIMIT, 'limit', 'LIMIT'),
    ];

    const result = disambiguateTokens(tokens);

    expect(result[2].type).toBe(TokenType.IDENTIFIER);
    expect(result[2].text).toBe('limit');
  });

  it('does not convert a clause word that is not preceded by AS', () => {
    const tokens = [
      tok(TokenType.RESERVED_CLAUSE, 'SELECT'),
      tok(TokenType.LIMIT, 'limit', 'LIMIT'),
      tok(TokenType.IDENTIFIER, 'x'),
    ];

    const result = disambiguateTokens(tokens);

    expect(result[1].type).toBe(TokenType.LIMIT);
    expect(result[1].text).toBe('LIMIT');
  });
});
