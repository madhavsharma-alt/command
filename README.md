# Santa 2050

A six-screen Christmas film where the story runs from one display to the next, plus a cartoon loop for 10 to 12 displays.

## The story

Christmas Eve 2050. Everyone has AI agents, even children. Aarav, 8, has Pip: a small brass orb with glowing blue eyes. He leaves every screen through the right edge and arrives on the next one from the left, with Pip's light crossing the gap.

| Screen | Scene (15s) | What happens |
|---|---|---|
| 1 | The Question | "Mom, where is Santa? I want to meet him!" Nobody has ever found him. Aarav wakes Pip and runs. |
| 2 | The Search | A thousand agents race around a hologram Earth and find Santa's factory at the North Pole. |
| 3 | The Journey | Hover-sled under the aurora. A whiteout. Pip lights the way. |
| 4 | The Clue | Santa's study is empty, but the cocoa is still warm. Through the telescope: "Santa is on the Moon!" |
| 5 | The Rocket | In Santa's empty workshop he and the agents build a spaceship, then he runs off to fly it. |
| Live | Launch | Every screen shows "Lift off!" and plays the launch sound for 30 seconds while the real rocket and conveyor take over. |
| 6 | The Gift | The only Moon scene. In his space suit he finds Santa, gets his present, and "Merry Christmas" lights up the sky. |

Then every screen shows "Merry Christmas!" for 10 seconds and the story starts again. Change `LIVE` and `END` in `public/timeline.js` for longer or shorter pauses.

**Bay layout:** screens left to right, with the cardboard rocket and the conveyor between screens 5 and 6, on the side he runs towards.

## Play it on a computer

Needs [Node](https://nodejs.org) 20.11 or newer and Google Chrome. Install once (about 320 MB):

    npm install -g https://github.com/madhavsharma-alt/command/archive/refs/heads/main.tar.gz

Then:

| Command | Full screen on this computer |
|---|---|
| `santa wall` | all six story screens together |
| `santa wall 3` | only story screen 3 (1 to 6) |
| `santa factory` | all four factory screens together |
| `santa factory 2` | only factory screen 2 (1 to 4) |

After installing, it plays without internet. For a real wall, run `santa wall 1` on the first computer, `santa wall 2` on the second, and so on. Single screens follow the time of day, so they stay in step as long as every computer sets its clock automatically. They join wherever the show is at that moment.

To stop, quit the browser (Mac: Cmd+Q, Windows: Alt+F4), then press Ctrl+C in the terminal if it is still running.

## Or run every display from one computer

Install on one computer only, then run `santa story 6` (or `santa fun 12` for the cartoon loop).

**Each display** needs only Chrome and the same network. `santa` prints the exact lines to run; N is the screen number, 1 = leftmost:

    curl -s http://SERVER-IP:8050/screen.sh | sh -s N                             # Mac, Linux
    & ([scriptblock]::Create((irm http://SERVER-IP:8050/screen.ps1))) N           # Windows PowerShell

Several displays on one computer: `curl -s http://SERVER-IP:8050/screen.sh | POS=1920,0 sh -s 2`, where POS is that display's top-left corner. On Windows set `$env:POS = "1920,0"` first.

**Two walls from one server.** The story wall and the factory wall can run at the same time:

| Wall | Displays | Preview | On each display |
|---|---|---|---|
| Story | 6 | http://localhost:8050/wall | the lines above |
| Factory line | 4 | http://localhost:8050/factory | `curl -s http://SERVER-IP:8050/screen.sh \| MODE=factory sh -s N` (Windows: first `$env:MODE = "factory"`) |

The factory is one conveyor through all four displays, running right to left. From left to right, set them up as 4 Send, 3 Wrap, 2 Paint, 1 Make, side by side with thin edges. It repeats every 12 seconds without a visible jump.

Type `story`, `fun` or `restart` in the server window to switch every screen together. Restarting the server reloads every screen. Preview all screens on one page at http://localhost:8050/wall.
