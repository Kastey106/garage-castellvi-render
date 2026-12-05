# Joins the GitHub chunks (1440x2560) in frame order, downsamples to 1080x1920 (supersampling) and muxes the mix.
import glob, os, re, subprocess
os.chdir("/root/humo/out/gh")
parts = sorted(glob.glob("part_*.mp4"), key=lambda p: int(re.findall(r"part_(\d+)-", p)[0]))
spans = [tuple(map(int, re.findall(r"part_(\d+)-(\d+)", p)[0])) for p in parts]
assert spans[0][0] == 0 and all(spans[i][1] + 1 == spans[i + 1][0] for i in range(len(spans) - 1)) and spans[-1][1] == 1475, spans
open("list.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-i", "../../public/mix.wav",
    "-vf", "setpts=N/(30*TB),scale=1080:1920:flags=lanczos,format=yuv420p", "-r", "30", "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-movflags", "+faststart",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-af", "apad", "-t", f"{1476/30:.4f}", "../humo_v2.mp4"], check=True)
print(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_entries", "stream=codec_type,width,height,nb_read_frames", "-of", "compact", "../humo_v2.mp4"], capture_output=True, text=True).stdout)
