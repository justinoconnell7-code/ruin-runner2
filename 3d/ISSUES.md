# Issues for the 2D/3D version

## Owner decides
1. Which look: A classic tilt, B corner diorama, C low and close.
2. Should the camera turn freely in play, or stay fixed? A fixed camera needs much less art.
3. Heroes and monsters: stay as flat sprites, or get extra drawn directions later? They only have front and back now,
   so a turned camera never shows a true side view.

## Known gaps in 3D
- Huts, towers, trees, fences, shop stalls and lamps are flat cards. Town houses are real 3D.
- Walls can hide heroes, most of all in looks B and C. The Ghost Charm (see through walls) does not work in 3D yet.
- Climbing with picks and boots shows the hero moving up, without the tool animation.
- Rain puddles and splashes are missing; the painted pools are there.
- Not tested: speed on a real graphics card, phones and touch, and online play with a second person.

## Already in the original game (index.html), not caused by 3D
- The yellow messages and the big map (M) draw at half size, up and left of centre. There is one `g.restore()` too many in
  `draw()`, just before `if(showMap)`. Small fix, waiting for a yes.
- No licence on record for the watchtower art or the font, and the GitHub repo is public. Sort this before release.
- The game is one file with shared global state, so every new feature gets riskier. Splitting it up is the next big clean-up.
- Online play only works inside claude.ai. A public release needs its own server.
