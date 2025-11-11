# Contributing to Sewa Venue

Thank you for your interest in contributing to Sewa Venue! This document provides guidelines and instructions for contributing to the project.

## 📋 Code of Conduct

- Be respectful and professional in all interactions
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Report any violations to the maintainers

## 🚀 Getting Started

### 1. Fork and Clone

```bash
# Fork the repository on GitHub
# Clone your fork
git clone https://github.com/YOUR_USERNAME/sewa-venue.git
cd sewa-venue

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/sewa-venue.git
```

### 2. Set Up Development Environment

```bash
# Install dependencies
pnpm install

# Create environment file
cp .env.example .env

# Configure database connection in .env
# Then run migrations
pnpm db:migrate

# Start development server
pnpm dev
```

### 3. Create Feature Branch

```bash
# Update main branch
git fetch upstream
git checkout main
git merge upstream/main

# Create feature branch
git checkout -b feature/your-feature-name
```

## 📝 Commit Guidelines

### Commit Message Format

```
<type>: <subject>

<body>

<footer>
```

### Type

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, semicolons, etc.)
- **refactor**: Code refactoring without feature changes
- **perf**: Performance improvements
- **test**: Adding or updating tests
- **chore**: Maintenance tasks

### Subject

- Use imperative mood ("add" not "added")
- Don't capitalize first letter
- No period at the end
- Limit to 50 characters

### Examples

```
feat: add image carousel to landing page
fix: prevent double booking on same time slot
docs: update installation instructions
test: add booking validation tests
```

## 🎯 Types of Contributions

### Bug Reports

1. **Check existing issues** to avoid duplicates
2. **Use descriptive title** that explains the problem
3. **Provide reproduction steps**
4. **Include error messages and logs**
5. **Specify your environment** (OS, Node version, browser)

### Feature Requests

1. **Describe the feature** clearly
2. **Explain the use case** and benefits
3. **Provide examples** if applicable
4. **Consider alternatives** and tradeoffs

### Code Contributions

1. **Discuss major changes** in an issue first
2. **Follow the code style** of the project
3. **Add tests** for new features
4. **Update documentation** as needed
5. **Keep changes focused** on a single concern

## 💻 Development Workflow

### Code Style

- **TypeScript**: Use strict mode with type annotations
- **React**: Use functional components and hooks
- **Tailwind CSS**: Use utility-first approach
- **File Structure**: Keep related files close together

### Testing

```bash
# Run tests
pnpm test

# Watch mode
pnpm test --watch

# Generate coverage
pnpm test -- --coverage
```

Add tests for:
- New features
- Bug fixes
- Complex business logic
- Edge cases

### Database Changes

```bash
# Modify schema.ts
# Then generate migration
pnpm db:generate

# Name your migration descriptively
# Then run it
pnpm db:migrate
```

## 📋 Pull Request Process

### Before Creating PR

1. Ensure your branch is up to date:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. Run tests locally:
   ```bash
   pnpm test
   pnpm build
   ```

3. Update documentation if needed

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues
Fixes #(issue number)

## Changes
- Change 1
- Change 2

## Testing
How to test these changes

## Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No breaking changes
- [ ] Code follows project style
```

### PR Title Format

```
[type]: description

Examples:
[feat]: add email notifications for bookings
[fix]: resolve double booking issue
[docs]: update API documentation
```

## 🔍 Code Review

### What to Expect

- Constructive feedback on code quality
- Suggestions for improvements
- Questions about implementation choices
- Requests for additional tests

### Responding to Reviews

- Thank reviewers for their time
- Explain your reasoning if needed
- Make requested changes promptly
- Ask for clarification if confused

## 📦 Release Process

Releases follow semantic versioning:

- **Major (X.0.0)**: Breaking changes
- **Minor (0.X.0)**: New features (backward compatible)
- **Patch (0.0.X)**: Bug fixes

## 🛠 Common Tasks

### Adding a New Route

```tsx
// src/routes/new-feature.tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/new-feature')({
  component: NewFeature,
})

function NewFeature() {
  return <div>New Feature</div>
}
```

### Adding a Server Function

```tsx
// src/server/new-feature.server.ts
import { createServerFn } from '@tanstack/react-start'

export const fetchNewData = createServerFn({ method: 'GET' })
  .handler(async () => {
    // Implementation
  })
```

### Adding a Component

```tsx
// src/components/NewComponent.tsx
export function NewComponent() {
  return <div>Component Content</div>
}

export default NewComponent
```

## 📚 Resources

- [TanStack Documentation](https://tanstack.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## ❓ Questions?

- Open a GitHub Discussion
- Check existing issues
- Review documentation
- Ask in the community

## 🙏 Thank You

Your contributions make Sewa Venue better for everyone. We appreciate your time and effort!

---

**Happy Contributing! 🎉**
