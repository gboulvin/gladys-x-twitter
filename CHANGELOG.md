# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-10

### Added

- Scene action **Publish a post on X** (text, optional image from an https URL) and **Delete a post on X**, through the X API v2 with OAuth 1.0a.
- Scene trigger **X credentials rejected**, and a dashboard widget showing the connection, the account and the last post.
- **Test the connection** button in the Configuration screen.
- Descriptions and texts in English, French, German and Spanish; cover image.

### Removed

- The template's demo devices, weather provider, and their scene entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-x-twitter/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-x-twitter/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-x-twitter/releases/tag/v1.1.0
