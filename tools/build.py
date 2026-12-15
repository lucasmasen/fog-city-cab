"""Copy tools/game.src.html to index.html, baking in the generated rider lines (tools/riders.json from gen_riders.py)."""
import os, json, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
rj = os.path.join(here, 'riders.json')
if not os.path.exists(rj): subprocess.check_call([sys.executable, os.path.join(here, 'gen_riders.py')])
gen = json.dumps(json.load(open(rj)), separators=(',', ':'), sort_keys=True)
src = open(os.path.join(here, 'game.src.html')).read()
a, b = src.index('/*GEN*/') + 7, src.index('/*ENDGEN*/')
src = src[:a] + gen + src[b:]
open(os.path.join(root, 'index.html'), 'w').write(src); print('built', len(src))
