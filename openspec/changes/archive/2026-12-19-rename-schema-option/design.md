# Design

`publisher: false` removes the `WebSite` and the publisher, the same as `schema: false` before. The `WebSite` links to its publisher, and the package has no other source for the `WebSite` name without a site name, so the two items go together.

The name `publisher` is the schema.org name of the field, and the docs already call it the publisher.
