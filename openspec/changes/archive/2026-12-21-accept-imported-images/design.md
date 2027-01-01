# Design

## Context

In a build, `ImageMetadata.src` is the public path of the hashed file, with the `base`, for example `/docs/_astro/cover.Bx3k9a.jpg`. With `build.assetsPrefix`, it is an absolute URL on the other domain. In dev, it is a `/@fs/` path with a query, and the dev server serves the source file. Astro writes the original file to the output only when code reads a field of the image. The package reads `src`, so the build writes the file.

## Goals / Non-Goals

**Goals:**

- `image={cover}` and `image={{ url: cover, alt }}` give a correct `og:image`, size and type.

**Non-Goals:**

- An imported image in the `image` option of the integration. The Astro config is not a Vite module, so it can not import an image.
- A smaller or converted copy of the image. A page that wants a 1200 × 630 px JPEG can use `getImage()` of Astro and give the result as `url`.

## Decisions

- `socialImage()` in `src/lib/page.ts` changes an imported image to a `MetadataImage` with a text `url`. All components use the result, so `og:image`, `og:image:type`, the size tags, `twitter:card` and the `Article` image agree.
- An object is an imported image when it has `src`. A `MetadataImage` has `url`, so the two forms do not mix.
- The page values win: `{ url: cover, width: 600 }` keeps 600.
- `type` maps the Astro format to the MIME type: `jpg` and `jpeg` to `image/jpeg`, `svg` to `image/svg+xml`, and the other formats to `image/<format>`.
- `url()` makes the path absolute with `site`. A path that starts with the base keeps one base. An absolute `assetsPrefix` URL stays unchanged.
- The dev head test replaces the dev `og:image` of an imported image with the built value, and a separate test checks that the dev server serves the `/@fs/` file.

## Risks / Trade-offs

- An imported SVG or AVIF image gives an `og:image` that some social sites do not show. The existing build rules `og-image-svg` and `og-image-format` report it.
