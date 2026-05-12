Place screenshot images and optional sidecar notes here.

Supported inputs:
- `.png`, `.jpg`, `.jpeg`, `.webp`
- `.md`, `.txt`
- `.json`

For image-only files, the normalizer infers the feature area from the filename.
For richer normalization, add a JSON metadata file with fields such as:

```json
{
  "name": "forms-submit-flow",
  "area": "forms",
  "description": "Form page should accept valid user details.",
  "expectedText": "Forms Testing"
}
```
