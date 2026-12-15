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

export const register: Register = on => {
  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => {
    const questions = e.props.questions as Question[]
    const asks = questions.map(q => parse(q.question))
    if (!asks.some(Boolean)) return next(e)

    const rewritten = questions.map((q, i) => ({ ...q, question: asks[i]?.question ?? q.question }))
    const dialog = await next({ ...e, props: { ...e.props, questions: rewritten } })
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {asks.map((ask, i) =>
          ask ? (
            <Box flexDirection="column">
              <Text color="yellow" bold>
                {`⚡ ${questions[i].header ?? 'Approve'} · command`}
              </Text>
              <Box borderStyle="round" borderColor="yellow" paddingX={1}>
                <Text>
                  {tokenize(ask.command).map(t => (
                    <Text {...STYLE[t.kind]}>{t.text}</Text>
                  ))}
                </Text>
              </Box>
            </Box>
          ) : null,
        )}
        {dialog}
      </Box>
    )
  })
}
