import type { RuntimeConfig } from "../../../src/lib/config.ts"

/**
 * Sets the config, the same as the integration does with Vite's `define`.
 */
export function setConfig(config: RuntimeConfig): void {
  Reflect.set(globalThis, "__ASTRO_METADATA__", config)
}

/**
 * Removes the config, the same as a project without the integration.
 */
export function clearConfig(): void {
  Reflect.deleteProperty(globalThis, "__ASTRO_METADATA__")
}
