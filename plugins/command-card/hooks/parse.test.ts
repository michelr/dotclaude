import { expect, test } from 'claude-code/testing'
import { parse, tokenize } from './parse'

test('pulls a backticked command out of the question', () => {
  const ask = parse('PR merged. Run this from master: `uv run dbt run --target prod_bq`? It creates X and nothing else.')
  expect(ask?.command).toBe('uv run dbt run --target prod_bq')
  expect(ask?.question).toBe('PR merged. Run this from master.\n\nIt creates X and nothing else.\n\nRun the command above?')
})

test('pulls an indented command line', () => {
  expect(parse('Context.\n\n    npm run deploy\n\nRun it?')?.command).toBe('npm run deploy')
})

test('leaves plain questions alone', () => {
  expect(parse('Which library should we use?')).toBeNull()
})

test('colours program, flags, their values and operators', () => {
  const kinds = tokenize('uv run --select fct --x=1 && ls')
    .filter(t => t.kind !== 'space')
    .map(t => `${t.kind}:${t.text}`)
  expect(kinds).toEqual(['program:uv', 'word:run', 'flag:--select', 'value:fct', 'flag:--x=1', 'operator:&&', 'program:ls'])
})
