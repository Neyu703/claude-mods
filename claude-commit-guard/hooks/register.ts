import type { Register } from 'claude-code'

import { liveText } from './live-text'

type GuardRule = { pattern: RegExp; reason: string }

// Only the `commit` subcommand and its own arguments count: a bypass flag after
// an unquoted `;`, `&` or `|` belongs to another command. Quoted text may hold
// those separators, so quoted strings are consumed as one unit.
const SHELL_TOKEN = String.raw`"(?:\\[\s\S]|[^"\\])*"|'[^']*'|\\[\s\S]|\$\([^()\n]*\)|\$(?!\([^()\n]*\))`
const WORD = String.raw`(?:${SHELL_TOKEN}|[^\s"'\\$;&|])+`
const GLOBAL_OPTIONS = String.raw`(?:\s+(?:(?:-[Cc]|--(?:git-dir|work-tree|namespace|config-env|attr-source|super-prefix))\s+${WORD}|-${WORD}))*`
const ARGUMENTS = String.raw`(?:${SHELL_TOKEN}|[<>]&|&>|[^\n"'\\$;&|])*`
const COMMIT_BYPASS = new RegExp(String.raw`\bgit(?:\.exe)?["']?${GLOBAL_OPTIONS}\s+["']?commit["']?(?=\s)${ARGUMENTS}\s["']?(?:--no-verify|--no-gpg-sign|-n)\b`)

// Destructive git commands are deliberately not checked here: a separate hook
// asks before running them, while a deny could not be approved by the user.
const GUARD_RULES: GuardRule[] = [
  {
    pattern: /\bgit\b[^\n]*\bcommit\b[\s\S]*(co-authored-by\s*[:=]|generated with)/i,
    reason: 'Commit messages must not carry attribution (Co-Authored-By or similar).',
  },
  {
    pattern: COMMIT_BYPASS,
    reason: 'Do not bypass hooks or signing when committing.',
  },
]

export const register: Register = on => {
  on('tool.call', { tool: 'Bash' }, ($, e, next) => {
    const command = liveText(e.command)
    const violated = GUARD_RULES.find(rule => rule.pattern.test(command))

    return violated === undefined
      ? next(e)
      : { deny: `${$.plugin.name}: ${violated.reason}` }
  })
}
