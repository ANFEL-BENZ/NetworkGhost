import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendDir = path.dirname(fileURLToPath(import.meta.url))
const pdfServiceDir = path.resolve(frontendDir, '../pdf-service')
const children = []
let stopping = false

async function isReachable(url) {
  try {
    await fetch(url, { signal: AbortSignal.timeout(700) })
    return true
  } catch {
    return false
  }
}

function stop(exitCode = 0) {
  if (stopping) return
  stopping = true
  process.exitCode = exitCode
  for (const child of children) child.kill('SIGTERM')
}

function start(label, args, cwd) {
  const child = spawn(process.execPath, args, { cwd, stdio: 'inherit' })
  children.push(child)
  child.on('error', (error) => {
    console.error(`${label} could not start: ${error.message}`)
    stop(1)
  })
  child.on('exit', (code, signal) => {
    if (!stopping) {
      console.error(`${label} stopped${signal ? ` (${signal})` : ` with exit code ${code}`}`)
      stop(code || 1)
    }
  })
  return child
}

process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())

if (!(await isReachable('http://127.0.0.1:3001/'))) {
  start('PDF service', [path.join(pdfServiceDir, 'server.js')], pdfServiceDir)
} else {
  console.log('Using the PDF service already running on port 3001')
}

if (!(await isReachable('http://127.0.0.1:5173/'))) {
  start('Vite', [
    path.join(frontendDir, 'node_modules/vite/bin/vite.js'),
    '--host', '127.0.0.1', '--port', '5173', '--strictPort', '--bypass-lock',
    ...process.argv.slice(2),
  ], frontendDir)
} else {
  console.log('Using the frontend already running on port 5173')
}
