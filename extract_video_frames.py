"""
Extract frames from victor-ia-hero.mp4 to public/frames/ for HeroFrameScrub.
Uses ffmpeg to produce ~240 WebP frames at 1280px width, q=75.
"""
import subprocess
import sys
from pathlib import Path

PROJECT = Path("c:/Users/inbou/INFLUENCE-IA-AWARDS-2027")
VIDEO = PROJECT / "public" / "video" / "hero-final-victor-ia-1080p-h.mp4"
FRAMES_DIR = PROJECT / "public" / "frames"

# ffmpeg path on Windows (winget install)
FFMPEG = "C:/Users/inbou/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1-full_build/bin/ffmpeg.exe"
FFPROBE = "C:/Users/inbou/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1-full_build/bin/ffprobe.exe"


def main():
    if not VIDEO.exists():
        print(f"[ERROR] Video not found: {VIDEO}")
        print("Esperando que termine la generación Higgsfield...")
        sys.exit(1)

    # Probe duration + fps
    result = subprocess.run(
        [
            FFPROBE,
            "-v", "error",
            "-show_entries", "stream=width,height,r_frame_rate,duration",
            "-of", "default=noprint_wrappers=1",
            str(VIDEO),
        ],
        capture_output=True,
        text=True,
        timeout=30,
    )
    print("[probe]")
    print(result.stdout)

    # Clear existing frames
    if FRAMES_DIR.exists():
        for f in FRAMES_DIR.glob("frame-*.webp"):
            f.unlink()
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)

    # Extract frames at native fps · WebP q=75 · 1280px width
    # Force libwebp (single-frame), NOT libwebp_anim
    print(f"[extract] Extracting frames to {FRAMES_DIR}")
    subprocess.run(
        [
            FFMPEG,
            "-i", str(VIDEO),
            "-vf", "scale=1280:-2:flags=lanczos",
            "-c:v", "libwebp",  # explicit single-frame codec
            "-quality", "75",
            "-pix_fmt", "yuv420p",
            "-loop", "0",
            "-an",
            "-vsync", "0",
            "-y",  # overwrite
            str(FRAMES_DIR / "frame-%04d.webp"),
        ],
        check=True,
        timeout=240,
    )

    frames = sorted(FRAMES_DIR.glob("frame-*.webp"))
    total_size = sum(f.stat().st_size for f in frames) / 1024 / 1024
    print(f"[extract] Done · {len(frames)} frames · {total_size:.1f} MB total")
    print(f"[extract] First: {frames[0].name}")
    print(f"[extract] Last:  {frames[-1].name}")

    # Generate manifest.json
    import json
    manifest = {
        "video": "/video/victor-ia-hero.mp4",
        "frame_count": len(frames),
        "frame_pattern": "/frames/frame-{n:0004}.webp",
        "format": "webp",
        "width": 1280,
        "first_frame": "/frames/" + frames[0].name,
        "last_frame": "/frames/" + frames[-1].name,
    }
    (FRAMES_DIR / "manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )
    print(f"[manifest] Wrote {FRAMES_DIR / 'manifest.json'}")


if __name__ == "__main__":
    main()
