#!/usr/bin/env python3
# Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/
"""Burn an unobtrusive developer credit into project recordings and mux aligned speech."""
import json, subprocess, pathlib, shutil, wave, math
ROOT = pathlib.Path(__file__).resolve().parents[1]
WORK = ROOT / 'docs/media-work'
ORIGINAL = pathlib.Path('/home/ubuntu/anumati-media-originals')
FONT = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'

def run(args):
    result = subprocess.run(args, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if result.returncode:
        print(result.stderr.decode()[-6000:], flush=True)
        result.check_returncode()

def probe(path):
    data = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
    return data

def duration(path):
    return float(probe(path)['format']['duration'])

def mix(name, length, clips):
    args = ['ffmpeg','-y','-f','lavfi','-i','anullsrc=r=24000:cl=mono']
    filters=[]
    for index, (file,start,window) in enumerate(clips,1):
        path=WORK/file
        actual=duration(path)
        if actual > window + 0.02:
            raise ValueError(f'{file}: {actual}s does not fit {window}s; shorten script instead of clipping narration')
        args += ['-i',str(path)]
        filters.append(f'[{index}:a]atrim=0:{actual},asetpts=PTS-STARTPTS,adelay={round(start*1000)}:all=1[a{index}]')
    filters.append('[0:a]'+''.join(f'[a{i}]' for i in range(1,len(clips)+1))+f'amix=inputs={len(clips)+1}:normalize=0,alimiter=limit=0.9:level=0,atrim=0:{length}[out]')
    output=WORK/name
    run(args+['-filter_complex',';'.join(filters),'-map','[out]','-t',str(length),'-c:a','pcm_s16le',str(output)])
    return output

def render(source,dest,audio,length):
    dest=pathlib.Path(dest);temp=dest.with_name(dest.stem+'-branded'+dest.suffix)
    # Top-right credit stays clear of bottom captions and native playback controls.
    vf=(f"drawtext=fontfile={FONT}:textfile={WORK/'watermark.txt'}:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=8:x=w-tw-24:y=24,"
        f"drawtext=fontfile={FONT}:textfile={WORK/'developer-credit.txt'}:fontsize=13:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=5:x=w-tw-24:y=64")
    args=['ffmpeg','-y','-i',str(source),'-i',str(audio),'-vf',vf,'-map','0:v:0','-map','1:a:0','-t',str(length),'-r','25']
    if dest.suffix=='.mp4': args+=['-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart']
    else: args+=['-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','5','-crf','32','-b:v','0','-c:a','libopus','-b:a','96k']
    run(args+['-metadata','comment=Designed and developed by https://www.mydesignnexus.in/ | mydesignnexus',str(temp)])
    temp.replace(dest)
    return {'path':str(dest.relative_to(ROOT)),'duration_seconds':duration(dest),'bytes':dest.stat().st_size,'audio_present':True,'watermark':'mydesignnexus','credit_url':'https://www.mydesignnexus.in/'}

if __name__ == '__main__':
    clips=[('voice-intro.wav',0.1,3.5),('voice-upload.wav',3.65,8.15),('voice-check.wav',11.85,4.05),('voice-fail.wav',17.35,2.2),('voice-fix.wav',19.6,8.4),('voice-pass-short.wav',28.05,1.95)]
    audio=mix('workflow-narration.wav',30,clips)
    results=[render(ORIGINAL/'workflow-30s.mp4', ROOT/'client/public/videos/anumati-workflow-30s.mp4',audio,30)]
    full=mix('workflow-full-narration.wav',31.8,[(name,start+1.8,window) for name,start,window in clips])
    marketing=mix('marketing-narration.wav',9.32,[('voice-marketing.wav',0.3,9.02)])
    for source in sorted((ORIGINAL/'recordings').glob('*')):
        if source.suffix not in ['.mp4','.webm']: continue
        try: seconds=duration(source)
        except (KeyError,ValueError):
            # Decode abandoned recorder fragments to a valid finite recording first.
            recovered=WORK/(source.stem+'-recovered.mp4')
            run(['ffmpeg','-y','-i',str(source),'-c:v','libx264','-pix_fmt','yuv420p',str(recovered)])
            seconds=duration(recovered);source=recovered
        target=ROOT/'docs/recordings'/source.name.replace('-recovered.mp4','.webm')
        if seconds>20: track=full
        elif seconds>=8.36:
            track=marketing
        else:
            # Shorter legacy landing excerpts get a fitting opening, not truncated speech.
            track=mix(source.stem+'-narration.wav',seconds,[('voice-intro.wav',0.1,seconds-0.1)] if seconds>=3.22 else [])
        results.append(render(source,target,track,seconds))
        print(f'Branded {target.name}: {seconds:.2f}s',flush=True)
    run(['ffmpeg','-y','-ss','4','-i',str(ROOT/'client/public/videos/anumati-workflow-30s.mp4'),'-frames:v','1',str(ROOT/'client/public/videos/anumati-workflow-poster.jpg')])
    manifest={'run_at':__import__('datetime').datetime.now(__import__('datetime').timezone.utc).isoformat(),'voice':'Charon','language':'en-US','clips':clips,'recordings':results,'originals_preserved_outside_codebase':str(ORIGINAL),'note':'Aligned to visible source actions; numeric plan correction, not CAD geometry editing. Short abandoned recorder fragments have no invented feature narration.'}
    (ROOT/'docs/branded-recordings.json').write_text(json.dumps(manifest,indent=2)+'\n')
    print(f'{len(results)} recordings watermarked and audio-muxed',flush=True)
