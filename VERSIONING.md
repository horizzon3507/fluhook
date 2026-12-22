# Versioning

Starting with `2.0`, fluhook uses Hory Simple `MAJOR.MINOR` for Web. Use the public version for Git tags and [changelog](./CHANGELOG.md) headings. Web is the only surface, so omit the mixed-release marker and surface sections.

| Release | Public version | npm manifest and lockfile |
| --- | --- | --- |
| Stable | `2.0` | `2.0.0` |
| Silent fix | `2.0` | `2.0.1` |
| Alpha | `2.1-alpha` | `2.1.0-alpha` |
| Beta | `2.1-beta` | `2.1.0-beta` |
| Next stable release | `2.1` | `2.1.0` |

Increase the major number for a rewrite or major breaking change. Increase the minor number for announced features and improvements. Use no prefix and no suffix for stable versions.

For small fixes, increment only the patch number in `package.json` and the root package entries in `package-lock.json`. Skip the public tag and announcement. Include the fixes in the next announced release.

For each announcement, prepend `## X.Y · DD/MM/YYYY` below the changelog details block. Include any pre-release suffix before the date separator. Summarize the Web release and list the changes. Keep previously published tags and historical patch entries intact.
