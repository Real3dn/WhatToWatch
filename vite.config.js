import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { availablePlugin } from './availableCards.js'

// On Vercel, api/marks.js runs as a function. This runs the same file during `npm run dev`.
const marksApi = (mode) => ({
  name: 'marks-api',
  configureServer(server) {
    process.env = { ...loadEnv(mode, process.cwd(), ['KV_', 'UPSTASH_', 'MARKS_']), ...process.env }
    server.middlewares.use('/api/marks', async (req, res, next) => {
      try {
        const handler = (await server.ssrLoadModule('/api/marks.js'))[req.method]
        if (!handler) return res.writeHead(405).end()
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const body = req.method === 'GET' ? undefined : Buffer.concat(chunks)
        const reply = await handler(new Request('http://localhost/api/marks', { method: req.method, body }))
        res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text())
      } catch (err) {
        next(err)
      }
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    marksApi(mode),
    availablePlugin(loadEnv(mode, process.cwd(), 'VITE_')),
  ],
  server: {
    host: true,
    allowedHosts: true,
  },
}))
