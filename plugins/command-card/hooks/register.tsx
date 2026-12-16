import type { Register } from 'claude-code'
import { parse, tokenize, type Kind } from './parse'

type Question = { question: string; header?: string }

const STYLE: Record<Kind, { color?: string; bold?: boolean; dimColor?: boolean }> = {
  program: { color: 'cyan', bold: true },
  word: { color: 'white' },
  flag: { color: 'yellow' },
  value: { color: 'green' },
  string: { color: 'green' },
  operator: { color: 'magenta', bold: true },
  space: {},
}

const card = (ui: { Box: any; Text: any }, title: string, command: string) => {
  const { Box, Text } = ui
  return (
    <Box flexDirection="column">
      <Text color="yellow" bold>
        {`⚡ ${title}`}
      </Text>
      <Box borderStyle="round" borderColor="yellow" paddingX={1}>
        <Text>
          {tokenize(command).map(t => (
            <Text {...STYLE[t.kind]}>{t.text}</Text>
          ))}
        </Text>
      </Box>
    </Box>
  )
}

export const register: Register = on => {
  on('ui.render', { component: 'Ask' }, async ($, e, next) => {
    const command = e.props.tool === 'Bash' ? (e.props.input as { command?: string }).command : undefined
    if (!command) return next(e)
    const ui = $.ui.resolve(e)
    const { Box } = ui
    return (
      <Box flexDirection="column">
        {card(ui, 'Bash · command', command)}
        {await next(e)}
      </Box>
    )
  })

  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => {
    const questions = e.props.questions as Question[]
    const asks = questions.map(q => parse(q.question))
    if (!asks.some(Boolean)) return next(e)

    const rewritten = questions.map((q, i) => ({ ...q, question: asks[i]?.question ?? q.question }))
    const dialog = await next({ ...e, props: { ...e.props, questions: rewritten } })
    const ui = $.ui.resolve(e)
    const { Box } = ui

    return (
      <Box flexDirection="column">
        {asks.map((ask, i) => (ask ? card(ui, `${questions[i]?.header ?? 'Approve'} · command`, ask.command) : null))}
        {dialog}
      </Box>
    )
  })
}
