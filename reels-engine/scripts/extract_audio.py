#!/usr/bin/env python3
"""
Extract clean audio from a NotebookLM output video (or any video file)
for use with PubLab's NotebookLM -> Gemini JSON -> Local Remotion workflow.

Requirements:
  - Python 3.8+ (standard library only, no pip packages required)
  - FFmpeg installed and available in PATH

Examples:
  # Extract MP3 right next to the video file:
  python reels-engine/scripts/extract_audio.py notebooklm_video.mp4

  # Extract directly into a PubLab book's media folder:
  python reels-engine/scripts/extract_audio.py notebooklm_video.mp4 -o workspace/zero-to-one/content/media/ch01-03.mp3

  # Extract as WAV or M4A, or normalize loudness to Instagram -14 LUFS:
  python reels-engine/scripts/extract_audio.py notebooklm_video.mp4 --format wav
  python reels-engine/scripts/extract_audio.py notebooklm_video.mp4 --normalize
"""

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

VIDEO_EXTENSIONS = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"}


def ensure_ffmpeg() -> str:
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        print(
            "Error: 'ffmpeg' was not found in your PATH.\n"
            "Install it first:\n"
            "  - Windows (winget): winget install Gyan.FFmpeg\n"
            "  - macOS (brew):     brew install ffmpeg\n"
            "  - Ubuntu/Debian:    sudo apt install ffmpeg",
            file=sys.stderr,
        )
        sys.exit(1)
    return ffmpeg_bin


def extract_single(
    ffmpeg_bin: str,
    video_path: Path,
    output_path: Path,
    audio_format: str,
    bitrate: str,
    normalize: bool,
) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)

    cmd = [ffmpeg_bin, "-y", "-i", str(video_path), "-vn"]

    if normalize:
        cmd += ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11"]

    if audio_format == "mp3":
        cmd += ["-c:a", "libmp3lame", "-b:a", bitrate, "-ar", "44100"]
    elif audio_format == "wav":
        cmd += ["-c:a", "pcm_s16le", "-ar", "44100"]
    elif audio_format == "m4a":
        cmd += ["-c:a", "aac", "-b:a", bitrate, "-ar", "44100"]

    cmd.append(str(output_path))

    print(f"[Extract] {video_path.name} -> {output_path}")
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode != 0:
        print(f"FFmpeg error on {video_path.name}:\n{result.stderr}", file=sys.stderr)
        sys.exit(result.returncode)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Extract audio from NotebookLM video output for PubLab Reels."
    )
    parser.add_argument(
        "input",
        help="Path to a video file (e.g. video.mp4) or a folder containing videos.",
    )
    parser.add_argument(
        "-o",
        "--output",
        help="Output audio file path (or output directory if input is a folder).",
    )
    parser.add_argument(
        "-f",
        "--format",
        choices=["mp3", "wav", "m4a"],
        default="mp3",
        help="Output audio format (default: mp3).",
    )
    parser.add_argument(
        "-b",
        "--bitrate",
        default="192k",
        help="Audio bitrate for mp3/m4a (default: 192k).",
    )
    parser.add_argument(
        "--normalize",
        action="store_true",
        help="Apply Instagram-standard loudness normalization (-14 LUFS).",
    )

    args = parser.parse_args()
    ffmpeg_bin = ensure_ffmpeg()
    in_path = Path(args.input).expanduser().resolve()

    if not in_path.exists():
        print(f"Error: Input path not found: {in_path}", file=sys.stderr)
        sys.exit(1)

    if in_path.is_dir():
        videos = sorted(
            p for p in in_path.iterdir() if p.is_file() and p.suffix.lower() in VIDEO_EXTENSIONS
        )
        if not videos:
            print(f"No video files found in: {in_path}", file=sys.stderr)
            sys.exit(1)
        out_dir = Path(args.output).expanduser().resolve() if args.output else in_path
        for vid in videos:
            out_file = out_dir / f"{vid.stem}.{args.format}"
            extract_single(ffmpeg_bin, vid, out_file, args.format, args.bitrate, args.normalize)
        print(f"\nDone! Extracted {len(videos)} audio file(s) to {out_dir}")
    else:
        if args.output:
            out_file = Path(args.output).expanduser().resolve()
            if out_file.is_dir():
                out_file = out_file / f"{in_path.stem}.{args.format}"
            fmt = out_file.suffix.lstrip(".").lower()
            if fmt not in {"mp3", "wav", "m4a"}:
                fmt = args.format
        else:
            out_file = in_path.with_suffix(f".{args.format}")
            fmt = args.format

        extract_single(ffmpeg_bin, in_path, out_file, fmt, args.bitrate, args.normalize)
        print(f"\nDone! Audio saved to: {out_file}")


if __name__ == "__main__":
    main()
