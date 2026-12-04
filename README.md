# StageFlow

A desktop app for designing dance formations synced to music. Built with Electron, runs on **Windows** (primary) and **macOS**.

![icon](build/icon.png)

## Features

### Dashboard: sets and segments
- The app opens on a **dashboard** of your **sets** (a show or routine). Each set holds **segments** (one formation timeline each) in running order.
- For each set you see:
  - a **running-order strip** sized by each segment's length, with the total time
  - a card per segment with thumbnails of where everyone **starts** and **ends**
  - a **transition check** between neighbouring segments: the biggest move from one segment's last formation to the next one's first, plus dancers entering or exiting
- Drag segment cards to reorder them, or drop them into another set. You can rename, duplicate or delete segments, and import existing `.stageflow` files.
- A **new segment** continues from the previous one: same dancers and stage, starting where they ended.
- Everything is stored as plain files in `Documents/StageFlow/<Set name>/` (you can change the folder from the dashboard).

### Roster
- The dashboard has a **Roster** tab. Make a roster for each team or cast, and add people with their **colour, gender, height** (type it any way: `5'6"`, `5 6`, `66 in`, `168 cm`, `1.68`) and a **skill level (1–5) for each dance style**. "Add several names" takes a comma-separated list.
- **Dance styles are yours to name.** They start as Hip Hop, Contemporary and R&B; rename them (e.g. HH, Contemp), add more (Jazz, Tap, Heels, …), or remove them. The style list is shared by all your rosters.
- Each segment picks which style it's **rated for** (Dancers tab → Roster). That style's levels drive the stars, the 3D name tags and *colour by skill*.
- **Link a roster to a set** (picker on the set card). The set's first new segment starts with exactly those people, and the ↻ button applies the roster to **every segment** in the set: same-name dancers get the roster's details, and missing people are added at the front of the stage.
- In the editor's **Dancers** tab you can apply any roster to the current segment, and edit each selected dancer's **profile** (gender, height, and skill per style).
- **Who is "Dancer 3"?** Give any dancer a name from a roster:
  - the 👥 button on their row in the Dancers list (always shown for placeholder names like *Dancer 3*), or
  - *Roster person* in their Profile.

  They take that person's name, gender, height and skills and stay linked to the roster; their spots and colour don't change. If that person is already in the segment, the two dancers swap names. **Name "Dancer #" placeholders from this roster** (Dancers tab → Roster) fills every *Dancer 1, Dancer 2…* with people from the chosen roster who aren't in the segment yet, in roster order.
- **Edits go both ways.** Change a name, colour, gender, height or skill in the roster table, or on a roster-linked dancer in the editor, and the roster is updated.
- In the **3D view** each dancer is their real **height**, gets a **build** by gender (narrower shoulders and wider hips for female, broader shoulders for male, neutral otherwise), and shows their **skill** as stars on their name tag.
- In 2D you can **colour dancers by skill, height or gender** (Stage tab → View) to help with placement, with a legend on stage.

### Editor
- **Where everything is:**
  - **Top bar:** ☰ menu, Dashboard, **Save / Undo / Redo**, the **2D · 3D · Split** switch, then **Dancer view** and **Export & share**, the panel toggles, your account and **?** help.
  - **☰ menu** (same on desktop and web), grouped into **File** (dashboard, new, open, save, *Import ▸* music / PDF formations / dance video, export & share, dancer view), **Edit** (undo, redo, copy, paste, select all), **Segment** (stage size & grid, music & beats), **View** (*Stage view ▸* 2D / 3D / Split, show names, snap to the grid, fit the timeline, show or hide each panel) and **Help**.
  - **Left panel = tools for building the segment.** Pick one on the icon strip: **Dancers**, **Arrange**, **Stage**, **Music**, **Choreo**. Click the active icon (or ✕) to fold it away.
  - **Right panel = Properties of what you're on:** **Formation** (name, timing, auto route), **Layers** for this formation, and **Selected dancers** with foldable groups: *Colour & shape*, *Profile* (gender, skill, height), *Path into this formation* and *Choreo*. Folds remember whether you left them open.
  - **On the stage:** the formation chip (top left: click it for a list of every formation, or use its ‹ › arrows), **👁 Display** (top right: show names, show paths, snap to the grid, colour dancers by…), and **🏆 Ranking** (bottom left).
  - **Group formations (formations for only some dancers):** select dancers and click **Group formation** on the timeline bar (or press **G**, or right-click them → *Give them their own formation from here…*). Only those dancers get a formation of their own, starting at the playhead, while everyone else carries on with the main formations. Each group formation is a bar in the **Groups** row, with three parts: moving in (hatched), the hold (solid), and going back to the main formations (hatched). Groups that overlap in time go on separate tracks, so several can run at once and start and end at different times without interrupting each other. While a group formation holds, drag its dancers on the stage to set their spots in it. **Drag the bar** to move it, **drag the lines** to change when they start moving in, arrive, leave and are back with everyone, **click it** to edit its name, times and who's in it, and **right-click** to use, add or take out the selected dancers, duplicate it or delete it (Delete key too). Group formations play in 2D, 3D, video export and on the dancers' phones.
  - **Fine-tune when they move:** right-click selected dancers → *Fine-tune when they move…* to show a Timing row for them under Formations, with a bar for each of their moves between the main formations. Work it like a video editor: **drag a bar** to have them move earlier or later than everyone else (for example, start crossing during the previous formation's hold), and **drag either end** to change when they leave or arrive. Only the selected dancers change; everyone else keeps the formation's timing. Bars on their own timing turn orange, and the formation block shows a **⏱ N** badge for how many dancers have their own timing. With several dancers selected, dragging shifts each of them by the same amount (a dashed outline means their timings differ there). Right-click a bar for *Move with everyone again*, *Leave with everyone* / *Arrive with everyone*, or *Reset all their timings*. Own timings move along when you drag formations, and they show in video export, 3D and the dancers' phone portal.
  - **Timeline toolbar:** play controls, **New formation / Group formation / Delete formation**, then timing options (*Push later formations*, *Time snap*, *Show seconds or counts*), volume, zoom and **Fit** (the whole segment; segments also open this way). Double-click a formation block to rename it.
  - **Right panel order:** when dancers are selected, *Selected dancers* moves to the top so their colour and profile are in reach.
  - **Right-click almost anything:** a dancer or empty spot on stage, a dancer in the list, a formation block, a draft bar, a move clip, or empty timeline. Longer menus are grouped with headings, and related choices open to the side (▸), e.g. *Paste ▸*, *Line up ▸*, *Rotate ▸*, *Reset to ▸*, *Swap these two ▸*, *Path in ▸*, *Auto route ▸*.
  - Longer explanations sit behind small *How it works* links so the panels stay short.
- **Dancers tab:** add, rename and remove dancers (or right-click one). **New dancers start off stage** in the wings (alternating left and right, front to back), so you can bring them on when you need them; select one or more (click, Shift/Ctrl-click, or drag a box on stage), and give names from a roster. Their **colour** (palette or custom), **shape** (circle, square, triangle, diamond, hexagon, star) and profile are in **Properties → Selected dancers**.
- **Arrange tab:**
  - **Rotate** a group around the center of the selection, or the **whole formation** when nobody is selected:
    - drag the round handle above any selected group,
    - or press *Rotate by dragging* (or **R**) and drag anywhere on the stage,
    - or type an exact angle, or use the ±15° / 45° / 90° / 180° buttons.
    - It snaps to 15° steps (Shift = any angle), with a live angle readout.
    - With *Snap dancers to grid* on, rotated dancers land on grid points (hold **Alt** while dragging to place them freely).
  - **Rotate in:** this formation, this and all later formations, or every formation. Each formation turns around its own group center.
  - mirror, line up, space evenly and center tools
  - **Auto route** into this formation or through the whole segment
  - your **Mirror partners** setting
- **Editing while dancers move:** with the playhead in the striped (moving) part of a block, each dancer's end spot shows as a dashed outline. Everything you do there changes the formation they're moving into: drag a moving dancer and they **land exactly where you let go**; drag a dashed outline to nudge it; or use W A S D, rotate or the Arrange tools.
- **Auto route** (Properties → *Auto route*, or right-click a formation): StageFlow decides who goes to which spot of the formation so the total travel from the previous formation is as short as possible. That's an exact optimum, and the straight paths never cross. The formation's shape doesn't change; only who stands where. Dancers who trade spots trade their **whole track for the rest of the segment**: spots, paths, formation layers and move clips (a clip running across the change is split there). With dancers selected, only they trade. *Auto route the whole segment* does every formation in turn. The note shows the saving, and one Ctrl+Z undoes it.
- **View ranking** (🏆 *Ranking*, bottom-left of the stage): scores each dancer over the segment by how much of the time they spend in view, and ranks them against each other.
  - **⊥ Judges:** an upside-down T, made of a band across the front of the stage plus a stem up the centre.
  - **▼ Audience:** a triangle pointing at the audience. Its point sits 1 marker in front of the stage, and it widens toward the back.
  - **Both:** the average of the two areas.
  - **Score (0–100):** worked out moment by moment over the segment, moves included, and averaged. Inside an area you start at full marks, which drop the farther you are from the **front-centre point** of the stage (up to 50% lost at the farthest spot). They drop **more while someone is in front of you** (up to 60% lost when fully hidden). The judges look straight on from the front; the audience looks from the triangle's point. Outside the area or off stage scores 0. Each row shows the score, a bar against the leader, and how far above or below the average that dancer is.
  - *Adjust shapes & scoring…* also has sliders for those two penalties.
  - Click a dancer to select them and see how much of the time they're in the area, how much they're behind someone (and mostly whom), and which formations they're well seen or hardly seen in.
  - *Show areas on stage* shades the areas. *Adjust shapes…* changes their size and how far in front of the stage the triangle's point sits (saved with the segment). Drag the panel by its title.
- **Drafts:** try another version of part of the routine without losing the original.
  - Right-click a formation in the timeline → **Make a draft of this formation** (or *from here to …* for several), or right-click empty timeline space → **Make a draft starting here**.
  - The draft's formations show in green, with a bar in the **Drafts** row. Edit them like any formation: move people, add formations, change timing.
  - The bar's **tick box** switches between the draft and the original for that stretch.
  - **When a draft ends**, everyone carries on along the original timeline. A dancer standing on an original spot takes over that spot's track (its later spots, paths, layers and move clips). If the spots differ, each original spot goes to the closest dancer. Right-click the bar → *Re-match dancers after the draft* after more edits.
  - **Keep this draft** makes it the real timeline. **Delete draft** brings the original back. Drafts are saved with the segment.
- **Right-click a formation block** for a grouped menu: Formation (go to, rename, duplicate, new after), Copy & paste, Everyone in it (mirror, flip, reset to ▸, auto route), Draft, and Delete.
- **Mirror partners:** move someone who has a partner at the same depth on the other side of center, and StageFlow asks *"Mirror this for …?"*. Choose **Mirror** (or press **Tab**), **Always** (do it automatically from now on) or ✕ (stop asking). **Tab** mirrors your latest move for the partner any time, even when the prompt is switched off or has faded. You can change this any time in Arrange → *Mirror partners*.
- **Timeline scrolling:** scroll the timeline during playback and it stays where you put it; it follows the playhead again when the playhead comes back into view, or when you press play or click the timeline.
- **Saving:** a small notice confirms every save ("Saved to StageFlow Cloud — your team has it · everything's up to date"), or explains what went wrong. StageFlow **auto-saves every 5 minutes** when there are unsaved changes; a brand-new segment file needs one Ctrl+S first to choose where it goes.
- **Dancer view** (top bar): opens this segment exactly as a dancer sees it on their phone (view only: pick a name, follow their spots, audience or dancer perspective). For a whole set, use the set's dancer link (set card → Share → Get the dancer link).
- **Copy & paste:** select dancers and press **Ctrl+C** (⌘C on Mac) to copy their spots; with nobody selected it copies the whole formation. Go to any formation, in this segment or another segment or set, and press **Ctrl+V**. **Ctrl+Shift+V** pastes it as a new formation, and **Ctrl+D** duplicates the current formation. Copied dancers are matched by name (or roster member); ones the segment doesn't have yet are added and wait in the wings in the other formations.
- **Right-click the stage** for: *Copy & paste* (copy, *Paste ▸* here / mirrored / as a new formation); *Move* the selected dancers or everyone (mirror, flip, *Line up ▸*, *Rotate ▸*, *Reset to ▸* the previous or next formation, *Swap these two ▸* in this formation or to the end, *Path in ▸*, *Auto route ▸*); shortcuts to the selected dancers' colour, profile, choreo or a new layer; and the *Formation* (duplicate, new after, rename, draft, delete).
- **Layers (Properties → Layers):** a layer is a group of dancers that is different **in one formation only**.
  - Select dancers, then *New layer from N selected*.
  - Give the layer a **colour** (a costume or prop change) and/or a **shape**, or a different **move clip** in 3D (their own choreo for that section; it plays from the start of the block's move-in until the block ends, optionally mirrored).
  - Hide a layer with its dot, rename it by double-clicking, or change who is in it (*Set to selection*, *+ / − selected*).
  - The timeline block shows how many layers it has. Layers show up in 2D, 3D, video, PDF, teach mode and the phone viewer.
- **Off stage (wings):** the grid carries on past the stage, through a darker **wing** at each side and one marker behind, so you can park dancers off stage and plan exactly where they come on and go off. Off-stage spots snap to the same grid, and the marker numbers continue (5, 6 …) across the bottom. Set the size in **Stage → Off stage (wings)** (2 markers each side by default, 0 = stage only). Put a dancer further out and the view widens to keep them in sight. Video, PDF and the phone viewer show the wings too.
- **Names on the stage** sit under each dancer. Where that would cover another dancer or most of another name (a line waiting in the wings, a tight cluster), the name moves beside the dancer. In a very small view, names with no room are hidden; selected or hovered dancers always show theirs, and hovering any dancer shows their name.
- **Stage:** width and depth (feet or meters), columns, rows and subdivisions, and which side the audience is on. *Call out spots in* switches between **markers** and distance. *Movement* sets how dancers travel (smooth or linear).
- **Music:** MP3, M4A, WAV, AAC, OGG/Opus, FLAC, or the sound from an MP4/MOV, with a waveform on the timeline. Load it with the button, or drop the file onto the Music card or the timeline's music row. The audio is saved with the segment. Apple Lossless (ALAC) M4A files can't be played by browsers; StageFlow says so and explains how to convert them to an AAC version.
- **Tapped beats (Music tab → Beats):**
  - Press **Tap beats**; the music plays, and you hit **Space** on every beat (Enter or Esc to finish).
  - **Sections that don't start on an 8-count:** press **1** (or **Shift + Space**, or right-click the tap pad) on the beat where the new section starts. It's tapped as a beat, and counting restarts there at "1" of a new 8-count; the 8-count before it can be short (e.g. a 4-count bridge). Later you can add or remove these at the playhead in the Beats card; they show as red marks on the music row.
  - **Even out** turns your taps into a steady tempo, and **Fill whole song** continues it to the end. You can nudge all beats ±20 ms and choose which count your first tap was.
  - The timeline shows every beat with **8-count** numbers.
  - **Show: Counts** displays and accepts formation timing as counts (`3·5` = 8-count 3, beat 5; `3·5&` = the "and"). Exact times are kept underneath, so formations stay locked to the music.
  - **Snap: Beats / Half beats** makes formation edges land on your beats.
- **Time-based timeline (exact seconds):**
  - Each formation block is a striped **movement** part followed by a solid **hold**.
  - Drag the divider (arrival) and the right edge (leaving). Edges snap to the playhead.
  - Type exact times in the Properties panel, or use the pin buttons to set any time to the playhead.
- **Paths:** straight or curved; drag the round handle to shape a curve.
- **Import from PDF:** turn a formation slideshow exported from Formi (or a similar app) into formations, one page each.
  - StageFlow finds the stage area, the coloured dancer dots and the names printed with them (or in a colour legend), and matches dancers across pages.
  - A preview shows what was found, and you can drag the stage corners if the edges were missed.
  - Timing isn't imported; formations get default lengths you can adjust.
- **3D view:** 2D / 3D / Split. Dancers are natural-proportion human figures (a rigged mannequin in each dancer's colour) that breathe while standing and walk between spots. Orbit the camera, then snap back to **Audience**, **Judges**, **Top**, **Side** or your saved **★ My view**.

### Choreo: skeleton from video
- In the **Choreo** tab, load videos of someone dancing (MP4, MOV or WebM; phone videos are fine). **Pick as many as you like at once, or drop them onto the Choreo tab**: they queue up and are analyzed one after another ("Video 2 of 5"), with an *Up next* list where you can take one out. Picking more while one is running adds them to the queue. *Cancel* stops the current video and clears the queue. StageFlow tracks their full skeleton frame by frame with Google MediaPipe Pose. It runs fully offline because the models ship with the app.
- How the capture keeps moves clear:
  - **Best detail** uses the large pose model and analyzes every frame (30 fps).
  - **Fingers & head (more joints)**, on by default: StageFlow cuts close-ups of each hand and the face out of the full-resolution frame and tracks **21 joints per hand** (every knuckle of every finger) and the head's **turn, nod and tilt** (face mesh). Hands or a face that can't be seen fade back to the body-only pose instead of jumping. Analysis takes about twice as long.
  - Hidden limbs (an arm behind the body during a turn) are filled in from the frames around them.
  - A zero-lag adaptive filter removes jitter without softening fast hits and kicks.
  - **Jumps** are measured from how far the feet leave the floor.
  - The start and end are **trimmed automatically** when the dancer walks in or out of frame.
- The result is a **move clip**. Select dancers, put the playhead where the move starts and press **+**. The clip appears on the **Choreo** lane of the timeline, where you can drag it, mirror it, or trim it from **either end**: drag the left edge to start later in the video (the end stays put), the right edge to stop earlier. Make and place as many clips as you want. **Overlapping moves on the same dancer:** the one that starts later is on top, with a short crossfade (0.15 s) where it starts and ends, so a dancer goes back to the move underneath when the later one finishes.
- Move clips are saved in a compact form (about half the size of before, with no loss of detail), so projects with many clips save and sync faster. Deleting a move clip also removes its placements, layers and swapped-in stretches, and formation layers that used it go back to the usual move.
- In the 3D view, those dancers perform the move. Arms, hands, **every finger joint**, legs, feet, the spine (in three segments), head turns, nods and tilts, crouches and jumps are all driven by the tracked skeleton, blended smoothly in and out of their walking.
- **Who does what:** select dancers and look at **Properties → Choreo at the playhead**. Each dancer on stage can do **any move clip**, **mirrored or not**, or no choreo, and *All on stage* sets everyone selected at once. A changed move keeps the same stretch of music.
- **Choreo layers (a move over the usual one):** in the Choreo tab, select dancers, put the playhead where it should start, and press the orange **◆** on a move clip. The layer goes on its own orange lane at the bottom of the timeline's Choreo row. While it runs, those dancers do the layer's move instead of their usual one, and when it ends they **go straight back** to their usual move (a tenth of a second blend, so nothing jumps). Click the layer to set **which part of the video** to use (From / To, in seconds of the clip), when it starts, **who** does it (tap names, or *Selected dancers*) and mirroring. On the timeline, drag it to move it, drag its **left end** to trim the start of the video and its **right end** to trim the end. Right-click for Go to start, Select its dancers, Put it on the selected dancers, Mirror, Duplicate and Delete (Delete key too). Overlapping layers: the one that starts later wins. Layers are also listed in the Choreo tab, and Properties → Choreo says when a selected dancer is on one.
- **Choreo edits are bars on the clip:** every change to a placed move shows as a small bar under the clip's name in the timeline's Choreo row: **purple** = mirrored stretch, **yellow** = facing (turn), **green** = swapped move (a different clip, or *No choreo*, for some dancers). **Drag the middle** to move a bar, **drag either end** to make it longer or shorter (snaps like everything else; hold Shift to skip snapping), **click** it to edit (from / to, who it applies to, which way to face, which move to swap in, mirrored), and **right-click** for Go to start, Select those dancers, Duplicate and Delete. A selected bar also deletes with the Delete key. Add new ones from the clip's right-click menu → **Add at the playhead**: they apply to the dancers you had selected, or everyone in the clip. Picking a different move for a dancer under *Properties → Choreo* adds a swapped-move bar across the whole clip; drag its ends to swap only part of it. The row grows taller to fit the bars.
- **Facing (turn someone around):** select dancers doing a move, then in *Properties → Choreo* use the **Facing** arrows. They match the 2D stage: ↓ is the audience, ↑ is upstage (back to the audience), ← / → are stage right / stage left, and the corners are diagonals. **Whole move** turns them for their entire move. **From here** turns them at the playhead, and they stay that way until the next turn or the end of the move. Turns take the shorter way round over about half a second, show as yellow ticks on the clip in the timeline's Choreo row, and are listed under the arrows (✕ removes one). They follow the dancer through Auto route and drafts, and when a move is split.
- **Mirror for a stretch only:** under *Choreo at the playhead*, set **From** and **To** (counts or seconds; the pin buttons use the playhead), then click **Mirror … for this stretch**. Only the selected dancers flip left ↔ right, and only between those times. Their move switches back afterwards with a short blend, and the clip isn't split or replaced. Stretches show as purple stripes on the clip in the timeline's Choreo row; remove one with its ✕. They follow the dancer through Auto route and drafts.
- **Off stage = no choreo.** A dancer more than about 2 ft (0.6 m) past the stage edge (in the wings, or off the front or back) never performs a move. The move fades out as they walk off and back in as they walk on.
- **Look (3D toolbar):**
  - **Clay** (default): smooth, softly lit bodies in each dancer's colour, with studio lighting, soft shadows and a contact shadow under the feet that fades during jumps.
  - **Mannequin**: the earlier look, with dark metal joints.
  - **Trails**: fading ribbons behind the hands and feet while a move clip plays, so you can see the shape of each move. They also show in 3D video exports.

### Share with dancers (phone viewer)
- **Export → Share with dancers** makes a link and a QR code. The segment's dancers, formations and paths are packed into the link itself (music isn't), so nothing is uploaded anywhere.
- Dancers open it on their phone (built for iPhone), tap their name, and step through the segment (swipe or ‹ ›):
  - **their spot** in every formation, where they come from and where they go next, with times
  - their **whole path**: numbered spots, with this formation's move highlighted
  - who they're **directly behind** (or who is behind them), who's **in line with them** on the same row, and any **diagonal** they're on with 2 or more other people
  - **Audience** view, or **Dancer** view (the stage turned around, as they see it facing the audience)
  - ▶ playback of their move in, or of the whole segment from that point
- One-time setup so links work: in the GitHub repo go to **Settings → Pages → Build and deployment → Source: GitHub Actions**. The *Publish phone viewer* workflow then puts the viewer at `https://alexunderscorem.github.io/stageflow/`.

### Spot numbers
Spots everywhere in StageFlow (properties panel, PDF, teach mode, phone viewer) are written **(x, y)**, in **markers** by default:
- **One marker = one stage division** (Stage tab → columns across, rows deep). On a 40 × 30 ft stage with 8 columns and 4 rows, a marker is 5 ft across and 7.5 ft deep. The stage edges are numbered in markers too.
- **x**: markers from center. Left is negative, right is positive (as seen from the audience).
- **y**: markers from the front edge of the stage.
- In-between spots are shown in quarters: ¼, ½, ¾.

For example, **(−2, 1½)** reads "2 markers left of center · 1½ markers from the front". Switch *Stage → Call out spots in* to **Distance** for feet or meters, e.g. (−4, 6) = 4 ft left of center, 6 ft from the front.

### Export & share (top-right button or Ctrl + E)
- **Video:** plays the segment in real time with its music and records it as MP4 (or WebM), at 720p or 1080p, for the whole segment or only the current formation. Choose the **view**:
  - **2D stage:** the audience's view (audience at the bottom), or the dancers' view (from the stage, turned round).
  - **3D:** Audience, Judges, Top (bird's-eye), Side, your **★ saved view**, or the camera exactly as it is in the 3D view right now.

  Your last choice is remembered.
- **PDF:** one landscape page per formation with the final positions and a call-out table for every dancer (e.g. *SR 4 · DS 2 — 4 ft Stage Right, 2 ft Downstage*).
- **Teach mode:** a separate window that steps through the formations.
  - Each dancer's spot is shown as a large call-out, with where they come from.
  - **Focus on** a single dancer to highlight them.
  - Turn on **Follow main window** to stay in sync with the editor's playhead.
  - Print it for rehearsal.
- **Image:** PNG of the stage as it looks on screen.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| W A S D | Move selected dancers one grid step (Shift = fine) |
| ← / → | Previous / next formation. Press again quickly to keep stepping, even while playing (the first ← restarts the formation you are in) |
| ↑ / ↓ | Volume up / down |
| Space | Play / pause (records a beat while tapping beats) |
| R | Rotate mode for the selected dancers |
| N | New formation after the current one |
| C | Toggle curved path for selected dancers |
| V | Cycle 2D / 3D / Split view |
| Alt + drag | Move dancers without snapping |
| Shift + drag (timeline) | Drag times without snapping |
| Delete | Remove the selected move clip from the timeline |
| Ctrl + A / Esc | Select all / clear selection |
| Ctrl + Z / Ctrl + Shift + Z | Undo / redo |
| Ctrl + S / E / H | Save / export / dashboard |

## Web app, your team, and the dancer portal
StageFlow is hosted on this repo's GitHub Pages:

| Address | Who | What |
| --- | --- | --- |
| `https://alexunderscorem.github.io/stageflow/app/` | Your team (choreographers) | The full editor in the browser; nothing to install. |
| `https://alexunderscorem.github.io/stageflow/#p=…` | Dancers | The **dancer portal**: a private, view-only link per set, made for phones. |
| Releases / Actions artifacts | Anyone on your team who wants it | The Windows / Mac desktop app (works offline, syncs with the same sets). |

- **Only your team gets in.** The web address itself is public (GitHub Pages always is), but nothing loads without signing in, and only emails on your team list can sign in to work. The first person to sign in becomes the **admin** and adds the others (Account → *Your team*). Remove someone and they lose access straight away.
- **Everyone on the team can open and edit every set, at any time**, whether or not you're around. Changes are live in the web app (it picks up teammates' saves every few seconds and reloads the open segment if you have no unsaved changes). The desktop app syncs automatically (every 2 minutes, at start-up and after saving).
- **Nothing is lost when two people edit the same segment:** the first save wins, and the other person's version is kept as "*name* (my edits)".
- **Dancer portal:** set card → **Share** → *Get the dancer link*. Send the link or let them scan the QR code. They tap their name once, then see every segment of the set in running order, their spot in each formation, who they're behind or in line with, and their moves. It's view-only, needs no account, refreshes itself when you change something, and keeps a copy on the phone for when there's no signal. *New link* stops the old one working, and *Turn off* disables it.
- **Copy link (works even if the cloud is down):** Share → *Make a copy link* packs every segment's formations into the link itself. Anyone can open it, at any time, with no sign-in and no server. It's a snapshot, so make a new one after changes. Keep it as a backup to the live dancer link.
- **Keeping the cloud awake:** free Supabase projects pause after about a week without use, which stops sign-in and live dancer links. The *Keep StageFlow Cloud awake* workflow (GitHub Actions) makes one tiny read-only request every two days so that doesn't happen. If it ever fails, its run shows a warning telling you to restore the project in Supabase.
- Sign-in is a 6-digit code sent by email; there are no passwords. Rosters and dance styles follow your account, and music is stored with the set.
- It all runs on a free Supabase project you own. **Set-up guide: [docs/cloud-setup.md](docs/cloud-setup.md)** (about 15 minutes, once). Background research: [docs/cloud-sync-research.md](docs/cloud-sync-research.md).
- **Nothing is kept on your computers.** Once a cloud project is connected, the desktop app works straight from the cloud too, like the web app. Sets made earlier on a computer show a **Move to the cloud** button on the dashboard: it uploads them (and your rosters), then puts the local copies in the recycle bin / trash.
- **Import:** the dashboard's **Import** button (or dropping files onto the dashboard) uploads a zipped StageFlow library folder, or loose `.stageflow` files, into the cloud. It brings in the sets, segments, music, move clips, rosters and dance styles. A set whose name is already taken comes in as "*name* (imported)".
- Without a cloud project, the desktop app falls back to a local library folder, and single-segment phone links (Export → Share with dancers) still work.

## Download / run

### Prebuilt apps
Every push to `main` builds the apps with GitHub Actions. Open the [**Actions** tab](https://github.com/AlexunderscoreM/stageflow/actions), pick the latest run, and download:

- `StageFlow-Windows` contains
  - `StageFlow-Setup-x.y.z.exe`: installer
  - `StageFlow-x.y.z-portable.exe`: a single file that runs with no install
- `StageFlow-macOS` contains a `.dmg`

Pushing a tag like `v0.2.0` also attaches these files to a GitHub Release.

> The builds are not code-signed. On Windows, if SmartScreen warns, click **More info → Run anyway**. On macOS, right-click the app → **Open** the first time.

### From source
Requires [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm start            # run the app
npm run dist:win     # Windows installer + portable exe in dist/
npm run dist:mac     # macOS dmg (run on a Mac)
```

## Project layout

```
main.js          Electron main process: window, app:// protocol, menus, dialogs, library (sets/segments), PDF
preload.js       Safe bridge between the window and the file system
src/index.html   UI layout (dashboard + editor)
src/app.js       Editor: stage, timeline, playback, editing, panels
src/dashboard.js Dashboard: sets, segments, running order, transition check
src/view3d.js    3D view (three.js): stage, human figures, camera presets, pose retargeting, video renderer
src/choreo.js    Choreo tab: video pose analysis (MediaPipe), filtering, jump detection, move clips
src/pdfimport.js Import formations from a PDF slideshow (pdf.js)
src/beats.js     Tap-along beat recording and clean-up
src/roster.js    Rosters: storage, heights, applying to segments, dancer profiles
src/cloudui.js   Cloud account, sign-in, sharing and sync UI
cloud.js         Cloud sync engine (main process, Supabase)
cloud/schema.sql Database tables + security rules for the cloud project
src/models/      Rigged human model used for the 3D dancers
src/export.js    Export: video, PDF, teach mode, PNG
src/teach.html   Teach-mode window (+ teach.js)
src/viewer/      Phone viewer for share links (published with GitHub Pages) + link encoder
src/render2d.js  Canvas renderer shared by exports, teach mode and thumbnails
src/vendor/      three.js, pdf.js and MediaPipe Tasks Vision + pose models (bundled so the app works offline)
```

## Third-party

- [three.js](https://threejs.org) — MIT
- [supabase-js](https://github.com/supabase/supabase-js) — MIT
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) — MIT
- [pdf.js](https://mozilla.github.io/pdf.js/) — Apache 2.0
- X Bot character (Mixamo, via the three.js examples) — used for the 3D dancers
- [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) and the Pose, Hand and Face Landmarker models — Apache 2.0 (see `src/vendor/mediapipe/NOTICE.txt`)
