#!/usr/bin/env python3
"""Makes index-3d.html from index.html + models.js + characters.js + view3d.js + three.min.js. Run:  python3 3d/build.py
index.html stays the one true game; never edit index-3d.html by hand."""
import pathlib
here = pathlib.Path(__file__).resolve().parent
src = (here.parent / 'index.html').read_text(encoding='utf-8')

def patch(old, new):
    global src
    n = src.count(old)
    if n != 1:
        raise SystemExit(f'Expected one match, found {n}, for: {old[:70]}')
    src = src.replace(old, new)

# the 3D view redirects the 2D pen so the game's own sprite code can draw onto cards
patch("const cv=document.getElementById('c'), g=cv.getContext('2d');",
      "var V3=null;const cv=document.getElementById('c');let g=cv.getContext('2d');")
# world drawing is skipped when the 3D view is on; the HUD, map and menus still draw in 2D
patch("  R('#0d1512',0,0,VW,VH);g.save();g.translate(-cx,-cy);",
      "  world:{if(V3&&V3.on){V3.frame(t);break world}\n  R('#0d1512',0,0,VW,VH);g.save();g.translate(-cx,-cy);")
patch("  // HUD (laid out at half size)", "  }\n  // HUD (laid out at half size)")
# mouse aim and walking follow the camera when it is turned
patch("const mouseAim=h=>{", "const mouseAim=h=>{if(V3&&V3.on)return V3.aim(h);")
patch("  if(stick){dx=stick.dx;dy=stick.dy}", "  if(stick){dx=stick.dx;dy=stick.dy}\n  if(V3&&V3.on)[dx,dy]=V3.toWorld(dx,dy);")
# Q and E turn the camera (changeable in Settings like every other key), so what used them moves over
patch("['climb','Climb / Talk','KeyE']", "['climb','Climb / Talk','KeyF']")
patch("['spell2','Spell 2 (locked)','KeyF']", "['spell2','Spell 2 (locked)','KeyH']")
patch("['drink','Drink potion','KeyQ']", "['drink','Drink potion','KeyX'],['turnL','Turn camera left','KeyQ'],['turnR','Turn camera right','KeyE']")
# players who saved their own keys before this change: free Q and E once, keep the rest
patch("const saveSettings=()=>", "if(SETTINGS.keys&&!SETTINGS.keys.turnL)for(const [id,from,to] of [['spell2','KeyF','KeyH'],['climb','KeyE','KeyF'],['drink','KeyQ','KeyX']])BINDS[id]=BINDS[id].map(k=>k===from?to:k);\nconst saveSettings=()=>")
# shadows are real in 3D, so keep a copy of the floor without the painted ones
patch("  q.fill();p.globalAlpha=.62;", "  q.fill();ground.plain=canvas(MW*T,MH*T);ground.plain.getContext('2d').drawImage(ground,0,0);p.globalAlpha=.62;")
patch("<title>Ruin Runner prototype</title>", "<title>Ruin Runner 2D/3D</title>")

three = (here / 'three.min.js').read_text(encoding='utf-8')
view = (here / 'models.js').read_text(encoding='utf-8') + '</script>\n<script>\n' + (here / 'characters.js').read_text(encoding='utf-8') + '</script>\n<script>\n' + (here / 'view3d.js').read_text(encoding='utf-8')
i = src.rindex('</body>')
src = src[:i] + '<script>' + three + '</script>\n<script>\n' + view + '</script>\n' + src[i:]
out = here.parent / 'index-3d.html'
out.write_text(src, encoding='utf-8')
print('wrote', out.name, len(src) // 1024, 'KB')
