import argparse, json, pathlib, shutil, subprocess, sys, os
p=argparse.ArgumentParser(); p.add_argument('action',choices=['check','setup','render']); p.add_argument('--project'); a=p.parse_args()
base=pathlib.Path(__file__).resolve().parent.parent; os.chdir(base)
def run(*cmd): subprocess.run(list(map(str,cmd)),check=True)
def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
for tool in ['node','npm','npx','ffmpeg','ffprobe']:
    if not shutil.which(tool): sys.exit('BLOCKED: missing '+tool)
if a.action=='setup':
    run('npm','install'); run('npm','rebuild','esbuild'); run(sys.executable,'-m','venv','.venv')
    py=base/'.venv'/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
    run(py,'-m','pip','install','-r','requirements.txt')
if not (base/'node_modules'/'remotion').exists(): sys.exit('BLOCKED: run setup first')
if a.action in ('check','setup'):
    run('npx','--no-install','remotion','--version'); print('Dependency check passed; browser rendering not yet verified.'); sys.exit(0)
if not a.project: p.error('--project required')
proj=pathlib.Path(a.project).resolve(); proj.relative_to(base/'projects')
name=proj.name; rel=proj.relative_to(base); final=rel/'final.json'
if not final.is_file(): sys.exit('BLOCKED: complete approved project and audio mix first')
out=base/'out'; out.mkdir(exist_ok=True); temp=out/(name+'.pending.mp4'); dest=out/(name+'.mp4')
if temp.exists(): temp.unlink()
run('npx','--no-install','remotion','render','src/index.ts','Final',temp.relative_to(base),'--props='+str(final),'--gl=angle','--crf=16','--concurrency=1','--timeout=180000')
meta=probe(temp); streams=meta['streams']; video=next((s for s in streams if s['codec_type']=='video'),None); audio=next((s for s in streams if s['codec_type']=='audio'),None)
if not video or not audio or int(video.get('width',0))<1 or float(meta['format']['duration'])<=0: sys.exit('BLOCKED: invalid audiovisual MP4')
run('ffmpeg','-v','error','-xerror','-i',temp,'-f','null','-')
temp.replace(dest); print('Verified decodable audio/video streams:',dest); print('Visual inspection and original QA still required before delivery.')
