# Contributing to react-coachmark

We welcome contributions! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow

## Getting Started

### 1. Fork and Clone

```bash
git clone https://github.com/yourusername/react-coachmark.git
cd react-coachmark
npm install
```

### 2. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/issue-number
```

### 3. Make Your Changes

Follow the code style:
- Use TypeScript for new code
- Keep functions small and focused
- Write descriptive commit messages

### 4. Test Your Changes

```bash
npm run test:run          # Run tests
npm run build             # Build distribution
npm run lint              # Check code quality
```

### 5. Submit a Pull Request

- Describe what your PR does
- Link related issues
- Include before/after for bug fixes
- Ensure all tests pass

## Development Workflow

### Building

```bash
npm run build             # Build for distribution
npm run dev               # Watch mode during development
```

### Testing

```bash
npm test                  # Interactive watch mode
npm run test:run          # Single run
npm run test:run -- --coverage  # With coverage
```

## Code Structure

```
src/
├── types/
│   └── index.ts             # All TypeScript interfaces
├── adapters/
│   └── defaults.ts          # Default logger, no-op analytics
├── context/
│   └── coachmark/
│       ├── CoachmarkContext.tsx    # Main provider
│       ├── CoachmarkUtils.ts       # Utility functions
│       ├── constants.ts            # Constants and presets
│       ├── action/                 # Action handlers (click, input, etc.)
│       ├── handlers/               # Event handlers
│       └── hooks/                  # React hooks
└── __tests__/                      # Test files
```

## Adding Features

### 1. New Action Type

Create a file in `src/context/coachmark/action/`:

```tsx
// myNewAction.ts
import { type ActionResult } from "../handlers/actionHandlers";

export const handleMyAction = async (
  config: Record<string, unknown>,
  driver: any,
  stepElement: Element,
  nextElementValidation: any
): Promise<ActionResult> => {
  // Implementation
  return { success: true };
};
```

Add to action handler switch:

```tsx
// handlers/actionHandlers.ts
case "my_action":
  return await handleMyAction(
    actionConfig,
    driver,
    stepElement,
    nextElementValidation
  );
```

### 2. New Hook

Create in `src/context/coachmark/hooks/`:

```tsx
// useMyHook.ts
import { useCallback } from "react";

export const useMyHook = () => {
  const myFunction = useCallback(() => {
    // Implementation
  }, []);

  return { myFunction };
};
```

Add to exports in `src/index.ts`.

### 3. New Type

Add to `src/types/index.ts`:

```tsx
export interface MyNewType {
  id: string;
  name: string;
  // ...
}
```

### 4. Tests

Always add tests in `src/__tests__/`:

```tsx
import { describe, it, expect } from "vitest";
import { myFunction } from "../myFunction";

describe("myFunction", () => {
  it("should do something", () => {
    expect(myFunction()).toBe(expected);
  });
});
```

## Commit Message Guidelines

```
type(scope): description

- Use lowercase
- Max 50 characters for subject
- Be descriptive and specific
- Link issues if applicable

Types:
- feat: new feature
- fix: bug fix
- docs: documentation
- test: test addition/update
- refactor: code refactoring
- chore: build, dependencies, etc.

Example:
feat(actions): add scroll-to-element action

- Implements scrolling to element before highlighting
- Adds timeout configuration option
- Includes unit tests

Fixes #123
```

## Documentation

- Update `README.md` for user-facing changes
- Update `TEST_SUMMARY.md` when adding tests
- Add JSDoc comments for public functions
- Keep examples up-to-date

## Performance Considerations

- Minimize re-renders in components
- Use memoization for expensive computations
- Batch DOM operations
- Clean up timers and listeners properly

## Browser Compatibility

Ensure features work on:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Use `@babel/preset-env` targeting as specified in `tsconfig.json`.

## Questions?

- Open an issue for bugs
- Start a discussion for questions
- Check existing issues first

Thank you for contributing! 🙏
