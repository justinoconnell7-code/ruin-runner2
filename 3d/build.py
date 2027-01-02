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
patch("const cv=document.getElementById('c');let g=cv.getContext('2d');",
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
patch("['drink','Drink potion','KeyQ']", "['drink','Drink potion','KeyX'],['turnL','Turn camera left','KeyQ'],['turnR','Turn camera right','KeyE'],['look','Next camera look','KeyN'],['filter','Next picture filter','KeyL'],['menu','Menu','Escape'],['console','Testing console','Minus','NumpadSubtract']")
# players who saved their own keys before this change: free Q and E once, keep the rest
patch("const saveSettings=()=>", "if(SETTINGS.keys&&!SETTINGS.keys.turnL)for(const [id,from,to] of [['spell2','KeyF','KeyH'],['climb','KeyE','KeyF'],['drink','KeyQ','KeyX']])BINDS[id]=BINDS[id].map(k=>k===from?to:k);\n"
      "const freeKey=()=>[...'JKLUVY'].map(c=>'Key'+c).concat(['F2','F4','F6','F7','F8','F9']).find(k=>!ACTIONS.some(([o])=>BINDS[o].includes(k)));\n"
      "// a control added since these keys were saved must not fight over a key the player already chose\n"
      "if(SETTINGS.keys)for(const [id] of ACTIONS)if(!SETTINGS.keys[id]){BINDS[id]=BINDS[id].filter(k=>!ACTIONS.some(([o])=>o!==id&&BINDS[o].includes(k)));if(!BINDS[id].length)BINDS[id]=[freeKey()]}\n"
      "const saveSettings=()=>")
# every key can be changed, the menu, console and 3D keys too. Esc always closes an open window, so nobody can lock themselves out
patch("const NAMES={Space:'Space',", "const NAMES={Space:'Space',Escape:'Esc',Minus:'Minus',NumpadSubtract:'Num Minus',")
patch("if(!BINDS[o].length)BINDS[o]=[old]}", "if(!BINDS[o].length)BINDS[o]=[old==='Escape'||old===code?freeKey():old]}")
patch("  if(is('sheet')){toggleSheet(shopOpen", "  if(is('menu')){escape_();return}\n  if(is('console')){toggleConsole();return}\n  if(is('sheet')){toggleSheet(shopOpen")
patch("  if(is('map'))showMap=!showMap;", "  if(is('map'))showMap=!showMap;\n  if(V3)for(const a of ['turnL','turnR','look','filter'])if(is(a))V3.key(a);")
patch("  if((code==='Minus'||code==='NumpadSubtract'||e.key==='-')&&!capture&&!menuOpen){", "  if((BINDS.console.includes(code)||e.key==='-'&&BINDS.console.includes('Minus'))&&!capture&&!menuOpen&&!(conBox.contains(e.target)&&e.key.length===1&&e.key!=='-')){")
patch("  if(e.code==='Escape'||e.key==='Escape'){e.preventDefault();if(capture){capture=null;renderSheet()}else if(!bagBox.hidden",
      "  const esc=e.code==='Escape'||e.key==='Escape',win=sheetOpen||!bagBox.hidden;\n"
      "  if(wheel&&esc){e.preventDefault();wheel=null;return}\n"
      "  if(capture&&esc&&capture!=='menu'){e.preventDefault();capture=null;renderSheet();return}\n"
      "  if(!capture&&!menuOpen&&(BINDS.menu.includes(code)||esc&&win)){e.preventDefault();if(!bagBox.hidden")
patch("  if(menuOpen||sheetOpen||mode!=='play')return;\n  if(e.button)e.preventDefault();", "  if(e.button&&!menuOpen&&BINDS.menu.includes(code)){e.preventDefault();escape_();return}\n  if(menuOpen||sheetOpen||mode!=='play')return;\n  if(e.button)e.preventDefault();")
patch("' to start a new run  (Esc: menu)'", "' to start a new run  ('+tag('menu')+': menu)'")
patch("Esc cancels. Esc itself always opens the menu.", "Every key can be changed. If a key is already used, the two controls swap. Esc cancels, and always closes an open window.")
# Settings: picture filters. Click one to turn it on, click it again to turn it off
patch("  const face=el('div',undefined,'faces');", """  const pics=el('div',undefined,'filters');
  if(!V3)pics.append(el('small','This browser does not give the game 3D graphics, so you see the plain backup view. Turning on hardware acceleration in the browser settings usually fixes it.'));
  else if(!V3.on)pics.append(el('h3','3D stopped'),el('small','Something went wrong, so you see the plain backup view. Message: '+V3.why),button('Start 3D again',V3.retry));
  if(V3&&V3.on){const step=d=>()=>V3.filter((V3.filt+d+V3.FILTERS.length)%V3.FILTERS.length);
    pics.append(el('h3','Picture filter'),el('small','Flip through them with the arrows, or with '+keyName(BINDS.filter[0])+' while you play.'));
    const r=el('div',undefined,'row'),lab=el('label','Strength '),s=el('input');s.type='range';s.min=10;s.max=100;s.step=5;s.value=Math.round(V3.strength*100);s.disabled=!V3.filt;s.oninput=()=>{V3.strength=s.value/100;n.textContent=s.value+'%'};
    const n=el('b',V3.filt?s.value+'%':'');lab.append(s,n);const prev=button('<',step(-1)),next=button('>',step(1)),name=el('b',V3.filt?V3.FILTERS[V3.filt]:'Off','pick');prev.setAttribute('aria-label','Previous filter');next.setAttribute('aria-label','Next filter');r.append(prev,name,next);pics.append(r,lab)}
  const face=el('div',undefined,'faces');""")
patch("box.append(el('h2','Settings'),face,list,el('h3','Controls')", "box.append(el('h2','Settings'),face,pics,list,el('h3','Controls')")
patch("#sheet small{opacity:.7}", "#sheet small{opacity:.7}\n#sheet .looks{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:4px;margin:6px 0}#sheet button.look.look{display:grid!important;justify-items:center;gap:2px;padding:4px 2px!important;background:#3a3038!important;border:2px solid #6b5a4a!important;border-image:none!important;border-radius:8px!important;color:#f4f1de!important;font-size:12px!important}#sheet button.look.look[aria-pressed=true]{border-color:#f6c945!important;background:#57434a!important}#sheet .faces label{display:flex;gap:8px;align-items:center;font-size:13px}#sheet .faces input{width:150px;accent-color:#f6c945}#sheet .faces .row{flex-wrap:wrap;margin:6px 0}\n#sheet .filters{margin:12px 0}#sheet .filters label{display:flex;gap:8px;align-items:center}#sheet .filters input{width:130px;accent-color:#7dffc4}#sheet .filters b{min-width:44px}\n#sheet:has(.filters h3){background:transparent!important}#sheet .filters .slots{gap:0}#sheet:has(.filters) button:is(button,[aria-pressed]){border-width:4px 5px 7px!important;border-image-width:4px 5px 7px!important;padding:0 7px!important;margin:1px!important;min-height:0!important;font-size:13px!important;line-height:1.35!important}#sheet:has(.filters) .shop{gap:2px 8px;margin:6px 0;font-size:13px;line-height:1.25}#sheet:has(.filters) .shop small,#sheet .filters small{font-size:11px;line-height:1.25}#sheet .filters{margin:4px 0!important}#sheet .filters .row{flex-wrap:nowrap;margin:6px 0}#sheet .filters .pick{flex:1;text-align:center;font-size:16px;color:#7a2d0c}#sheet:has(.filters) .filters .row button{padding:1px 14px!important;font-size:16px!important}#sheet .filters label{font-size:13px}")
# shadows are real in 3D, so keep a copy of the floor without the painted ones
patch("  q.fill();p.globalAlpha=.62;", "  q.fill();ground.plain=canvas(ground.width,ground.height);ground.plain.getContext('2d').drawImage(ground,0,0);p.globalAlpha=.62;")
patch("<title>Ruin Runner prototype</title>", "<title>Ruin Runner 2D/3D</title>")

three = (here / 'three.min.js').read_text(encoding='utf-8')
view = (here / 'models.js').read_text(encoding='utf-8') + '</script>\n<script>\n' + (here / 'village.js').read_text(encoding='utf-8').replace('/*PIECES*/', (here / 'village.json').read_text(encoding='utf-8')) + '</script>\n<script>\n' + (here / 'characters.js').read_text(encoding='utf-8') + '</script>\n<script>\n' + (here / 'view3d.js').read_text(encoding='utf-8')
i = src.rindex('</body>')
src = src[:i] + '<script>' + three + '</script>\n<script>\n' + view + '</script>\n' + src[i:]
out = here.parent / 'index-3d.html'
out.write_text(src, encoding='utf-8')
print('wrote', out.name, len(src) // 1024, 'KB')
