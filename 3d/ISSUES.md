# Issues for the 2D/3D version

## Owner decides
1. Which camera look: A classic tilt, B corner diorama, C low and close.
2. Should players be able to turn the camera (Q and E), or stay fixed?

## Known gaps in 3D
- Still flat cards: crows, mice, pets, arrows, name labels and small pickups.
- The hero pictures in the menus, party icons and title screen are still the 2D sprites.
- Reflections and light beams switch off by themselves if the game runs below about 33 frames a second. They come back on a reload.
- Huts and trees turn see-through when they cover your hero. Walls do not, because that is the Ghost Charm's job.
- Walls can hide heroes, most of all in looks B and C. The Ghost Charm (see through walls) does not work in 3D yet.
- Rain puddles and splashes are missing; the painted pools are there.
- Not tested: speed on a real graphics card, phones and touch, and online play with a second person.

## Already in the original game (index.html), not caused by 3D
- The yellow messages and the big map (M) draw at half size, up and left of centre. There is one `g.restore()` too many in
  `draw()`, just before `if(showMap)`. Small fix, waiting for a yes.
- No licence on record for the watchtower art or the font, and the GitHub repo is public. Sort this before release.
- The game is one file with shared global state, so every new feature gets riskier. Splitting it up is the next big clean-up.
- Online play only works inside claude.ai. A public release needs its own server.
