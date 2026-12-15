import { inject } from "vitest"

import type { FixtureName } from "./fixtures.ts"

/**
 * Sends a request to the dev server of a fixture, which the global setup started.
 *
 * @param path - The URL path with the base, e.g. "/docs/favicon.ico".
 */
export function fetchDev(
  fixture: FixtureName,
  path: string,
  init?: RequestInit
): Promise<Response> {
  return fetch(new URL(path, inject("devServers")[fixture]), init)
}
