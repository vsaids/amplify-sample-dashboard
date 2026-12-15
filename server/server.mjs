import http from 'node:http'
import fs from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA = path.resolve(process.env.HT_DATA || path.join(ROOT, 'data'))
const FILES = path.join(DATA, 'files')
const DIST = path.join(ROOT, 'dist')
const PORT = Number(process.env.PORT || 5173)
const HOST = process.env.HOST || '127.0.0.1'
const ID = /^[A-Za-z0-9_-]{1,64}$/
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
}

const writeAtomic = async (file, content) => {
  const tmp = file + '.tmp'
  await fs.writeFile(tmp, content)
  await fs.rename(tmp, file)
}
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (c) => { size += c.length; if (size <= limit) chunks.push(c) })
    req.on('end', () => (size > limit ? reject(new HttpError(413, 'Too large')) : resolve(Buffer.concat(chunks))))
    req.on('error', reject)
  })
}

const json = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}
const readTextFile = async (file) => {
  try { return await fs.readFile(file, 'utf8') } catch { return null }
}

async function api(req, res, p) {
  res.setHeader('Cache-Control', 'no-store')

  const m = /^\/api\/(data|files)\/([^/]+)$/.exec(p)
  if (m) {
    const [, kind, id] = m
    if (!ID.test(id)) throw new HttpError(400, 'Bad id')
    if (kind === 'data') {
      const file = path.join(DATA, `profile-${id}.json`)
      if (req.method === 'GET') {
        const raw = await readTextFile(file)
        if (raw === null) return json(res, 404, { error: 'Not found' })
        res.writeHead(200, { 'Content-Type': 'application/json' })
        return res.end(raw)
      }
      if (req.method === 'PUT') {
        const body = await readBody(req, 20e6)
        JSON.parse(body.toString())
        await writeAtomic(file, body)
        return json(res, 200, { ok: true })
      }
      if (req.method === 'DELETE') { await fs.rm(file, { force: true }); return json(res, 200, { ok: true }) }
    } else {
      const file = path.join(FILES, id)
      if (req.method === 'PUT') {
        await writeAtomic(file, await readBody(req, 100e6))
        await fs.writeFile(file + '.type', String(req.headers['content-type'] ?? 'application/octet-stream'))
        return json(res, 200, { ok: true })
      }
      if (req.method === 'GET') {
        try { await fs.access(file) } catch { return json(res, 404, { error: 'Not found' }) }
        const type = (await readTextFile(file + '.type')) ?? 'application/octet-stream'
        res.writeHead(200, { 'Content-Type': type, 'Content-Security-Policy': 'sandbox', 'X-Content-Type-Options': 'nosniff' })
        return createReadStream(file).pipe(res)
      }
      if (req.method === 'DELETE') {
        await fs.rm(file, { force: true })
        await fs.rm(file + '.type', { force: true })
        return json(res, 200, { ok: true })
      }
    }
  }
  throw new HttpError(404, 'Not found')
}

async function serveStatic(res, p) {
  let rel = decodeURIComponent(p)
  if (rel.endsWith('/')) rel += 'index.html'
  let file = path.join(DIST, rel)
  if (!file.startsWith(DIST + path.sep)) throw new HttpError(403, 'Forbidden')
  const stat = await fs.stat(file).catch(() => null)
  if (!stat?.isFile()) file = path.join(DIST, 'index.html')
  if (!(await fs.stat(file).catch(() => null))) throw new HttpError(503, 'App not built yet. Run: npm run build')
  const headers = { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' }
  if (rel.startsWith('/assets/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable'
  res.writeHead(200, headers)
  createReadStream(file).pipe(res)
}

const server = http.createServer(async (req, res) => {
  try {
    const p = new URL(req.url, 'http://x').pathname
    if (p.startsWith('/api/')) await api(req, res, p)
    else await serveStatic(res, p)
  } catch (e) {
    if (res.headersSent) return res.end()
    const status = e instanceof HttpError ? e.status : e instanceof SyntaxError ? 400 : 500
    if (status === 500) console.error(e)
    json(res, status, { error: e.message })
  }
})

await fs.mkdir(FILES, { recursive: true })

server.listen(PORT, HOST, () => {
  console.log(`\nHealth Tracker is running. Data folder: ${DATA}`)
  console.log(`  On this computer:  http://127.0.0.1:${PORT}\n`)
})
