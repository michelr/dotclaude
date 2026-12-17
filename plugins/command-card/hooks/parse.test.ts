import { expect, test } from 'claude-code/testing'
import { isDraft, parse, shortenLinks, splitCaveat, splitQuestion, tokenize } from './parse'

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

test('splits off a closing question', () => {
  expect(splitQuestion('Plan.\n\nShould I open the PR?')).toEqual({ body: 'Plan.', question: 'Should I open the PR?' })
  expect(splitQuestion('Done. Nothing to ask.')).toBeNull()
  expect(splitQuestion('- is it a list?')).toBeNull()
})

test('markdown fences and bare fences with headings are drafts', () => {
  expect(isDraft('md', 'x')).toBe(true)
  expect(isDraft('', '## Summary\n- a')).toBe(true)
  expect(isDraft('', 'ls -la')).toBe(false)
  expect(isDraft('python', '# comment')).toBe(false)
})

test('shortens PR, commit, Linear and Slack links', () => {
  expect(shortenLinks('See https://github.com/o/r/pull/787.')).toBe('See [PR #787](https://github.com/o/r/pull/787).')
  expect(shortenLinks('https://github.com/o/r/pull/2149#discussion_r1')).toBe('[PR #2149](https://github.com/o/r/pull/2149#discussion_r1)')
  expect(shortenLinks('https://github.com/o/r/commit/4e946b4abc')).toBe('[4e946b4](https://github.com/o/r/commit/4e946b4abc)')
  expect(shortenLinks('https://linear.app/x/issue/DATA-4619/add-dim')).toBe('[DATA-4619](https://linear.app/x/issue/DATA-4619/add-dim)')
  expect(shortenLinks('https://x.slack.com/archives/C0/p1')).toBe('[Slack message](https://x.slack.com/archives/C0/p1)')
  expect(shortenLinks('[PR](https://github.com/o/r/pull/1) and `https://github.com/o/r/pull/2`')).toBe('[PR](https://github.com/o/r/pull/1) and `https://github.com/o/r/pull/2`')
  expect(shortenLinks('https://example.com/a')).toBe('https://example.com/a')
})

test('splits off a closing caveat paragraph', () => {
  expect(splitCaveat('Done.\n\nI haven\'t checked `pr-risk` yet.')).toEqual({ body: 'Done.', caveat: "I haven't checked pr-risk yet." })
  expect(splitCaveat('I haven\'t checked it.')).toBeNull()
  expect(splitCaveat('Done.\n\nAll good.')).toBeNull()
})
