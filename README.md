# Albert.nz

Dev server:

```
pnpm dev
```

Build

```
pnpm build
```

## Migrating posts from old site

Copy folder from `/content/[slug]` of old repo to `/src/content/[slug]` in this repo

Replace standard images:

```re
^!\[([^\]]*)\]\(([^)]+)\)$
```

with

```mdx
import url from "$2";

<BlogImage src={url} alt="$1" />
```

`date` -> `pubDate`
