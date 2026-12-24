# Pokédex

### Usage

Start the project:

```
deno task start
```

This will watch the project directory and restart as necessary.

### Production

Build the browser scripts, then serve the built site:

```
deno task build
deno task preview
```

The server listens on port 8000 unless the `PORT` environment variable is set.
