import type { TestProject } from "vitest/node"

import { buildFixtures, FIXTURE_NAMES, startDevServer } from "./fixtures.ts"
import { freePorts } from "./port.ts"

declare module "vitest" {
  export interface ProvidedContext {
    /** The URL of the dev server of each fixture, e.g. `{ config: "http://localhost:51234" }`. */
    devServers: Record<string, string>
  }
}

/**
 * The global setup of the build tests. Builds the fixtures that changed, then starts one dev
 * server for each fixture. The teardown stops the servers.
 */
export default async function setup(project: TestProject): Promise<() => void> {
  await buildFixtures()

  const ports = await freePorts("ASTRO_METADATA_DEV_PORTS", FIXTURE_NAMES.length)
  const results = await Promise.allSettled(
    FIXTURE_NAMES.map((fixture, index) => {
      return startDevServer(fixture, ports[index])
    })
  )
  const servers = results.flatMap((result) => {
    return result.status === "fulfilled" ? [result.value] : []
  })
  const stopAll = (): void => {
    for (const server of servers) server.stop()
  }

  const failure = results.find((result) => {
    return result.status === "rejected"
  })
  if (failure) {
    stopAll()
    throw failure.reason
  }

  project.provide(
    "devServers",
    Object.fromEntries(
      servers.map((server, index) => {
        return [FIXTURE_NAMES[index], server.url]
      })
    )
  )
  return stopAll
}
