# Task 10B — Upload and video thumbnails

## What was built
- `.github/workflows/upload-youtube.yml`: Manual `workflow_dispatch` workflow using GitHub Secrets only, uploading rendered artifacts as `private`.
- `scripts/youtube_upload.py`: YouTube Data API v3 uploader defaulting to `privacy=private`.
- `src/quiz/thumbs/Thumb.tsx` & `register.tsx`: `EpisodeThumb` built from real quiz kit components (`EpisodeThumb-Sample` still). `src/thumbnail` is untouched.
