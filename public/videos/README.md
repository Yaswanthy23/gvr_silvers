# Optional Pre-Rendered 3D Commercial Intro Video

To replace the built-in real-time Three.js 3D showroom intro with a photorealistic
Blender Cycles / CGI film-rendered commercial video:

1. Place your optimised H.264 MP4 video (1080p, muted, 3–4s, target <= 4–8 MB) here
   or upload it to AWS S3 (`site/hero/video/gvr-intro.mp4`).
2. Set `NEXT_PUBLIC_INTRO_VIDEO_URL` in `.env.local` / AWS Amplify Hosting environment
   variables (e.g. `https://<bucket>.s3.<region>.amazonaws.com/site/hero/video/gvr-intro.mp4`
   or `/videos/gvr-intro.mp4`).

When `NEXT_PUBLIC_INTRO_VIDEO_URL` is set, `CinematicIntro` plays that video full-screen
with smooth crossfade straight into the existing GVR Gold & Silver homepage.
