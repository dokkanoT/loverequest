import { handle } from '@hono/vercel'
import { app } from '@/server/app'

const handleRequest = handle(app)

export const GET = handleRequest
export const POST = handleRequest
export const PUT = handleRequest
export const PATCH = handleRequest
export const DELETE = handleRequest
