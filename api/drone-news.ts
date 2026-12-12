// Vercel serverless function: GET /api/drone-news
import { getDroneNews } from '../server/droneNews'

export default async function handler(_req: unknown, res: any) {
  const data = await getDroneNews()
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600')
  res.status(200).send(JSON.stringify(data))
}
