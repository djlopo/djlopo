import json, os, subprocess
HERE=os.path.dirname(os.path.abspath(__file__))
durs=json.load(open("durs.json")); N=len(durs)
GAP=0.45; MUS=os.path.join(HERE,"..","musica","musica_suave.mp3")
def sil(t):
    p=f"_s{int(t*100)}.mp3"
    if not os.path.exists(p): subprocess.run(["ffmpeg","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(t),"-c:a","libmp3lame","-q:a","9",p],capture_output=True)
    return p
# voz concat
with open("_voz.txt","w") as f:
    for i in range(1,N+1):
        f.write(f"file '{os.path.abspath(f'n{i}.mp3')}'\n")
        if i<N: f.write(f"file '{os.path.abspath(sil(GAP))}'\n")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i","_voz.txt","-c:a","libmp3lame","-q:a","2","voz.mp3"],capture_output=True)
# clips por slide
clipdur=[round(durs[i]+(GAP if i<N-1 else 0.6),2) for i in range(N)]
for i in range(N):
    fr=int(clipdur[i]*30)
    vf=(f"scale=1200:2133:force_original_aspect_ratio=increase,crop=1200:2133,"
        f"zoompan=z='min(zoom+0.00035,1.09)':d={fr}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30,"
        f"fade=t=in:st=0:d=0.3")
    subprocess.run(["ffmpeg","-y","-loop","1","-i",f"rvela2_{i+1:02d}.png","-t",str(clipdur[i]),
        "-vf",vf,"-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-r","30",f"_clip{i}.mp4"],capture_output=True)
with open("_clips.txt","w") as f:
    for i in range(N): f.write(f"file '{os.path.abspath(f'_clip{i}.mp4')}'\n")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i","_clips.txt","-c","copy","_video.mp4"],capture_output=True)
TOTAL=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","_video.mp4"],capture_output=True,text=True).stdout.strip())
# mux voz + musica
subprocess.run(["ffmpeg","-y","-i","_video.mp4","-i","voz.mp3","-stream_loop","-1","-i",MUS,
  "-filter_complex",f"[2:a]volume=0.07,afade=t=out:st={TOTAL-2.5}:d=2.5[m];[1:a][m]amix=inputs=2:duration=first:normalize=0[a]",
  "-map","0:v","-map","[a]","-t",str(TOTAL),"-c:v","copy","-c:a","aac","-b:a","160k","-movflags","+faststart","Reel-2a-Vela-Carrusel.mp4"],capture_output=True)
print(f"OK {int(TOTAL//60)}:{int(TOTAL%60):02d} · {round(os.path.getsize('Reel-2a-Vela-Carrusel.mp4')/1e6,1)}MB")
