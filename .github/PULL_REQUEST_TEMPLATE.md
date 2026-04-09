## Description

<!-- Describe what this PR does. Link related issues with "Closes #123". -->

## Type of Change

- [ ] 🐛 Bug fix (non-breaking change that fixes an issue)
- [ ] ✨ New feature (non-breaking change that adds functionality)
- [ ] 💥 Breaking change (fix or feature that causes existing functionality to change)
- [ ] 📝 Documentation update
- [ ] ♻️ Refactoring (no functional changes)
- [ ] 🧪 Tests (adding or updating tests)
- [ ] 🔧 Configuration / DevOps

## Affected Module(s)

- [ ] Identity
- [ ] Entitlements
- [ ] Ecosystem
- [ ] Core / Shared
- [ ] CLI
- [ ] Studio
- [ ] Docs

## Checklist

### Required

- [ ] My code follows the [architecture rules](/.agents/rules/)
- [ ] I have run `nexora build backend` — **0 errors**
- [ ] I have run `nexora build frontend` — **0 errors**
- [ ] I have run `nexora check` or verified lint + format
- [ ] I have added/updated tests where applicable

### If Applicable

- [ ] I have run database migrations (`nexora db add-migration` + `nexora db update`)
- [ ] I have updated locale files (EN + AR parity) and run `nexora validate-locales`
- [ ] I have added new permissions to `PermissionSeeder.cs` + `permissions.ts`
- [ ] I have updated the `CHANGELOG.md`
- [ ] I have updated relevant documentation

## Screenshots / Recordings

<!-- If UI changes, add before/after screenshots or screen recordings. -->

## Testing

<!-- Describe how you tested your changes. -->

- [ ] Unit tests pass
- [ ] E2E tests pass
- [ ] Manual testing completed

## Notes for Reviewers

<!-- Any specific areas you'd like reviewers to focus on. -->
