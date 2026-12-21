import type { Register } from 'claude-code'

type GuardRule = { pattern: RegExp; reason: string }

// Only the `commit` subcommand and its own arguments count: a bypass flag after
// an unquoted `;`, `&` or `|` belongs to another command. Quoted text may hold
// those separators, so quoted strings are consumed as one unit.
const SHELL_TOKEN = String.raw`"(?:\\[\s\S]|[^"\\])*"|'[^']*'|\\[\s\S]|\$\([^()\n]*\)|\$(?!\([^()\n]*\))`
const WORD = String.raw`(?:${SHELL_TOKEN}|[^\s"'\\$;&|])+`
const GLOBAL_OPTIONS = String.raw`(?:\s+(?:(?:-[Cc]|--(?:git-dir|work-tree|namespace|config-env|attr-source|super-prefix))\s+${WORD}|-${WORD}))*`
const ARGUMENTS = String.raw`(?:${SHELL_TOKEN}|[<>]&|&>|[^\n"'\\$;&|])*`
const COMMIT_BYPASS = new RegExp(String.raw`\bgit(?:\.exe)?["']?${GLOBAL_OPTIONS}\s+["']?commit["']?(?=\s)${ARGUMENTS}\s["']?(?:--no-verify|--no-gpg-sign|-n)\b`)

const GUARD_RULES: GuardRule[] = [
  {
    pattern: /\bgit\b[^\n]*\bcommit\b[\s\S]*(co-authored-by|generated with)/i,
    reason: 'Commit messages must not carry attribution (Co-Authored-By or similar).',
  },
  {
    pattern: COMMIT_BYPASS,
    reason: 'Do not bypass hooks or signing when committing.',
  },
  {
    pattern: /\bgit\b[^\n]*\breset\b[^\n]*--hard/,
    reason: '`git reset --hard` discards changes. Confirm the scope first.',
  },
  {
    pattern: /\bgit\b[^\n]*\bpush\b[^\n]*(\s--force\b|\s--force-with-lease\b|\s-f\b)/,
    reason: 'Force-push only after explicit approval.',
  },
  {
    pattern: /\bgit\b[^\n]*\bclean\b[^\n]*\s-[a-z]*f/,
    reason: '`git clean -f` permanently deletes untracked files.',
  },
  {
    pattern: /\bgit\b[^\n]*\b(checkout|restore)\b[^\n]*(\s--\s|\s\.(\s|$))/,
    reason: 'Discards working-tree changes. Confirm the scope first.',
  },
  {
    pattern: /\bgit\b[^\n]*\bbranch\b[^\n]*\s-D\b/,
    reason: '`git branch -D` deletes a branch that is not merged.',
  },
]

export const register: Register = on => {
  on('tool.call', { tool: 'Bash' }, ($, e, next) => {
    const violated = GUARD_RULES.find(rule => rule.pattern.test(e.command))

    return violated === undefined
      ? next(e)
      : { deny: `${$.plugin.name}: ${violated.reason}` }
  })
}
