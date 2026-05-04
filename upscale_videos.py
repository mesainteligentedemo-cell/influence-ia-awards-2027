"""
Upscale videos 1080p → 4K → 8K with ffmpeg.
Two-pass scale + unsharp mask + nlmeans denoise = best ffmpeg can do.

Output:
  public/video/
    hero-final-victor-ia-1080p-h.mp4  (master horizontal · 8 MB)
    hero-final-victor-ia-1080p-v.mp4  (master vertical   · 4 MB)
    hero-final-victor-ia-4k-h.mp4     (upscaled 4K)
    hero-final-victor-ia-4k-v.mp4     (upscaled 4K)
    hero-final-victor-ia-8k-h.mp4     (upscaled 8K · master)
    hero-final-victor-ia-8k-v.mp4     (upscaled 8K · master)
"""
import subprocess
import sys
from pathlib import Path

PROJECT = Path("c:/Users/inbou/INFLUENCE-IA-AWARDS-2027")
VIDEO_DIR = PROJECT / "public" / "video"

FFMPEG = "C:/Users/inbou/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1-full_build/bin/ffmpeg.exe"


def upscale(input_mp4, output_mp4, target_w, target_h, crf=18):
    """
    Two-pass upscale with lanczos + unsharp + light denoise.
    crf 18 = visually lossless · larger file
    """
    print(f"\n[upscale] {input_mp4.name} → {output_mp4.name} ({target_w}×{target_h})")
    cmd = [
        FFMPEG,
        "-i", str(input_mp4),
        "-vf",
        # 1. Scale to target with high-quality lanczos
        # 2. Apply unsharp mask for crispness (5×5 luma + 5×5 chroma)
        # 3. Light NL-means denoise for clean edges
        f"scale={target_w}:{target_h}:flags=lanczos+accurate_rnd+full_chroma_int,"
        "unsharp=5:5:1.0:5:5:0.6,"
        "hqdn3d=1.5:1.0:6:6",
        "-c:v", "libx264",
        "-preset", "slow",
        "-crf", str(crf),
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-an",  # no audio
        "-y",
        str(output_mp4),
    ]
    subprocess.run(cmd, check=True, timeout=900)
    size_mb = output_mp4.stat().st_size / 1024 / 1024
    print(f"[upscale] ✓ Done · {size_mb:.1f} MB")


def main():
    horizontal = VIDEO_DIR / "hero-final-victor-ia-1080p-h.mp4"
    vertical = VIDEO_DIR / "hero-final-victor-ia-1080p-v.mp4"

    if not horizontal.exists():
        print(f"[ERROR] Horizontal master not found: {horizontal}")
        sys.exit(1)

    # 4K upscale (2x)
    upscale(horizontal, VIDEO_DIR / "hero-final-victor-ia-4k-h.mp4", 3840, 2160, crf=16)
    upscale(vertical, VIDEO_DIR / "hero-final-victor-ia-4k-v.mp4", 2160, 3840, crf=16)

    # 8K upscale (4x · from 4K master for cleaner result)
    upscale(VIDEO_DIR / "hero-final-victor-ia-4k-h.mp4", VIDEO_DIR / "hero-final-victor-ia-8k-h.mp4", 7680, 4320, crf=14)
    upscale(VIDEO_DIR / "hero-final-victor-ia-4k-v.mp4", VIDEO_DIR / "hero-final-victor-ia-8k-v.mp4", 4320, 7680, crf=14)

    # Set the canonical master · 4K horizontal becomes the default for hero scrub
    canonical = VIDEO_DIR / "hero-final-victor-ia.mp4"
    canonical.unlink(missing_ok=True)
    import shutil
    shutil.copy2(VIDEO_DIR / "hero-final-victor-ia-4k-h.mp4", canonical)

    print("\n" + "=" * 60)
    print("DONE · all variants generated")
    print("=" * 60)
    for p in sorted(VIDEO_DIR.glob("hero-final-victor-ia-*.mp4")):
        size_mb = p.stat().st_size / 1024 / 1024
        print(f"  {p.name:<40} {size_mb:>6.1f} MB")


if __name__ == "__main__":
    main()
