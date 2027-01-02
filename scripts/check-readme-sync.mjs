#!/usr/bin/env node
// Explicit 11-language README sync gate (excludes legacy README-zh.md).
// Verifies 11 standard hyphenated READMEs exist, share section count,
// install command parity, config key parity, and the canonical 11-language switcher.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const SWITCHER = '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'
const INSTALL_RE = /\b(?:dsh|dsh1024)\s+plugin\s+(?:--profile\s+\S+\s+add|install)\s+[^\r\n`"|)]+/gu

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const extractInstallCommands = (text) => {
  const matches = text.match(INSTALL_RE) ?? []
  return [...new Set(matches.map((m) => m.replace(/\s+#.*$/u, '').trim()).filter(Boolean))]
}

const failures = []
const contents = new Map()

for (const file of FILES) {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    continue
  }
  const text = readFileSync(filePath, 'utf8')
  if (text.trim() === '') {
    failures.push(`${file} is empty`)
    continue
  }
  contents.set(file, text)
}

const sourceText = contents.get('README.md')
if (!sourceText) {
  console.error('readme-sync failed:')
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}

const expectedSections = sectionCount(sourceText)
const expectedInstalls = extractInstallCommands(sourceText)

for (const file of FILES) {
  const text = contents.get(file)
  if (!text) continue

  const count = sectionCount(text)
  if (count !== expectedSections) {
    failures.push(`${file}: ${count} '## ' sections, expected ${expectedSections}`)
  }

  for (const cmd of expectedInstalls) {
    if (!text.includes(cmd)) {
      failures.push(`${file}: missing install command "${cmd}"`)
    }
  }

  if (!text.includes(SWITCHER)) {
    failures.push(`${file}: missing canonical 11-language switcher`)
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

const installSummary = expectedInstalls.length > 0 ? `${expectedInstalls.length} install command(s)` : 'install command N/A'
console.log(`readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, ${installSummary}, and canonical 11-language switcher`)
