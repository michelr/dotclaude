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

const URL = /(?<![(<`])https?:\/\/[^\s)>\]`]*[^\s)>\]`.,;:!?'"]/g

const linkLabel = (url: string) => {
  const gh = /github\.com\/[^/]+\/[^/]+\/(pull|issues|commit)\/(\w+)/.exec(url)
  if (gh) return gh[1] === 'commit' ? gh[2]!.slice(0, 7) : `${gh[1] === 'pull' ? 'PR' : 'issue'} #${gh[2]}`
  const linear = /linear\.app\/[^/]+\/issue\/([A-Z]+-\d+)/.exec(url)
  if (linear) return linear[1]
  return /slack\.com\/archives\//.test(url) ? 'Slack message' : null
}

export const shortenLinks = (text: string) =>
  text.replace(URL, url => {
    const label = linkLabel(url)
    return label ? `[${label}](${url})` : url
  })

const CAVEAT = /^(I (haven't|have not|didn't|did not)|Not (checked|verified|tested)|Unchecked|Unverified|Skipped)\b/i

export const splitCaveat = (text: string): { body: string; caveat: string } | null => {
  const paragraphs = text.trimEnd().split(/\n\s*\n/)
  const last = paragraphs.at(-1)?.trim() ?? ''
  if (paragraphs.length < 2 || !CAVEAT.test(last)) return null
  return { body: paragraphs.slice(0, -1).join('\n\n'), caveat: last.replace(/`/g, '') }
}
