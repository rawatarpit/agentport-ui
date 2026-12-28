import { isCapabilityPath } from './capability-name'

export const tokenId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
export const bearerToken = /^(?=.{16,4096}$)[A-Za-z0-9._~+/-]+=*$/
export const tokenBase = /^https:\/\/[A-Za-z0-9.-]+(:[0-9]+)?(\/[A-Za-z0-9._~-]+)*$/

export function supportsToken(path: string) {
  return isCapabilityPath(path) && /^\/[a-zA-Z0-9._~/-]*$/.test(path) && !path.includes('//')
}

export type TokenBinding = {
  id: string
  capability: string
  base_url: string
  method: string
  path: string
  created_at: string
}

export function matchesBinding(binding: TokenBinding, route: { name: string; method: string; path: string }, base: string | null) {
  return binding.capability === route.name && binding.base_url === base
    && binding.method === route.method && binding.path === route.path
}
