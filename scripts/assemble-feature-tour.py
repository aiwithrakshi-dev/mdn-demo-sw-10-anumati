#!/usr/bin/env python3
# Designed and developed by MyDesignNexus — https://www.mydesignnexus.in/
"""Assemble real captured app shots to match measured voice chapter durations."""
import pathlib, json, importlib.util
ROOT=pathlib.Path(__file__).resolve().parents[1]
WORK=ROOT/'docs/media-work'
spec=importlib.util.spec_from_file_location('branding',ROOT/'scripts/brand-recordings.py')
branding=importlib.util.module_from_spec(spec);spec.loader.exec_module(branding)
manifest=json.loads((WORK/'feature-tour-capture.json').read_text())
texts={
'dashboard':'Anumati, designed and developed by My Design Nexus. The landing page opens first. Try the demo to see an overview of projects, checks and work needing attention.',
'projects':'Projects are grouped within each practice. Search and open a project to review its site facts and pinned sample rule pack. Sign in with a permitted role to make changes.',
'drawings':'Upload a closed-polyline DXF drawing to read areas and setbacks. The viewer is a schematic, not an editable CAD drawing. Plan data lets an authorized user enter or correct numeric values. PDF calibration and tracing are not implemented.',
'checks':'Run deterministic checks against the pinned sample pack. Findings show the measured value, required limit, clause and correction. This build checks seven rule categories. A passing pre-check is never authority approval.',
'envelope':'The Envelope tab visualizes aggregate plan values in an illustrative model, with camera controls and a two-dimensional fallback. It does not render the original DXF polygons.',
'documents':'The Documents tab lists required evidence and its status. Authorized users upload genuine files to private storage and record expiry dates. Missing required documents prevent readiness.',
'reports':'Reports summarize the check and its sample pack. Generate a PDF, approve it for sharing, and create an expiring private link. A client can open the shared report without an account. The share link can be revoked.',
'rules':'Rule packs display their jurisdiction, status and version. These are illustrative sample values, not current legal advice. Submission records are simulated; nothing goes to a real government portal. Full pack editing, publishing and revision comparison remain incomplete.',
'settings':'Activity and settings help you review workspace history and preferences. Switch display units or theme. Email and password sign-in controls access to your practice. Password reset is available in demo mode. Team invitations and production email delivery are not implemented.',
'limits':'Revisions, queries and deviation screens do not yet provide the complete production workflows. This is a functional demonstration, not a finished permitting system. Verify sample bylaws independently. The authority makes the final decision. Designed and developed by My Design Nexus.'
}
chapters=[]
for chapter in manifest['chapters']:
    parts=[]
    for index,shot in enumerate(chapter['shots']):
        source=pathlib.Path(shot['source']);length=shot['seconds'];total=branding.duration(source)
        # Recorder begins before navigation. Keep the stable final shot only.
        start=max(0,total-length)
        out=WORK/f"tour-part-{chapter['id']}-{index}.mp4"
        branding.run(['ffmpeg','-y','-ss',str(start),'-i',str(source),'-t',str(length),'-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-r','25',str(out)])
        parts.append(out)
    concat=WORK/f"tour-list-{chapter['id']}.txt"
    concat.write_text(''.join(f"file '{p}'\n" for p in parts))
    video=WORK/f"tour-chapter-{chapter['id']}.mp4"
    branding.run(['ffmpeg','-y','-f','concat','-safe','0','-i',str(concat),'-c','copy',str(video)])
    audio=branding.mix(f"tour-chapter-{chapter['id']}.wav",chapter['duration'],[(f"tour-{chapter['id']}.wav",0,chapter['duration'])])
    output=WORK/f"tour-final-{chapter['id']}.mp4"
    branding.render(video,output,audio,chapter['duration'])
    chapters.append(output)
    chapter['transcript']=texts[chapter['id']]
    print(f"Assembled {chapter['id']}: {chapter['duration']:.2f}s",flush=True)
concat=WORK/'tour-final-list.txt';concat.write_text(''.join(f"file '{p}'\n" for p in chapters))
output=ROOT/'client/public/videos/anumati-feature-tour.mp4'
branding.run(['ffmpeg','-y','-f','concat','-safe','0','-i',str(concat),'-c','copy','-movflags','+faststart','-metadata','comment=Designed and developed by https://www.mydesignnexus.in/ | mydesignnexus',str(output)])
manifest.update({'output':str(output.relative_to(ROOT)),'actualDuration':branding.duration(output),'bytes':output.stat().st_size,'voice':'Charon','language':'en-US','audio':'AAC','watermark':'mydesignnexus','creditUrl':'https://www.mydesignnexus.in/','captureScope':'Read-only guided tour of real implemented UI and honest remaining limitations; upload/fix action is in the separate 30-second recording.'})
(ROOT/'docs/feature-tour-media.json').write_text(json.dumps(manifest,indent=2)+'\n')
def stamp(t):
    ms=round(t*1000);h,ms=divmod(ms,3600000);m,ms=divmod(ms,60000);s,ms=divmod(ms,1000)
    return f'{h:02d}:{m:02d}:{s:02d}.{ms:03d}'
vtt=['WEBVTT','']
for chapter in manifest['chapters']:
    # Split long paragraph captions into a few readable phrase cues within the chapter.
    sentences=chapter['transcript'].split('. ')
    total_chars=sum(map(len,sentences));elapsed=chapter['start']
    for sentence in sentences:
        span=chapter['audioDuration']*len(sentence)/total_chars
        vtt += [f'{stamp(elapsed)} --> {stamp(elapsed+span)}',sentence if sentence.endswith('.') else sentence+'.','']
        elapsed+=span
(ROOT/'client/public/videos/anumati-feature-tour-en.vtt').write_text('\n'.join(vtt)+'\n')
print(f'Finished narrated feature tour: {manifest["actualDuration"]:.2f}s; {manifest["bytes"]} bytes',flush=True)
