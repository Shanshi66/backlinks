# Hello World - TanStack Start

A clean TanStack Start project template ready for development.

## About

This is a minimal TanStack Start application with:

- **TanStack Start** - Full-stack React framework with SSR
- **TanStack Router** - File-based routing
- **Tailwind CSS** - Utility-first styling
- **TypeScript** - Type safety
- **ESLint & Prettier** - Code quality tools
- **Vitest** - Testing framework

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run the development server:

```bash
pnpm start
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Available Scripts

### Development

- `pnpm start` - Start development server
- `pnpm dev` - Alternative development server command

### Building

- `pnpm build` - Build for production
- `pnpm preview` - Preview production build

### Testing

- `pnpm test` - Run tests with Vitest

### Code Quality

- `pnpm lint` - Lint code with ESLint
- `pnpm format` - Format code with Prettier
- `pnpm check` - Run both linting and formatting checks

## Project Structure

```
src/
├── routes/          # File-based routes
│   ├── __root.tsx   # Root layout
│   └── index.tsx    # Home page
├── components/      # React components
│   └── Header.tsx   # Navigation header
└── styles.css       # Global styles (Tailwind)
```

## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes/`.

To add a new route, create a new file in the `src/routes/` directory. TanStack will automatically generate the route configuration.

### Adding Links

Import the `Link` component:

```tsx
import { Link } from '@tanstack/react-router'
```

Use it in your JSX:

```tsx
<Link to="/about">About</Link>
```

More information: [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent)

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) v4 for styling. The configuration supports:

- Dark mode
- Gradient utilities
- Custom animations
- Responsive design

Global styles are in `src/styles.css`.

## Deployment

This project is configured to deploy to **Cloudflare Workers** using Wrangler. Configuration is in `wrangler.jsonc`.

To deploy:

```bash
pnpm run deploy
```

## Learn More

- [TanStack Start Documentation](https://tanstack.com/start)
- [TanStack Router Documentation](https://tanstack.com/router)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers)

## License

MIT
