import { getConfig } from "./config.ts"

/** A verification meta tag. */
export type VerificationTag = {
  /** The name of the meta tag, for example "google-site-verification". */
  name: string
  /** The verification code. */
  content: string
}

/** The search engines of the `verification` option, and the names of their meta tags. */
const ENGINES = [
  ["google", "google-site-verification"],
  ["bing", "msvalidate.01"],
  ["yandex", "yandex-verification"],
] as const

/**
 * The verification meta tags of the site, from the `verification` option.
 */
export const Verification = {
  /**
   * Returns the meta tags of the `verification` option: one tag for each code.
   *
   * @example Verification.tags() // [{ name: "google-site-verification", content: "1a2b3c" }]
   */
  tags(): VerificationTag[] {
    const verification = getConfig().verification ?? {}
    const codes = [
      ...ENGINES.map(([engine, name]) => {
        return [name, verification[engine]] as const
      }),
      ...Object.entries(verification.other ?? {}),
    ]
    return codes.flatMap(([name, code]) => {
      if (code === undefined) return []
      return [code].flat().map((content) => {
        return { name, content }
      })
    })
  },
}
