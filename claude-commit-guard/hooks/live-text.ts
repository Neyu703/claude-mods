// Cuts out of a shell command what neither runs nor can end up in a commit message: the arguments of search
// commands and heredoc bodies that are only written to a file. Everything else stays as it is. When in doubt
// nothing is cut, so that the guard rather denies too often.

type Heredoc = { delimiter: string; isIndented: boolean; isLiteral: boolean }
type Segment = { text: string; separator: string; heredocs: Heredoc[]; bodies: string[] }

const QUOTED = /"(?:\\[\s\S]|[^"\\])*"|'[^']*'|\\[\s\S]/y
const HEREDOC = /<<(-?)[ \t]*(["'\\]?)([A-Za-z_]\w*)["']?/y
const COMMENT = /#[^\n]*/y
const SUBSTITUTION = /`|\$\(|[<>]\(/

const SEARCH = /^\s*(?:(?:grep|egrep|fgrep|rg)(?:\.exe)?\s|git(?:\.exe)?(?:\s+-C\s+(?:"[^"]*"|'[^']*'|[^\s"']+)|\s+--no-pager)*\s+(?:log|show|shortlog|rev-list|grep)\s)/
// `cat > file` and `tee file`, each with the heredoc before or after the file; nothing else on the line.
const FILE = String.raw`(?:"[^"$\`]+"|'[^']+'|[^\s"'$\`<>|&;*?]+)`
const FILE_WRITER = new RegExp(String.raw`^\s*(?:cat\s*>{1,2}\s*(${FILE})|tee(?:\s+-a)?\s+(${FILE})(?:\s*>\s*/dev/null)?)$`)

// Files that git, make or a package manager starts without being named.
const STARTED_BY_TOOLS = /(?:^|[\\/])(?:\.?(?:git)?hooks|\.husky)[\\/]|(?:^|[\\/])(?:(?:gnu)?makefile|justfile|package\.json|\.\w*(?:rc|profile|config))$|\.mk$/i
// Commands that neither run a file nor use its text.
const PASSIVE = /^\s*(?:git(?:\s+-C\s+\S+)?\s+(?:add|diff|status)|ls|wc|stat|test|\[)\s/
// Starts a file whose name is only known at run time.
const STARTS_UNKNOWN = /\b(?:xargs|run-parts)\b|(?:\b(?:ba|da|z|k)?sh|\bsource|\beval|\bexec|(?:^|\s)\.)\s[^\n]*[$*?{]|^\s*["']?[$*?]/

const matchAt = (pattern: RegExp, text: string, at: number): RegExpExecArray | null => {
  pattern.lastIndex = at

  return pattern.exec(text)
}

// Reads the bodies of the heredocs of one line; returns where the text goes on, or null without an end.
const readBodies = (command: string, start: number, segments: Segment[]): number | null => {
  let at = start
  for (const segment of segments) {
    for (const { delimiter, isIndented } of segment.heredocs) {
      const from = at
      let isClosed = false
      while (at < command.length && !isClosed) {
        const newline = command.indexOf('\n', at)
        const end = newline === -1 ? command.length : newline
        const line = command.slice(at, end).replace(/\r$/, '')
        isClosed = (isIndented ? line.replace(/^\t+/, '') : line) === delimiter
        at = newline === -1 ? end : end + 1
      }
      if (!isClosed) return null
      segment.bodies.push(command.slice(from, at))
    }
  }

  return at
}

// Splits at unquoted separators; null when the command can't be read.
const splitSegments = (command: string): Segment[] | null => {
  const segments: Segment[] = []
  let current: Segment = { text: '', separator: '', heredocs: [], bodies: [] }
  let line: Segment[] = [current]
  let at = 0

  while (at < command.length) {
    const char = command.charAt(at)
    const isWordStart = at === 0 || /[\s;&|()]/.test(command.charAt(at - 1))
    const token = matchAt(QUOTED, command, at) ?? (char === '#' && isWordStart ? matchAt(COMMENT, command, at) : null)
    if (token !== null) {
      current.text += token[0]
      at += token[0].length
      continue
    }
    if (char === '"' || char === "'" || command.startsWith('<<<', at) || command.startsWith('((', at)) return null

    const heredoc = matchAt(HEREDOC, command, at)
    if (heredoc !== null) {
      current.heredocs.push({ delimiter: heredoc[3] ?? '', isIndented: heredoc[1] === '-', isLiteral: heredoc[2] !== '' })
      current.text += heredoc[0]
      at += heredoc[0].length
      continue
    }
    at += 1
    // `2>&1` and `&>` are redirections, no separators.
    const isRedirection = char === '&' && (/[<>]/.test(command.charAt(at - 2)) || command.charAt(at) === '>')
    if (!/[;&|()\n]/.test(char) || isRedirection) {
      current.text += char
      continue
    }
    current.separator = char
    segments.push(current)
    if (char === '\n') {
      const next = readBodies(command, at, line)
      if (next === null) return null
      at = next
      line = []
    }
    current = { text: '', separator: '', heredocs: [], bodies: [] }
    line.push(current)
  }
  if (line.some(segment => segment.heredocs.length > segment.bodies.length)) return null

  return [...segments, current]
}

const isOnlySearching = ({ text, heredocs }: Segment): boolean =>
  SEARCH.test(text) && heredocs.length === 0 && !SUBSTITUTION.test(text) && !/\s--(?:pre|output|ext-diff)\b/.test(text)

// Whether the heredoc of this segment goes into a file that nothing else in the command runs or reads.
const isOnlyWriting = (segment: Segment, all: Segment[]): boolean => {
  const [heredoc] = segment.heredocs
  if (heredoc === undefined || segment.heredocs.length > 1 || segment.separator === '|') return false
  if (!heredoc.isLiteral && SUBSTITUTION.test(segment.bodies.join(''))) return false

  const withoutHeredoc = segment.text.replace(new RegExp(HEREDOC.source), '').replace(/\s+/g, ' ').trim()
  const target = FILE_WRITER.exec(withoutHeredoc)
  const path = (target?.[1] ?? target?.[2] ?? '').replace(/["']/g, '')
  const name = path.split(/[\\/]/).pop() ?? ''
  if (name === '' || STARTED_BY_TOOLS.test(path)) return false

  return !all.some(other =>
    other !== segment && !PASSIVE.test(other.text) && (other.text.includes(name) || STARTS_UNKNOWN.test(other.text)),
  )
}

export const liveText = (command: string): string => {
  const segments = splitSegments(command)
  if (segments === null) return command

  return segments
    .map(segment => {
      const text = isOnlySearching(segment) ? '' : segment.text
      const bodies = isOnlyWriting(segment, segments) ? '' : segment.bodies.join('')

      return { text: text + segment.separator, bodies }
    })
    .reduce<{ out: string; pending: string }>(
      ({ out, pending }, { text, bodies }) =>
        text.endsWith('\n') ? { out: out + text + pending + bodies, pending: '' } : { out: out + text, pending: pending + bodies },
      { out: '', pending: '' },
    ).out
}
