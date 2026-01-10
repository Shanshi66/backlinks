# Base Context

## Development Workflow

always use pnpm, not npm.

```sh

# 1. make changes

# 2. type check
pnpm run check

# 3. run tests
pnpm run test

# 4. lint
pnpm run lint
```

## Database Schema Changes Workflow

```sh

# 1. make changes

# 2. generate migrations
pnpm run db:generate
```

## Other

- `.chat` should be added to git
