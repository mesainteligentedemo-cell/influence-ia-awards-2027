"""
8K upscale (final pass) · uses libx265 + simpler filter chain.
libx264 chokes on 7680x4320 with full filter chain · libx265 handles it.
"""
import subprocess
from pathlib import Path

PROJECT = Path("c:/Users/inbou/INFLUENCE-IA-AWARDS-2027")
VIDEO_DIR = PROJECT / "public" / "video"

FFMPEG = "C:/Users/inbou/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1-full_build/bin/ffmpeg.exe"


def upscale_8k(input_mp4, output_mp4, target_w, target_h):
    print(f"\n[8K] {input_mp4.name} → {output_mp4.name} ({target_w}×{target_h})")
    cmd = [
        FFMPEG,
        "-i", str(input_mp4),
        "-vf",
        # Simpler filter chain for 8K · just lanczos + light unsharp
        f"scale={target_w}:{target_h}:flags=lanczos+accurate_rnd+full_chroma_int,"
        "unsharp=5:5:0.7:5:5:0.4",
        "-c:v", "libx265",       # HEVC handles 8K better than h.264
        "-preset", "medium",      # Faster than slow, OK quality
        "-crf", "20",             # 20 is visually lossless for HEVC
        "-tag:v", "hvc1",         # macOS/Safari compatibility
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-an",
        "-y",
        str(output_mp4),
    ]
    try:
        result = subprocess.run(cmd, check=True, timeout=1200, capture_output=True, text=True)
        size_mb = output_mp4.stat().st_size / 1024 / 1024
        print(f"[8K] ✓ Done · {size_mb:.1f} MB")
        return True
    except subprocess.CalledProcessError as e:
        print(f"[8K] ✗ Failed exit {e.returncode}")
        print("    stderr last 30 lines:")
        for line in (e.stderr or "").splitlines()[-30:]:
            print(f"      {line}")
        return False


def main():
    # Use 4K as input (cleaner upscale than going from 1080p directly)
    h_4k = VIDEO_DIR / "hero-final-victor-ia-4k-h.mp4"
    v_4k = VIDEO_DIR / "hero-final-victor-ia-4k-v.mp4"

    h_8k = VIDEO_DIR / "hero-final-victor-ia-8k-h.mp4"
    v_8k = VIDEO_DIR / "hero-final-victor-ia-8k-v.mp4"

    # Clear any failed previous attempts (zero-byte files)
    for f in [h_8k, v_8k]:
        if f.exists() and f.stat().st_size == 0:
            f.unlink()

    print("[8K] Starting 8K upscale with libx265 (HEVC)")

    ok_h = upscale_8k(h_4k, h_8k, 7680, 4320)
    ok_v = upscale_8k(v_4k, v_8k, 4320, 7680)

    # Rename to user's requested final filenames
    import shutil
    awards_v1 = VIDEO_DIR / "victor-ia-final-awards-mobile-v1.mp4"  # vertical organic
    awards_v2 = VIDEO_DIR / "victor-ia-final-awards-mobile-v2.mp4"  # horizontal amorphous
    if v_8k.exists() and v_8k.stat().st_size > 100:
        shutil.copy2(v_8k, awards_v1)
        print(f"\n[final] v1 (vertical organic) → {awards_v1.name}")
    if h_8k.exists() and h_8k.stat().st_size > 100:
        shutil.copy2(h_8k, awards_v2)
        print(f"[final] v2 (horizontal amorphous) → {awards_v2.name}")

    print("\n" + "=" * 60)
    print("FINAL OUTPUTS")
    print("=" * 60)
    for p in sorted(VIDEO_DIR.glob("*.mp4")):
        size_mb = p.stat().st_size / 1024 / 1024
        marker = "✓" if size_mb > 0.1 else "✗"
        print(f"  {marker} {p.name:<48} {size_mb:>6.1f} MB")


if __name__ == "__main__":
    main()
