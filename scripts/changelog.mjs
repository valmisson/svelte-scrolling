import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

execFileSync(
  'conventional-changelog',
  ['-p', 'conventionalcommits', '-i', 'CHANGELOG.md', '-s', '-r', '1'],
  { stdio: 'inherit', shell: process.platform === 'win32' }
)

const changelog = readFileSync('CHANGELOG.md', 'utf8').replace(
  /(?<=[^\n])\n(?=##? \[)/g,
  '\n\n'
)

writeFileSync('CHANGELOG.md', changelog)
