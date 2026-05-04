"""
Extract central horizontal band frames from 4K strip masters.
Crop: top/bottom 25% void zones discarded, central 50% horizontal band kept.
Source 3840x2160 → crop 3840x1080 (y=540, h=1080) → scale to 1920x540 → WebP q=78.
"""
import subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

PROJECT = Path("c:/Users/inbou/INFLUENCE-IA-AWARDS-2027")
VIDEO_DIR = PROJECT / "public" / "video"
PUBLIC_DIR = PROJECT / "public"
FFMPEG = "C:/Users/inbou/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1-full_build/bin/ffmpeg.exe"

# Output strip dimensions: 1920x540 (16:4.5 ratio · plenty for 28vh × 100vw display)
OUT_W = 1920
OUT_H = 540


def extract_frames(input_mp4, out_dir):
    out_dir.mkdir(parents=True, exist_ok=True)
    print(f"[FRAMES] {input_mp4.name} -> {out_dir.name}/")
    # crop central 50% vertical band: y=540, h=1080 (from 2160-tall source)
    # then scale to 1920x540 with lanczos
    cmd = [
        FFMPEG,
        "-i", str(input_mp4),
        "-vf",
        f"crop=3840:1080:0:540,scale={OUT_W}:{OUT_H}:flags=lanczos",
        "-c:v", "libwebp",
        "-quality", "78",
        "-compression_level", "6",
        "-vsync", "0",
        "-y",
        str(out_dir / "frame-%04d.webp"),
    ]
    try:
        subprocess.run(cmd, check=True, timeout=600, capture_output=True, text=True)
        files = sorted(out_dir.glob("frame-*.webp"))
        if files:
            avg_kb = sum(f.stat().st_size for f in files) / len(files) / 1024
            total_mb = sum(f.stat().st_size for f in files) / 1024 / 1024
            print(f"[FRAMES] OK {out_dir.name}: {len(files)} frames · avg {avg_kb:.0f} KB · total {total_mb:.1f} MB")
        return True
    except subprocess.CalledProcessError as e:
        print(f"[FRAMES] FAIL {out_dir.name} exit {e.returncode}")
        for line in (e.stderr or "").splitlines()[-15:]:
            print(f"    {line}")
        return False


def write_manifest(out_dir, label):
    files = sorted(out_dir.glob("frame-*.webp"))
    manifest = {
        "label": label,
        "frame_count": len(files),
        "width": OUT_W,
        "height": OUT_H,
        "format": "webp",
        "fps": 24,
        "duration_seconds": len(files) / 24,
    }
    import json
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2))


def main():
    jobs = [
        (VIDEO_DIR / "strip-top-4k.mp4", PUBLIC_DIR / "frames-strip-top", "TOP strip · sphere paneando right"),
        (VIDEO_DIR / "strip-bottom-4k.mp4", PUBLIC_DIR / "frames-strip-bottom", "BOTTOM strip · mirror reflection paneando right"),
    ]
    with ThreadPoolExecutor(max_workers=2) as ex:
        list(ex.map(lambda j: extract_frames(j[0], j[1]), jobs))
    for _, out_dir, label in jobs:
        write_manifest(out_dir, label)
    print("\nDone.")


if __name__ == "__main__":
    main()
