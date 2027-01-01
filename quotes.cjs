// Local, read-only market data adapter. No vault, file or brokerage access.
const http = require('node:http')
const PORT = 18742
const symbolPattern = /^(?:[A-Z][A-Z0-9-]{0,9}(?:\.(?:TO|V))?|CAD=X)$/
const day = 86400

function parseQuote(symbol, response, now = Date.now() / 1000) {
  const result = response?.chart?.result?.[0]
  const meta = result?.meta
  const fx = symbol === 'CAD=X'
  if (!meta || meta.symbol !== symbol || !['CAD','USD'].includes(meta.currency) ||
      (fx ? meta.currency !== 'CAD' || meta.instrumentType !== 'CURRENCY'
          : !['ETF','EQUITY'].includes(meta.instrumentType))) throw Error('Unsupported listing')
  const price = meta.regularMarketPrice
  const at = meta.regularMarketTime
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(at) ||
      at < now - 7 * day || at > now + day) throw Error('Missing or stale quote')
  const events = Object.values(result.events?.dividends || {})
  const start = at - 365 * day
  const full = result.timestamp?.[0] <= start
  let total = 0, prior = 0
  for (const item of events) {
    if (!Number.isFinite(item.date) || !Number.isFinite(item.amount) || item.amount < 0)
      throw Error('Invalid distribution')
    if (item.date > start && item.date <= at) total += item.amount
    if (item.date > start - 365 * day && item.date <= start) prior += item.amount
  }
  const comparable = !fx && result.timestamp?.[0] <= start - 365 * day &&
    prior > 0 && !Object.values(result.events?.splits || {}).some(e => !e.date || e.date > start - 365 * day)
  const yieldPct = total * 100 / price
  return {
    payoutChange: comparable ? +((total / prior - 1) * 100).toFixed(2) : null,
    symbol, price, currency: meta.currency, at,
    name: String(meta.longName || meta.shortName || symbol).slice(0,120),
    exchange: String(meta.fullExchangeName || meta.exchangeName || '').slice(0,35),
    type: meta.instrumentType,
    yieldPct: !fx && full && total > 0 && yieldPct <= 50 ? +yieldPct.toFixed(2) : null
  }
}
async function market(symbol) {
  if (!symbolPattern.test(symbol)) throw Error('Invalid symbol')
  const url = 'https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(symbol)
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url + '?interval=1d&range=5y&events=div%2Csplits', {
        redirect:'error', signal:AbortSignal.timeout(4800),
        headers:{'User-Agent':'Mozilla/5.0 (compatible; Tally local market reader)'}
      })
      if (response.status >= 400 && response.status < 500) break
      if (!response.ok) throw Error('Quote unavailable')
      return parseQuote(symbol, await response.json())
    } catch (err) {
      if (attempt) throw err
      await new Promise(resolve => setTimeout(resolve, 400))
    }
  }
  throw Error('Quote unavailable')
}
function createServer(load = market) {
  const cache = new Map()
  let requests = 0, since = Date.now()
  return http.createServer(async (req,res) => {
    const send = (code, data) => {
      res.writeHead(code, {'Content-Type':'application/json','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff'})
      res.end(JSON.stringify(data))
    }
    if (req.headers.host !== '127.0.0.1:' + req.socket.localPort ||
        req.headers.origin !== 'null' || req.url !== '/quote') return send(403,{})
    res.setHeader('Access-Control-Allow-Origin','null')
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods','POST')
      res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Tally-Quote')
      res.setHeader('Access-Control-Allow-Private-Network','true')
      return send(204,{})
    }
    if (req.method !== 'POST' || req.headers['x-tally-quote'] !== '1' ||
        req.headers['content-type'] !== 'application/json') return send(403,{})
    try {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 64) return send(413,{})
      }
      const data = JSON.parse(body)
      const symbol = data?.symbol
      if (typeof symbol !== 'string' || !symbolPattern.test(symbol) ||
          Object.keys(data).length !== 1) return send(400,{})
      const prior = cache.get(symbol)
      if (prior && Date.now() < prior.until) return send(200, prior.quote)
      if (Date.now() - since > 60000) {requests = 0; since = Date.now()}
      if (++requests > 100) return send(429,{})
      const quote = await load(symbol)
      if (cache.size >= 300) cache.delete(cache.keys().next().value)
      cache.set(symbol, {quote,until:Date.now()+900000})
      return send(200,quote)
    } catch { return send(502,{}) }
  })
}
module.exports = {createServer,parseQuote,market}
if (require.main === module) {
  const server = createServer()
  server.on('error', () => {console.error('Could not start the quote helper. Check whether Tally is already running.');process.exitCode=1})
  server.listen(PORT,'127.0.0.1',()=>{
    console.log('Tally quotes ready. Keep this window open for lookups. Press Control-C to stop.')
    if (process.argv.includes('--open') && process.platform === 'darwin')
      require('node:child_process').execFile('/usr/bin/open',['-a','Google Chrome',require('node:path').join(__dirname,'Tally.html')])
  })
}
