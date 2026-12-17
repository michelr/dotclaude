import type { Register } from 'claude-code'
import { isDraft, parse, shortenLinks, splitCaveat, splitQuestion, tokenize, type Kind } from './parse'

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
  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    if (e.props.origin.kind !== 'composer') return next(e)
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box key="prompt-band" backgroundColor="#3a3f4b" paddingX={1} paddingY={1} marginTop={1}>
        <Text>
          <Text dimColor>{'❯ '}</Text>
          {e.props.text}
        </Text>
      </Box>
    )
  })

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

  on('ui.render', { component: 'CodeBlock' }, async ($, e, next) => {
    if (!e.props.isClosed || !isDraft(e.props.language, e.props.source)) return next(e)
    const { Box, Text, Markdown } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        <Text color="blue" bold>
          📝 Draft
        </Text>
        <Box borderStyle="round" borderColor="blue" backgroundColor="#252a34" paddingX={1}>
          <Markdown text={e.props.source} />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const text = shortenLinks(e.props.text)
    const split = e.props.isSummary ? null : splitQuestion(text)
    const tail = e.props.isSummary ? null : splitCaveat(split ? split.body : text)
    if (!split && !tail) return text === e.props.text ? next(e) : next({ ...e, props: { ...e.props, text } })
    const body = tail?.body ?? split?.body ?? text
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        {body ? await next({ ...e, props: { ...e.props, text: body } }) : null}
        {tail ? <Text> </Text> : null}
        {tail ? (
          <Box borderStyle="round" borderColor="gray" paddingX={1} marginLeft={2}>
            <Text dimColor>{`⚠ ${tail.caveat}`}</Text>
          </Box>
        ) : null}
        {split && (body || tail) ? <Text> </Text> : null}
        {split ? (
          <Box backgroundColor="#d6a23a" paddingX={2} paddingY={1}>
            <Text color="black">{`❓ ${split.question}`}</Text>
          </Box>
        ) : null}
      </Box>
    )
  })

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (!e.props.isErrored || e.props.isInterrupted) return next(e)
    const { Box } = $.ui.resolve(e)
    return (
      <Box key="tool-error" backgroundColor="#3a2529" paddingRight={1}>
        {await next(e)}
      </Box>
    )
  })

  on('ui.render', { component: 'TurnDuration' }, async ($, e, next) => {
    if (e.props.isExpanded || e.props.waitingFor) return next(e)
    const { Box } = $.ui.resolve(e)
    return (
      <Box key="turn-duration" justifyContent="flex-end">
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
