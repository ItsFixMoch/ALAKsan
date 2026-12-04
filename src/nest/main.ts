import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { env } from './lib/env'

/**
 * Local standalone debug server only. In deployment Nest is served through
 * `src/pages/api/[...path].ts` (one Vercel project).
 *
 *   npx ts-node src/nest/main.ts   ->   http://localhost:4000/api/health
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bodyParser: true, logger: ['error', 'warn', 'log'] })
  app.setGlobalPrefix('api')
  app.enableShutdownHooks()

  const port = Number(process.env.API_PORT ?? 4000)
  await app.listen(port)
  console.log(`[alaksan-api] standalone dev server on http://localhost:${port}/api/health`)
  console.log(`[alaksan-api] APP_URL=${env.appUrl}`)
}

void bootstrap()
