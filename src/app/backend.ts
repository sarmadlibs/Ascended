import type { BackendPayloads } from './models'

/**
 * The backend path and payload boundary supplied for Ascended.
 * Transport is intentionally not implemented until the missing integration
 * spec defines methods, authentication, response envelopes, and errors.
 */
export type AscendedEndpoint = keyof BackendPayloads
export type PayloadFor<T extends AscendedEndpoint> = BackendPayloads[T]

export const backendPaths = {
  profile: '/profile',
  program: '/program',
  logs: '/logs',
} as const satisfies Record<string, AscendedEndpoint>
