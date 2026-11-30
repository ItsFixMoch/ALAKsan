import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { ExpressAdapter } from '@nestjs/platform-express'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { AppModule } from './app.module'

/** Express app signature, typed against the raw Node request/response Next passes. */
export type NestHttpHandler = (
  req: IncomingMessage,
  res: ServerResponse,
  next?: (error?: unknown) => void,
) => void

let handler: NestHttpHandler | undefined
let booting: Promise<NestHttpHandler> | undefined

/**
 * Boots Nest once per serverless instance and returns the Express handler.
 *
 * Used by `apps/web/src/pages/api/[...path].ts` with `bodyParser: false`, so
 * Nest receives the raw Node request. The global prefix is `/api` because Next
 * forwards the request URL unchanged.
 */
export async function getNestServer(): Promise<NestHttpHandler> {
  if (handler) return handler
  if (!booting) {
    booting = (async () => {
      const adapter = new ExpressAdapter()
      const app = await NestFactory.create(AppModule, adapter, {
        bodyParser: false,
        logger: ['error', 'warn', 'log'],
      })
      // Next forwards the full path (/api/health), so Nest mounts under /api.
      app.setGlobalPrefix('api')
      await app.init()
      handler = adapter.getInstance() as unknown as NestHttpHandler
      return handler
    })()
  }
  return booting
}

/** Test helper: drop the cached handler (used by tests only). */
export function resetNestServerForTests(): void {
  handler = undefined
  booting = undefined
}
