"""
Upscale TOP + BOTTOM strip masters from 1080p to 4K (lanczos+unsharp).
4K is the right tradeoff for horizontal strip use — 8K burns memory without visual gain.
"""
import subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

PROJECT = Path("c:/Users/inbou/INFLUENCE-IA-AWARDS-2027")
VIDEO_DIR = PROJECT / "public" / "video"
FFMPEG = "C:/Users/inbou/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1-full_build/bin/ffmpeg.exe"


def upscale_4k(input_mp4, output_mp4):
    print(f"[4K] {input_mp4.name} -> {output_mp4.name}")
    cmd = [
        FFMPEG,
        "-i", str(input_mp4),
        "-vf",
        "scale=3840:2160:flags=lanczos+accurate_rnd+full_chroma_int,unsharp=5:5:0.8:5:5:0.4",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-an",
        "-y",
        str(output_mp4),
    ]
    try:
        subprocess.run(cmd, check=True, timeout=600, capture_output=True, text=True)
        size_mb = output_mp4.stat().st_size / 1024 / 1024
        print(f"[4K] OK {output_mp4.name} {size_mb:.1f} MB")
        return True
    except subprocess.CalledProcessError as e:
        print(f"[4K] FAIL {output_mp4.name} exit {e.returncode}")
        for line in (e.stderr or "").splitlines()[-15:]:
            print(f"    {line}")
        return False


def main():
    jobs = [
        (VIDEO_DIR / "strip-top-1080p.mp4", VIDEO_DIR / "strip-top-4k.mp4"),
        (VIDEO_DIR / "strip-bottom-1080p.mp4", VIDEO_DIR / "strip-bottom-4k.mp4"),
    ]
    with ThreadPoolExecutor(max_workers=2) as ex:
        results = list(ex.map(lambda j: upscale_4k(*j), jobs))
    print("\nFinal:")
    for p in sorted(VIDEO_DIR.glob("strip-*.mp4")):
        size_mb = p.stat().st_size / 1024 / 1024
        print(f"  {p.name:<40} {size_mb:>6.1f} MB")


if __name__ == "__main__":
    main()
