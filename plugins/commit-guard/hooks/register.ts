import type { Register } from 'claude-code'

type GuardRule = { pattern: RegExp; reason: string }

const GUARD_RULES: GuardRule[] = [
  {
    pattern: /\bgit\b[^\n]*\bcommit\b[\s\S]*(co-authored-by|generated with)/i,
    reason: 'Commit-Messages dürfen keine Attribution (Co-Authored-By o. Ä.) enthalten.',
  },
  {
    pattern: /\bgit\b[^\n]*\bcommit\b[^\n]*(--no-verify|\s-n\b|--no-gpg-sign)/,
    reason: 'Hooks und Signierung beim Commit nicht umgehen.',
  },
  {
    pattern: /\bgit\b[^\n]*\breset\b[^\n]*--hard/,
    reason: '`git reset --hard` verwirft Änderungen. Bitte erst Umfang bestätigen lassen.',
  },
  {
    pattern: /\bgit\b[^\n]*\bpush\b[^\n]*(\s--force\b|\s--force-with-lease\b|\s-f\b)/,
    reason: 'Force-Push nur nach ausdrücklichem Okay.',
  },
  {
    pattern: /\bgit\b[^\n]*\bclean\b[^\n]*\s-[a-z]*f/,
    reason: '`git clean -f` löscht untracked Dateien dauerhaft.',
  },
  {
    pattern: /\bgit\b[^\n]*\b(checkout|restore)\b[^\n]*(\s--\s|\s\.(\s|$))/,
    reason: 'Verwirft Arbeitsverzeichnis-Änderungen. Bitte erst Umfang bestätigen lassen.',
  },
  {
    pattern: /\bgit\b[^\n]*\bbranch\b[^\n]*\s-D\b/,
    reason: '`git branch -D` löscht einen Branch ungemergt.',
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
