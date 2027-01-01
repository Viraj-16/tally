const fs = require('node:fs')
const crypto = require('node:crypto')
const file = require('node:path').join(__dirname, '..', 'Tally.html')
const html = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
if (scripts.length !== 1 || !html.includes("script-src 'sha256-")) throw Error('Check script and policy layout')
const hash = crypto.createHash('sha256').update(scripts[0][1]).digest('base64')
const updated = html.replace(/script-src 'sha256-[^']+'/, "script-src 'sha256-" + hash + "'")
if (process.argv.includes('--check')) {
  if (updated !== html) throw Error('Stale script hash. Review Tally.html and run node tests/refresh-csp.cjs.')
} else {
  fs.writeFileSync(file, updated)
}
