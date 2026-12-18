import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const dynamic = 'force-static'

/**
 * GET /favicon.ico — legacy browsers request this path unprompted. Serves the
 * generated multi-size ICO (16, 32 and 48) from one source: public/icons.
 * The vector mark is app/icon.svg; both are generated from the approved Gateway
 * geometry, never from a second drawing.
 */
export async function GET() {
  const ico = await readFile(join(process.cwd(), 'public', 'icons', 'favicon.ico'))
  return new Response(ico, {
    headers: {
      'content-type': 'image/x-icon',
      'cache-control': 'public, max-age=86400',
    },
  })
}
