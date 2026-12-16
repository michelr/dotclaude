import { expect, test } from 'claude-code/testing'

test('a Bash permission prompt gets the coloured command card', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'Ask',
    props: { tool: 'Bash', input: { command: 'npm run check --x 1' }, tool_use_id: 't1' },
  })
  expect(await ui.find({ text: 'npm' })).toBeDefined()
  await ui.unmount()
})

test('other tools are left alone', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'Ask',
    props: { tool: 'Edit', input: { file_path: 'a.ts' }, tool_use_id: 't2' },
  })
  expect(await ui.find({ text: '⚡ Bash · command' })).toBeUndefined()
  await ui.unmount()
})
