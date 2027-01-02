import json
glsl=open('essence.glsl').read()
# name, what it is, hue main, hue accent, sat, dark, [rings,width,speed,ragged],[top,tail,core,wisp],[corona,sparks,rainbow,glow]
V=[['Soul','Closest to your picture. Liquid light inside, silk ribbons, a flame on top and a dripping tail.',212,205,.95,0,[5,1.0,.55,1.0],[.52,.42,0,0],[0,1.0,0,1.0]],
['Ember','Burns tall. Big standing flames, short fast ribbons, a molten core.',14,40,1,0,[4,1.15,.85,1.35],[.72,.18,0,0],[0,.8,0,1.15]],
['Tide','Water on a thread: the ribbons carry drops and hardly tear.',186,176,.95,0,[5,1.05,.48,.45],[.24,.5,0,3],[0,.8,0,.95]],
['Verdant','Ribbons swell and pinch like leaves on a vine.',132,84,.85,0,[6,1.0,.42,.7],[.34,.34,0,2],[0,.9,0,.95]],
['Storm','Zigzag ribbons and white veins that crackle through the core.',50,56,1,0,[6,1.0,1.05,.5],[.28,.2,1,1],[.25,1.6,0,1.1]],
['Void','Light falls in instead of out. Black heart, bright edge, one white point.',274,290,.95,1,[5,.9,-.5,1.3],[.42,.42,2,0],[0,1.0,0,1.05]],
['Frost','A cut crystal that turns slowly, with thin cold mist round it.',196,200,.55,0,[4,.72,.3,1.1],[.3,.36,3,0],[.35,1.5,0,.9]],
['Blood','Heavy, thick ribbons close to the orb, and veins that beat.',352,4,1,1,[5,1.5,.38,.75],[.26,.62,1,0],[0,.4,0,1.0]],
['Sun','A breathing ring of rays. The brightest of all: for bosses.',40,48,1,0,[4,.95,.5,.9],[.4,.24,0,0],[1.0,1.3,0,1.3]],
['Blossom','Wide, soft ribbons that drift like petals.',328,344,.85,0,[6,1.35,.34,.55],[.36,.3,0,2],[0,1.2,0,1.0]],
['Phantom','Almost only wisps. You can see through the heart of it.',160,170,.28,0,[7,.85,.45,1.6],[.62,.6,4,0],[0,.8,0,.85]],
['Prism','Every colour at once, always moving. For the rarest drop in the game.',200,300,1,0,[6,1.05,.6,1.0],[.5,.42,3,0],[.45,1.7,1,1.15]]]
html=open('page.html').read().replace('/*GLSL*/',json.dumps(glsl)).replace('/*VARIANTS*/',json.dumps(V))
open('index.html','w').write(html)
