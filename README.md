# The Royal Gateway — Wedding Invitation Template

A mobile-first Rajasthani palace wedding invitation: a carved peacock gate that opens in 3D,
a sunset palace hero, a scratch-to-reveal date, jharokha portrait frames, velvet scroll
ceremonies, a 3D gallery, venue cards with maps, RSVP and a wishes wall.

Every word, date, photo and link comes from **one file**: `data/invitation.json`.
The HTML, CSS and JavaScript are the theme — hand them to a customer and only edit the JSON.

```
Wedding-Invitation/
├── index.html
├── data/
│   └── invitation.json      ← all customer content lives here
├── css/
│   └── style.css            ← theme styles, palette, animations
├── js/
│   └── invitation.js        ← renders the JSON and runs interactions
├── assets/
│   ├── images/              ← hero, gate, scroll, gallery, family portraits
│   ├── videos/              ← optional intro film (unused by default)
│   ├── music/               ← background music (wedding.mp3)
│   └── fonts/               ← Cinzel Decorative, Great Vibes, Cormorant, Inter
└── README.md
```

## Preview it

The page loads its content with `fetch`, so it must be served over HTTP (opening
`index.html` directly with a double-click will not work):

```bash
# any one of these, from this folder
python -m http.server 8080
npx serve .
```

Then open <http://localhost:8080>.

## What to edit in `data/invitation.json`

| Key | Controls |
| --- | --- |
| `couple` | Names on the gate, hero, couple cards, RSVP and closing. `heroKicker` is the small script line above the names, `hashtag` is the closing hashtag. |
| `families` | Parents lines, "The Groom / The Bride" labels, side titles and the `members` lists (role + name) shown in "Our Family". |
| `wedding` | `date` / `dateTime` drive the countdown, `displayDate`, `longDate`, `day`, `time`, plus the scratch-card wording. |
| `venue` | Main venue, address and map links. |
| `events` | The velvet scroll ceremonies. `enabled: false` hides one; `emoji`, `note` and `dressCode` are optional. |
| `story` | Love-story milestones (year, date, title, text, photo, focus point). |
| `gallery` | Gallery photos, captions and `focus` (CSS `object-position`, e.g. `"50% 30%"`). |
| `venues` | The ornate venue cards. Add `mapEmbedUrl` with a Google Maps embed URL to replace the decorative map with a live map; `mapsUrl` powers "Get Directions". |
| `rsvp` | Field labels, attendance options, guest limit, success message and the WhatsApp number that receives replies. |
| `wishes` | Seed wishes on the wall + the "Leave a Wish" wording (new wishes are stored in the guest's browser). |
| `contacts` | Family members guests can call or WhatsApp. |
| `media` | `backgroundMusic` (mp3 path), `heroImage` (couple portrait), `musicTitle`. |
| `settings` | Turn whole sections on/off: countdown, scratch, story, events, gallery, map, family, music, RSVP, wishes, contacts, petals. |
| `labels` | Every section kicker, heading and button label — change these to translate the invitation or reword it. |

### Swapping photos

Drop new files into `assets/images/gallery/` and point to them, for example
`"src": "assets/images/gallery/my-photo.jpg"`. Portrait photos look best at
roughly 3:4 or taller; the jharokha arches crop from the centre, and the
`focus` value moves the crop.

### Music

Put an MP3 at `assets/music/wedding.mp3` (or change `media.backgroundMusic`).
The floating music button appears automatically once the file exists. Music
starts when the gate opens; browsers may block it, in which case the button
lets the guest start it.

### Maps

Paste a Google Maps **embed** URL (Google Maps → Share → Embed a map → copy the
`src` of the iframe) into `venue.mapEmbedUrl` or `venues[].mapEmbedUrl`.
Leave it empty to keep the styled decorative map.

## Colours and fonts

The palette is defined once at the top of `css/style.css`:

```css
--rgw-background: #ffe4b3;  /* warm cream   */
--rgw-primary:    #9e141e;  /* deep maroon  */
--rgw-gold:       #dea645;  /* gold         */
--rgw-gold-deep:  #b16f23;
```

Fonts: Cinzel Decorative (headings), Great Vibes (script), Cormorant Garamond
(reading text), Cinzel (small caps), Inter (UI labels). All are self-hosted in
`assets/fonts/`, so the invitation works offline once served.

## Notes

- Countdown uses the guest's own clock and stops at zero.
- RSVP and wishes are stored locally in the guest's browser; the RSVP button
  also opens WhatsApp with the reply pre-filled when `sendToWhatsApp` is true.
- The theme respects `prefers-reduced-motion` and skips the gate and ambient
  animation for those guests.
