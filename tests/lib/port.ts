import { createServer, type Server } from "node:net"

/** The default port of the Astro dev server. */
const DEFAULT_PORT = 4321

/**
 * Starts a server on a port. Returns undefined when the port is not free.
 */
function listen(port: number): Promise<Server | undefined> {
  return new Promise((resolve) => {
    const server = createServer()
    server.once("error", () => resolve(undefined))
    server.listen(port, () => resolve(server))
  })
}

/**
 * Starts servers on the first free ports from a port upward.
 *
 * @param port - The first port to try.
 * @param count - The number of servers.
 */
async function listenFrom(
  port: number,
  count: number
): Promise<{ port: number; server: Server }[]> {
  if (count === 0) return []
  const server = await listen(port)
  const next = await listenFrom(port + 1, server ? count - 1 : count)
  return server ? [{ port, server }, ...next] : next
}

/**
 * Returns free TCP ports and keeps them in `process.env[name]`: the default port of Astro,
 * and the next free ports after it. Playwright loads the configuration again in each worker,
 * and the workers then read the same ports from the environment. All servers listen before
 * the first one closes, so the ports are different.
 *
 * @param name - The name of the environment variable that keeps the ports.
 * @param count - The number of ports.
 */
export async function freePorts(name: string, count: number): Promise<number[]> {
  const existing = process.env[name]

  if (existing) {
    return existing.split(",").map(Number)
  }

  const opened = await listenFrom(DEFAULT_PORT, count)
  await Promise.all(opened.map((entry) => new Promise((resolve) => entry.server.close(resolve))))
  const ports = opened.map((entry) => {
    return entry.port
  })

  process.env[name] = ports.join(",")
  return ports
}

/**
 * Returns a free TCP port and keeps it in `process.env[name]`.
 *
 * @param name - The name of the environment variable that keeps the port.
 */
export async function freePort(name: string): Promise<number> {
  const [port] = await freePorts(name, 1)
  return port
}
