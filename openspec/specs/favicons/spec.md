# favicons Specification

## Purpose

The `favicon` option generates all favicon files from one source image with sharp, and the `<Favicon>` part links them. The files are prerendered routes, so dev and the build serve the same files.

## Requirements

### Requirement: Source checks at start-up

At `astro:config:setup`, the integration SHALL throw when the source file does not exist, and when sharp is not installed. It SHALL find sharp first as the optional dependency of Astro, then in the project. It SHALL warn for a source that is not square, for a PNG, WebP or JPEG source smaller than 512 px, and for an SVG source without a `viewBox`.

#### Scenario: Missing source

- **WHEN** `favicon.source` points to a file that does not exist
- **THEN** the integration throws `Favicon source not found`

#### Scenario: No sharp

- **WHEN** neither Astro nor the project can resolve sharp
- **THEN** the integration throws an error that tells the user to install sharp

#### Scenario: SVG without a viewBox

- **WHEN** the SVG source has no `viewBox`
- **THEN** the integration logs a warning

### Requirement: Default files

Without `favicon.files`, the integration SHALL generate `/favicon.ico` (16 and 32 px), `/apple-touch-icon.png` (180 px), `/favicon-192.png` and `/favicon-512.png`. An SVG source SHALL also give `/favicon.svg`.

#### Scenario: SVG source

- **WHEN** the source is an SVG file
- **THEN** the default files include `/favicon.svg`

#### Scenario: No small PNG files

- **WHEN** the config has `favicon` without `files`
- **THEN** the build has no `/favicon-16.png` and no `/favicon-32.png`

### Requirement: Custom file list

`favicon.files` SHALL replace the default files. The format SHALL come from the extension. `.ico` and `.svg` files SHALL get an icon link. `apple-touch-icon*.png` SHALL get the Apple link. Other PNG files under 192 px SHALL get an icon link, and PNG files of 192 px or larger SHALL go into the web app manifest.

#### Scenario: Large PNG goes into the manifest

- **WHEN** the list has `{ path: "/favicon-256.png", size: 256 }`
- **THEN** the file has the use `manifest` and gets no link tag

### Requirement: File list validation

The integration SHALL throw for a path without a leading `/` and for a duplicate path. It SHALL throw for an SVG file without an SVG source or with a size, and for an ICO file with both `size` and `sizes` or with sizes outside 1 to 256. It SHALL throw for a PNG file with `sizes` or without a `size` from 1 to 4096, and for other extensions.

#### Scenario: Path without a slash

- **WHEN** the list has `{ path: "favicon.png", size: 32 }`
- **THEN** the integration throws an error that the path must start with `/`

### Requirement: Generated files

Each file SHALL be a prerendered route. A PNG file SHALL show the source in a square with transparent space. The Apple icon SHALL show the source at 80 % of its size on the `background` color, with the default `#ffffff`. An ICO file SHALL contain one PNG image for each size. The SVG file SHALL be the source unchanged. A path that is not in the list SHALL get a 404 response.

#### Scenario: ICO file

- **WHEN** a client loads `/favicon.ico` with the default files
- **THEN** the file contains a 16 px and a 32 px image

#### Scenario: Apple icon

- **WHEN** a client loads `/apple-touch-icon.png`
- **THEN** the image is 180 × 180 px with the background color in the corners

### Requirement: Favicon link tags

The `<Favicon>` part SHALL link the files in this order: the ICO file, the PNG icon files by size, the SVG file, then the Apple icon. Each href SHALL have the base and a `?v=` query with a short hash of the source. ICO and PNG links SHALL have `sizes` with the largest size. Manifest PNG files SHALL get no link.

#### Scenario: Hash in the URLs

- **WHEN** the favicon option is set
- **THEN** each favicon link href ends with `?v=` and eight hexadecimal characters

### Requirement: Files in public replace generated files

When `public/` contains a file with the path of a generated file, the integration SHALL warn that the public file replaces the generated file.

#### Scenario: Conflict with public

- **WHEN** `public/favicon.ico` exists and the favicon option generates `/favicon.ico`
- **THEN** the integration logs a warning that names `public/favicon.ico`
