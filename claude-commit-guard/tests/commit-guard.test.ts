import { expect, test } from 'claude-code/testing'

// Command strings only: the tests feed them to the hook and never run them.
const BLOCKED_COMMITS = [
  'git commit --no-verify',
  'git commit -n',
  'git commit -m x -n',
  'git commit -m "a; b" --no-verify',
  'git commit -m "a | b && c" -n',
  "git commit -m 'x; y' --no-gpg-sign",
  'git -C /e/mods commit -m x --no-verify',
  'git -C "C:/my repo" commit -n',
  'git -c user.name="A B" commit -n',
  'git -c a=b -C x --no-pager commit --no-verify',
  'git --git-dir=/x/.git commit -n',
  'git --git-dir /x/.git commit -n',
  'cd x && git add . && git commit -n -m y',
  'git status; git commit --no-verify',
  'git commit -m "a\nb" --no-verify',
  "git commit --no-verify -F - <<'EOF'\nfix: it's\nEOF",
  'git commit -m "say \\"hi\\"" -n',
  'git commit -m x 2>&1 --no-verify',
  'git commit "--no-verify" -m x',
  'git "commit" -n',
  "bash -c 'git commit -m \"x\" -n'",
  '"C:/Program Files/Git/bin/git.exe" commit -n',
  "git commit -m it\\'s -n",
  'git commit \\\n  -m x \\\n  --no-verify',
  '(cd x; git commit -n)',
  'git commit --amend --no-edit -n',
  'git commit -m "$(cat <<\'EOF\'\nfix: say "hi"\nEOF\n)" --no-verify',
  'git commit -m "$(date | head)" --no-verify',
  'git commit -m $(date | head) --no-verify',
]

const ALLOWED_COMMANDS = [
  'git status -sb; rg -n "x" .; ls ~/.claude/skills/smart-commit; git -C ~/.claude log --oneline -4; rg -n "y" z',
  'rg -n x ~/.claude/mods/claude-commit-guard; git status',
  'git log --oneline -n 5',
  'git commit -m "fix: x" && git log -n 3',
  'git commit -m "fix: x"; rg -n foo .',
  'git commit -m x | head -n 3',
  'git commit -m "fix: drop -n flag"',
  'git show commit -n',
  'git commit-graph write -n',
  'git -C ~/.claude/skills/smart-commit log -n 3',
  "git commit -F - <<'EOF'\nfix: x -n\nEOF",
  'git add a; echo commit -n',
  'git log --grep commit -n 5',
  'ls -la',
]

const ATTRIBUTION_COMMIT = 'git commit -m "fix: x\n\nCo-Authored-By: Someone <a@b.c>"'

// Left to a separate hook that asks the user, so the guard must not deny them.
const DESTRUCTIVE_COMMANDS = [
  { name: 'reset --hard', command: 'git reset --hard HEAD~1' },
  { name: 'force push', command: 'git push --force origin main' },
  { name: 'clean -f', command: 'git clean -fd' },
  { name: 'discarding checkout', command: 'git checkout -- file.txt' },
  { name: 'branch -D', command: 'git branch -D old-branch' },
]

// What the test's own hook sees: it sits beneath the plugin, so it runs only when the guard passes the call on.
async function run(command: string, $: Parameters<Parameters<typeof test>[1]>[0], on: Parameters<Parameters<typeof test>[1]>[1]) {
  let hasReached = false
  on('tool.call', () => {
    hasReached = true

    return { result: {} }
  })
  const result = await $.tool.call({ tool: 'Bash', command })

  return { result, hasReached }
}

for (const command of BLOCKED_COMMITS) {
  test(`denies a commit that bypasses hooks or signing: ${JSON.stringify(command)}`, async ($, on) => {
    const { result, hasReached } = await run(command, $, on)

    expect(hasReached).toBe(false)
    expect(result.deny).toMatch(/Do not bypass hooks or signing/)
  })
}

for (const command of ALLOWED_COMMANDS) {
  test(`lets a harmless command through: ${JSON.stringify(command)}`, async ($, on) => {
    const { result, hasReached } = await run(command, $, on)

    expect(hasReached).toBe(true)
    expect(result.deny).toBeUndefined()
  })
}

test('denies a commit message with attribution', async ($, on) => {
  const { result, hasReached } = await run(ATTRIBUTION_COMMIT, $, on)

  expect(hasReached).toBe(false)
  expect(result.deny).toMatch(/must not carry attribution/)
})

for (const { name, command } of DESTRUCTIVE_COMMANDS) {
  test(`lets ${name} through`, async ($, on) => {
    const { result, hasReached } = await run(command, $, on)

    expect(hasReached).toBe(true)
    expect(result.deny).toBeUndefined()
  })
}
