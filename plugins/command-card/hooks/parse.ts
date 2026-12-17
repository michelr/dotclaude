export type Ask = { command: string; question: string }

const COMMAND = /`([^`\n]{6,})`|^ {4}(\S.*)$/m

export const parse = (text: string): Ask | null => {
  const m = COMMAND.exec(text)
  if (!m) return null
  const before = text.slice(0, m.index).trim().replace(/:$/, '.')
  const after = text.slice(m.index + m[0].length).trim().replace(/^[?.:]\s*/, '')
  const question = [before, after, 'Run the command above?'].filter(Boolean).join('\n\n')
  return { command: (m[1] ?? m[2] ?? '').trim(), question }
}

export type Kind = 'program' | 'word' | 'flag' | 'value' | 'string' | 'operator' | 'space'
export type Token = { kind: Kind; text: string }

const TOKEN = /\s+|'[^']*'|"[^"]*"|\|\||&&|[|;>]|[^\s|;>]+/g
const OPERATORS = new Set(['|', '||', '&&', ';', '>'])

export const tokenize = (command: string): Token[] => {
  let expectProgram = true
  let afterFlag = false
  return (command.match(TOKEN) ?? []).map(text => {
    if (/^\s/.test(text)) return { kind: 'space', text }
    const kind: Kind = OPERATORS.has(text)
      ? 'operator'
      : /^['"]/.test(text)
        ? 'string'
        : text.startsWith('-')
          ? 'flag'
          : expectProgram
            ? 'program'
            : afterFlag
              ? 'value'
              : 'word'
    expectProgram = kind === 'operator'
    afterFlag = kind === 'flag' && !text.includes('=')
    return { kind, text }
  })
}

export const splitQuestion = (text: string): { body: string; question: string } | null => {
  const paragraphs = text.trimEnd().split(/\n\s*\n/)
  const last = paragraphs.at(-1)?.trim() ?? ''
  if (!last.endsWith('?') || last.includes('```') || /^\s{4}|^[-*#>|]/m.test(last)) return null
  return { body: paragraphs.slice(0, -1).join('\n\n'), question: last }
}

export const isDraft = (language: string, source: string) =>
  ['markdown', 'md'].includes(language) || (language === '' && /^#{1,3} \S/m.test(source))
