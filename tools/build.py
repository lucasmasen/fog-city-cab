"""Copy tools/game.src.html to index.html (the car and sound code now live in the source file itself)."""
import os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
src = open(os.path.join(here, 'game.src.html')).read()
open(os.path.join(root, 'index.html'), 'w').write(src); print('built', len(src))
