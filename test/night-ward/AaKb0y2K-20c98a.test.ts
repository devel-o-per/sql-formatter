import { bigquery } from '../../src/languages/bigquery/bigquery.formatter.js';
import { formatDialect } from '../../src/sqlFormatter.js';

// Pins the current behaviour of src/languages/bigquery/bigquery.formatter.ts:235
// (the `i = endIndex;` skip-ahead inside combineParameterizedTypes).
const bq = (query: string) => formatDialect(query, { dialect: bigquery });

describe('bigquery parameterized type combining (current behaviour)', () => {
  test('first: ARRAY<...> at the start of the input is combined into one type token', () => {
    expect(bq('ARRAY<INT64>')).toBe('ARRAY<INT64>');
  });

  test('last: STRUCT<...> at the end of the input is combined and the loop ends there', () => {
    expect(bq('SELECT x FROM t WHERE y IN UNNEST(STRUCT<a INT64>)')).toBe(
      'SELECT\n  x\nFROM\n  t\nWHERE\n  y IN UNNEST (STRUCT<a INT64>)'
    );
  });

  test('separator in the middle: a comma inside STRUCT<a INT64, b STRING> is kept inside the combined token', () => {
    expect(bq('SELECT CAST(x AS STRUCT<a INT64, b STRING>)')).toBe(
      'SELECT\n  CAST(x AS STRUCT<a INT64, b STRING>)'
    );
  });

  test('twice in a row: nested ARRAY<STRUCT<...>> closes both levels and is one token', () => {
    expect(bq('SELECT CAST(x AS ARRAY<STRUCT<a INT64>>)')).toBe(
      'SELECT\n  CAST(x AS ARRAY<STRUCT<a INT64>>)'
    );
  });

  test('missing: ARRAY without a following "<" is not combined', () => {
    expect(bq('SELECT ARRAY FROM t')).toBe('SELECT\n  ARRAY\nFROM\n  t');
  });

  test('unclosed: ARRAY<INT64 with no ">" consumes the rest of the input and the parser then fails at EOF', () => {
    expect(() => bq('SELECT CAST(x AS ARRAY<INT64')).toThrow('Parse error at token: «EOF»');
  });
});
