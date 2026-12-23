import { clickhouse } from '../../src/languages/clickhouse/clickhouse.formatter.js';
import { format as sqlFormat } from '../../src/sqlFormatter.js';

describe('clickhouse param key (clickhouse.formatter.ts:268)', () => {
  const custom = clickhouse.tokenizerOptions.paramTypes?.custom;
  const paramType = custom?.[0];
  const key = (v: string): string => {
    if (!paramType || !paramType.key) {
      throw new Error('missing custom param key function');
    }
    return paramType.key(v);
  };

  const fmt = (query: string, params: Record<string, string> = {}) =>
    sqlFormat(query, { language: 'clickhouse', params });

  it('has a single custom param type', () => {
    expect(custom).toHaveLength(1);
  });

  it('returns the name before the first colon', () => {
    expect(key('{foo:Uint64}')).toBe('foo');
  });

  it('trims whitespace around the name', () => {
    expect(key('{  foo  :Uint64}')).toBe('foo');
  });

  it('keeps inner whitespace in the name', () => {
    expect(key('{a b:Uint64}')).toBe('a b');
  });

  it('uses only text before the first colon when colons occur in the middle', () => {
    expect(key('{fo:o:Uint64}')).toBe('fo');
  });

  it('uses text before the first colon when two colons occur in a row', () => {
    expect(key('{a::Uint64}')).toBe('a');
  });

  it('returns the whole input when the name is empty (colon first)', () => {
    expect(key('{:Uint64}')).toBe('{:Uint64}');
  });

  it('returns the whole input when there is no colon', () => {
    expect(key('{foo}')).toBe('{foo}');
  });

  it('returns the whole input when there is no opening brace', () => {
    expect(key('foo:Uint64}')).toBe('foo:Uint64}');
  });

  it('still returns the name when the closing brace is missing', () => {
    expect(key('{foo:Uint64')).toBe('foo');
  });

  it('returns an empty string for a whitespace-only name', () => {
    expect(key('{ :Uint64}')).toBe('');
  });

  it('only looks at the first brace group when the type contains braces', () => {
    expect(key('{foo:Map(String, {x})}')).toBe('foo');
  });

  it('substitutes a normal parameter when formatting', () => {
    expect(fmt('SELECT {foo:Uint64};', { foo: "'123'" })).toBe("SELECT\n  '123';");
  });

  it('substitutes using the text before the first colon when formatting', () => {
    expect(fmt('SELECT {fo:o:Uint64};', { fo: "'1'" })).toBe("SELECT\n  '1';");
  });

  it('substitutes using the first name when two colons occur in a row', () => {
    expect(fmt('SELECT {a::Uint64};', { a: "'1'" })).toBe("SELECT\n  '1';");
  });
});
