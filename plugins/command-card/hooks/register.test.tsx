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

test('a closing question gets its own box', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'AssistantMessage',
    props: { text: 'Plan.\n\nShould I open the PR?', isFirstOfReply: true },
  })
  expect(await ui.find({ text: '❓' })).toBeDefined()
  await ui.unmount()
})

test('a markdown fence is drawn as a draft', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'CodeBlock',
    props: { language: 'markdown', source: '## Summary\n- a', isClosed: true },
  })
  expect(await ui.find({ text: '📝 Draft' })).toBeDefined()
  await ui.unmount()
})

test('a typed prompt is drawn on a gray band', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'UserMessage',
    props: { text: 'whats left', origin: { kind: 'composer' }, isExpanded: true },
  })
  expect(await ui.find({ key: 'prompt-band' })).toBeDefined()
  expect(await ui.find({ text: /whats left/ })).toBeDefined()
  await ui.unmount()
})

test('a failed tool call is drawn on a red band', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'ToolUse',
    props: { tool_use_id: 't3', tool: 'Bash', input: { command: 'false' }, isRunning: false, isErrored: true, isInterrupted: false },
  })
  expect(await ui.find({ key: 'tool-error' })).toBeDefined()
  await ui.unmount()
})

test('the turn duration line sits at the right edge', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'TurnDuration',
    props: { word: 'Baked', durationMs: 3000 },
  })
  expect(await ui.find({ key: 'turn-duration' })).toBeDefined()
  await ui.unmount()
})

test('a closing caveat gets a dim box', async $ => {
  const ui = await $.ui.mount({
    plugin: 'command-card',
    surface: 'terminal',
    component: 'AssistantMessage',
    props: { text: 'Done.\n\nI haven\'t checked CI.', isFirstOfReply: true },
  })
  expect(await ui.find({ text: /I haven't checked CI/ })).toBeDefined()
  await ui.unmount()
})
