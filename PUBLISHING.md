# Publishing react-coachmark to npm

This guide covers publishing the react-coachmark library to npm.

## Pre-Publishing Checklist

- [ ] All tests pass: `npm run test:run`
- [ ] Build succeeds: `npm run build`
- [ ] No linting errors: `npm run lint`
- [ ] Version updated in `package.json`
- [ ] CHANGELOG updated with changes
- [ ] README is current
- [ ] Git is clean: `git status`

## Version Management

Use semantic versioning (MAJOR.MINOR.PATCH):

```
0.1.0  → 0.2.0  (minor: new features)
0.1.0  → 0.1.1  (patch: bug fixes)
0.1.0  → 1.0.0  (major: breaking changes)
```

Update `package.json`:

```json
{
  "version": "0.2.0"
}
```

## Publishing Steps

### 1. Setup npm Account

If you don't have an npm account:

```bash
npm adduser
```

Or login if you already have one:

```bash
npm login
```

Verify you're logged in:

```bash
npm whoami
```

### 2. Prepare Release

```bash
# Build distribution
npm run build

# Run all checks
npm run test:run
npm run lint

# Check what will be published
npm pack --dry-run
```

### 3. Publish to npm

```bash
# Publish to npm registry (requires 2FA if enabled)
npm publish

# Or publish with OTP (One-Time Password)
npm publish --otp=123456
```

### 4. Verify Published Package

```bash
# Check on npm website
# https://www.npmjs.com/package/react-coachmark

# Or check via npm CLI
npm info react-coachmark
npm view react-coachmark
```

### 5. Tag Git Release

```bash
# Create git tag
git tag v0.2.0

# Push tag to GitHub
git push origin v0.2.0

# Or push all tags
git push origin --tags
```

## Pre-release Versions

For alpha, beta, or RC versions:

```bash
npm publish --tag beta

# Or in package.json
{
  "version": "0.2.0-beta.1"
}

npm publish
```

Install pre-release:

```bash
npm install react-coachmark@beta
npm install react-coachmark@next
npm install react-coachmark@0.2.0-beta.1
```

## Troubleshooting

### "npm ERR! You must sign in to publish"

```bash
npm login
npm publish
```

### "npm ERR! 403 Forbidden"

- Check you're logged in: `npm whoami`
- Check you own the package
- Check for duplicate/typo in package name

### "npm ERR! need a version field"

```bash
# Update package.json
{
  "version": "0.2.0"
}
```

### "npm ERR! 402 Payment Required"

You may have exceeded free tier limits. Check npm settings.

### "npm WARN"s about files

Check `.npmignore` to exclude unnecessary files.

## Post-Publishing

1. **Update GitHub Release**
   ```bash
   git release create v0.2.0 --notes "## Changes..."
   ```

2. **Announce Release**
   - Post on Twitter/social media
   - Update documentation
   - Send announcement to users

3. **Monitor Issues**
   - Watch for bug reports
   - Help users with questions
   - Plan next release

## Unpublishing (if needed)

**Warning:** Only unpublish for serious issues. Prefer patch versions instead.

```bash
# Unpublish a specific version
npm unpublish react-coachmark@0.2.0 --force

# Unpublish entire package (only first 72 hours)
npm unpublish react-coachmark --force
```

## Two-Factor Authentication (2FA)

For security, enable 2FA on npm:

1. Login at npmjs.com
2. Go to Account Settings → Security
3. Enable Two-Factor Authentication
4. Save recovery codes safely

Publishing with 2FA:

```bash
npm publish --otp 123456
# 123456 is the 6-digit code from your 2FA app
```

## Automated Publishing (CI/CD)

Example GitHub Actions workflow:

```yaml
name: Publish to npm

on:
  push:
    tags:
      - 'v*'

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run test:run

      - name: Build
        run: npm run build

      - name: Publish to npm
        run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

### Setup GitHub Actions

1. Generate NPM_TOKEN at npmjs.com (Account → Tokens → Automation)
2. Add to GitHub repository secrets (Settings → Secrets)
3. Create `.github/workflows/publish.yml` with above workflow
4. Push tags to trigger automatic publish: `git push origin v0.2.0`

## Publishing Best Practices

✅ **Do:**
- Test thoroughly before publishing
- Use semantic versioning
- Write clear CHANGELOG entries
- Keep version in sync with git tags
- Document breaking changes
- Update README before publishing
- Monitor package analytics

❌ **Don't:**
- Publish without testing
- Skip version increments
- Publish frequently (batch changes)
- Forget to update documentation
- Ignore user bug reports
- Change public APIs without major version

## Resources

- [npm Publishing Guide](https://docs.npmjs.com/cli/v8/commands/npm-publish)
- [Semantic Versioning](https://semver.org/)
- [npm 2FA Setup](https://docs.npmjs.com/configuring-two-factor-authentication)
- [npm Tokens](https://docs.npmjs.com/creating-and-viewing-authentication-tokens)

## Quick Publish Command

Once everything is ready:

```bash
# Build, test, and publish
npm run build && npm run test:run && npm publish
```

## Success! 🎉

Your package is now published to npm. Users can install it:

```bash
npm install react-coachmark
```

Thank you for contributing to the open source community!
