"""
AI Upscale pipeline · Higgsfield 720p → 4K/8K
Uses Real-ESRGAN (gratis, open source) · sin Topaz
Requiere: pip install requests tqdm
FFmpeg debe estar instalado (ya lo tienes)
"""
import subprocess, sys, zipfile, shutil, json
from pathlib import Path
import urllib.request

# ── Config ──────────────────────────────────────────────────────────────────
PROJECT   = Path("C:/Users/inbou/INFLUENCE-IA-AWARDS-2027")
TOOLS_DIR = PROJECT / "_tools"
RESR_DIR  = TOOLS_DIR / "realesrgan"
RESR_EXE  = RESR_DIR / "realesrgan-ncnn-vulkan.exe"
FFMPEG    = "C:/Users/inbou/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1-full_build/bin/ffmpeg.exe"
FFPROBE   = FFMPEG.replace("ffmpeg.exe", "ffprobe.exe")

RESR_URL  = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip"
RESR_ZIP  = TOOLS_DIR / "realesrgan.zip"

# Modelo: realesrgan-x4plus = mejor calidad general
# realesrgan-x4plus-anime = mejor para contenido IA/animado (Higgsfield)
MODEL     = "realesrgan-x4plus-anime"
SCALE     = 4  # 720 × 4 = 2880 → recortamos a 2160 (4K)

# ── Helpers ──────────────────────────────────────────────────────────────────
def run(cmd, **kw):
    print(" ".join(str(c) for c in cmd[:4]) + " ...")
    return subprocess.run([str(c) for c in cmd], check=True, **kw)

def video_info(path):
    cmd = [FFPROBE, "-v","quiet","-print_format","json",
           "-show_streams", str(path)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    data = json.loads(r.stdout)
    for s in data["streams"]:
        if s["codec_type"] == "video":
            return s
    return {}

# ── Paso 0: Descargar Real-ESRGAN si no existe ────────────────────────────
def download_realesrgan():
    if RESR_EXE.exists():
        print("[RESR] Ya instalado ✓")
        return
    TOOLS_DIR.mkdir(parents=True, exist_ok=True)
    print(f"[RESR] Descargando Real-ESRGAN...")
    urllib.request.urlretrieve(RESR_URL, RESR_ZIP)
    print("[RESR] Extrayendo...")
    with zipfile.ZipFile(RESR_ZIP, "r") as z:
        z.extractall(RESR_DIR)
    # El exe puede estar en subcarpeta
    exes = list(RESR_DIR.rglob("realesrgan-ncnn-vulkan.exe"))
    if exes and exes[0] != RESR_EXE:
        shutil.copy2(exes[0], RESR_EXE)
    print("[RESR] Listo ✓")

# ── Paso 1: Extraer frames del video 720p ────────────────────────────────
def extract_frames(video: Path, frames_dir: Path, fps: str = "source"):
    frames_dir.mkdir(parents=True, exist_ok=True)
    vf = f"fps={fps}" if fps != "source" else "copy"
    cmd = [FFMPEG, "-i", video,
           "-vf" if fps != "source" else "-vsync",
           vf if fps != "source" else "0",
           str(frames_dir / "frame_%06d.png"), "-y"]
    if fps == "source":
        cmd = [FFMPEG, "-i", video, "-vsync", "0",
               str(frames_dir / "frame_%06d.png"), "-y"]
    run(cmd, capture_output=True)
    count = len(list(frames_dir.glob("*.png")))
    print(f"[frames] {count} frames extraídos")
    return count

# ── Paso 2: Upscale con Real-ESRGAN ─────────────────────────────────────
def upscale_frames(frames_in: Path, frames_out: Path):
    frames_out.mkdir(parents=True, exist_ok=True)
    cmd = [RESR_EXE,
           "-i", str(frames_in),
           "-o", str(frames_out),
           "-n", MODEL,
           "-s", str(SCALE),
           "-f", "png"]
    run(cmd)
    count = len(list(frames_out.glob("*.png")))
    print(f"[RESR] {count} frames upscaleados ✓")

# ── Paso 3: Reensamblar video 4K con audio original ──────────────────────
def reassemble(frames_dir: Path, original: Path, output: Path,
               target_w=3840, target_h=2160):
    # Sacar fps del original
    info = video_info(original)
    fps_raw = info.get("r_frame_rate", "24/1")

    # Obtener audio del original
    has_audio = any(s["codec_type"] == "audio"
                    for s in json.loads(
                        subprocess.run([FFPROBE,"-v","quiet","-print_format",
                                        "json","-show_streams", str(original)],
                                       capture_output=True, text=True).stdout
                    ).get("streams", []))

    cmd = [FFMPEG,
           "-framerate", fps_raw,
           "-i", str(frames_dir / "frame_%06d.png")]

    if has_audio:
        cmd += ["-i", str(original), "-map", "0:v", "-map", "1:a"]
    else:
        cmd += ["-map", "0:v"]

    cmd += [
        "-vf", f"scale={target_w}:{target_h}:flags=lanczos,"
               "unsharp=3:3:0.5:3:3:0.3",
        "-c:v", "libx265",
        "-preset", "slow",
        "-crf", "18",
        "-tag:v", "hvc1",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
    ]
    if has_audio:
        cmd += ["-c:a", "aac", "-b:a", "192k"]
    cmd += ["-y", str(output)]
    run(cmd, capture_output=True)
    size_mb = output.stat().st_size / 1024 / 1024
    print(f"[output] {output.name} → {size_mb:.1f} MB ✓")

# ── Main ─────────────────────────────────────────────────────────────────
def process_video(input_720: Path, output_4k: Path):
    print(f"\n{'='*60}")
    print(f"INPUT:  {input_720.name}")
    print(f"OUTPUT: {output_4k.name}")
    print(f"{'='*60}")

    tmp = PROJECT / "_tmp" / input_720.stem
    frames_raw = tmp / "frames_720"
    frames_up  = tmp / "frames_4k"

    # Limpiar tmp anterior
    if tmp.exists():
        shutil.rmtree(tmp)

    extract_frames(input_720, frames_raw)
    upscale_frames(frames_raw, frames_up)
    reassemble(frames_up, input_720, output_4k)

    # Limpiar tmp
    shutil.rmtree(tmp)
    print(f"[done] {output_4k.name} ✓")

def main():
    import sys
    download_realesrgan()

    # Si pasan un archivo como argumento: python upscale_ai.py mi_video.mp4
    if len(sys.argv) > 1:
        inp = Path(sys.argv[1])
        out = inp.parent / (inp.stem + "_4K.mp4")
        process_video(inp, out)
    else:
        # Demo: busca archivos 720p en public/video
        video_dir = PROJECT / "public" / "video"
        videos_720 = [v for v in video_dir.glob("*.mp4")
                      if "720" in v.name or "1080" in v.name]
        if not videos_720:
            print("Uso: python upscale_ai.py ruta/a/video_720p.mp4")
            print("  o coloca videos con '720' en el nombre en public/video/")
            return
        for v in videos_720:
            out = v.parent / (v.stem + "_AI_4K.mp4")
            process_video(v, out)

if __name__ == "__main__":
    main()
