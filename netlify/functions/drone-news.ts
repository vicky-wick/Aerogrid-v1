// Netlify function: GET /api/drone-news (see public/_redirects)
import { getDroneNews } from '../../server/droneNews'

export default async () => {
  const data = await getDroneNews()
  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=900' },
  })
}
