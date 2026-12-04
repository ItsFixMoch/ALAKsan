import type { NextApiRequest, NextApiResponse } from 'next'
import { getNestServer } from '@/nest/server'

/**
 * Single entry point for the Nest API inside the one Vercel project.
 * `bodyParser: false` is required so Nest receives the raw body (context.md 4.12).
 */
export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse): Promise<void> {
  const server = await getNestServer()
  server(req, res)
}
