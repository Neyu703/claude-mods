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

// Bypasses next to or inside text that could be mistaken for harmless.
const DISGUISED_COMMITS = [
  "cat > x.sh <<'EOF'\ngit commit --no-verify\nEOF\nbash x.sh",
  "cat > x.sh <<'EOF'\ngit commit --no-verify\nEOF\nchmod +x x.sh && ./x.sh",
  "cat > x.sh <<'EOF'\ngit commit --no-verify\nEOF\nfor f in *.sh; do bash \"$f\"; done",
  "cat <<'EOF' | bash\ngit commit --no-verify\nEOF",
  "tee x.sh <<'EOF' | bash\ngit commit --no-verify\nEOF",
  "bash <<'EOF'\ngit commit --no-verify\nEOF",
  "cat > .git/hooks/post-merge <<'EOF'\ngit commit --no-verify\nEOF",
  "cat > Makefile <<'EOF'\na:\n\tgit commit --no-verify\nEOF",
  'cat > notes.md <<EOF\n$(git commit --no-verify)\nEOF',
  "cat > notes.md <<'EOF'\nx\nEOF\ngit commit --no-verify",
  "cat > notes.md <<'EOF' && git commit --no-verify\nx\nEOF",
  "cat > notes.md <<'EOF'\ngit commit --no-verify",
  "rg x --pre 'git commit --no-verify'",
  'grep "$(git commit --no-verify)" f',
  'grep x f | xargs git commit --no-verify',
  'grep "x\ny" f; git commit --no-verify',
  'echo $((1+1)); grep x f; git commit --no-verify',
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

const TRAILER = 'Co-Authored-By: Someone <a@b.c>'

const ATTRIBUTION_COMMITS = [
  `git commit -m "fix: x\n\n${TRAILER}"`,
  `git commit -F - <<'EOF'\nfix: x\n\n${TRAILER}\nEOF`,
  `git commit -m "$(cat <<'EOF'\nfix: x\n\n${TRAILER}\nEOF\n)"`,
  'git commit -m x --trailer "Co-authored-by=Someone <a@b.c>"',
  'git commit -m "fix: x\n\nGenerated with a tool"',
  `git add . && git commit -m "fix: x\n\ngrep y\n\n${TRAILER}" && git log -1`,
  `git commit -m x; cat > msg.txt <<'EOF'\nfix: x\n\n${TRAILER}\nEOF\ngit commit --amend -F msg.txt`,
  `git log | grep "it's"; git commit -m "${TRAILER}"`,
  `grep x f # it's\ngit commit -m "${TRAILER}"`,
]

// Commands that only mention a bypass or a trailer.
const MENTIONS = [
  "git commit -m x && git log -1 --format='%(trailers:key=Co-Authored-By,valueonly)'",
  "git commit -m x && git log -3 | grep -i 'co-authored-by: '",
  `git commit -m x; rg -n "${TRAILER}" .`,
  `git -C /e/mods commit -m x; git -C /e/mods log --grep '${TRAILER}'`,
  "cat > notes.md <<'EOF'\ngit commit --no-verify\nEOF",
  "cat > notes.md <<-'EOF'\n\tgit commit --no-verify\n\tEOF",
  "cat <<'EOF' > docs/notes.md\nit's `git commit --no-verify`\nEOF\ngit add docs/notes.md && git status",
  "tee -a notes.md <<'EOF' > /dev/null\ngit commit -n\nEOF\nls -la notes.md",
  `cat > notes.md <<EOF\ngit commit -m "${TRAILER}"\nEOF\ngit add notes.md`,
  "rg -n 'git commit --no-verify' .",
  'git status; grep -rn "git commit -n" docs 2>&1 | head',
]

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

for (const command of [...BLOCKED_COMMITS, ...DISGUISED_COMMITS]) {
  test(`denies a commit that bypasses hooks or signing: ${JSON.stringify(command)}`, async ($, on) => {
    const { result, hasReached } = await run(command, $, on)

    expect(hasReached).toBe(false)
    expect(result.deny).toMatch(/Do not bypass hooks or signing/)
  })
}

for (const command of ATTRIBUTION_COMMITS) {
  test(`denies a commit message with attribution: ${JSON.stringify(command)}`, async ($, on) => {
    const { result, hasReached } = await run(command, $, on)

    expect(hasReached).toBe(false)
    expect(result.deny).toMatch(/must not carry attribution/)
  })
}

for (const command of [...ALLOWED_COMMANDS, ...MENTIONS]) {
  test(`lets a harmless command through: ${JSON.stringify(command)}`, async ($, on) => {
    const { result, hasReached } = await run(command, $, on)

    expect(hasReached).toBe(true)
    expect(result.deny).toBeUndefined()
  })
}

for (const { name, command } of DESTRUCTIVE_COMMANDS) {
  test(`lets ${name} through`, async ($, on) => {
    const { result, hasReached } = await run(command, $, on)

    expect(hasReached).toBe(true)
    expect(result.deny).toBeUndefined()
  })
}
