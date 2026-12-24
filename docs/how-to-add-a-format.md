# How to add a format

A format is a folder in `src/quiz/formats/<name>/`. It holds its manifest, its own round (the way it draws a
question) and a `register.tsx` that publishes its compositions. Everything else — the episode's segments, the
transitions, the camera, the sound, the backdrop and the grade — comes from the shared player in
`src/quiz/formats/_shared`.

A format never imports another format (the layer check enforces it). The shared player is the only thing a format
builds on.

## The files

```
src/quiz/formats/<name>/
  format.json          the manifest: name, variant, timings, segment toggles, part rule
  sample.ts            a sample episode (with its copy) used by the compositions
  <Name>Episode.tsx    the player: the shared player plus this format's round
  <Name>Round.tsx      the round (optional: the shared default round works as it is)
  register.tsx         the compositions: Full, one per part, and a Preview
  index.ts             the folder's exports
```

## 1. The manifest

```json
{
  "name": "my-format",
  "variant": "base",
  "description": "One line about the format.",
  "timings": {"introSec": 1.4, "readSec": 1.2, "timerSec": 8.0, "revealSec": 3.0},
  "segments": {"hook": true, "rules": true, "levelCards": true, "scoreCards": true, "scoreboard": true, "outro": true},
  "parts": {"by": "level"}
}
```

`name` must match the folder name. `variant` is the theme variant (`base`, `gta6`, `nfl`, `dontsay`, `christmas`).
The timings sit under the episode's own, so an episode can still change them.

## 2. The episode and its copy

The episode file (JSON) holds the questions **and every word the video shows**, in a `copy` object:

```json
{
  "schema": 1,
  "format": "my-format",
  "title": "My Quiz",
  "levels": [{"id": "l1", "name": "Round 1", "timerSec": 8}],
  "questions": [{"id": "q1", "level": "l1", "prompt": "Which one?", "options": ["A", "B"], "answer": "A"}],
  "copy": {
    "hook": {"eyebrow": "Quiz Matrix", "facts": ["5 questions"]},
    "rules": {"heading": "How to Play", "rows": [{"icon": "rule", "label": "Pick", "value": "One answer"}]},
    "levelCards": {"l1": {"subtitle": "The first round"}},
    "scoreCards": {"l1": {"heading": "Round 1 Complete", "line": "That is the first round done."}},
    "scoreboard": {"heading": "Final Rank", "ranks": [{"name": "Top", "range": "5"}]},
    "outro": {"headline": "My Quiz", "lines": [{"text": "Comment your score", "at": 0.4, "icon": "comment"}]},
    "reminder": {"text": "Subscribe for a new quiz every week", "atSec": 12, "durSec": 2.5}
  }
}
```

Nothing on screen is written in a component (CLAUDE.md). The rules sheet, the rank names and ranges, the score
cards, the outro lines and the reminder all come from `copy`. A part that is missing is simply not shown.

Keep the rule rows short: the rules sheet gives a row a fixed height, so a long value wraps and collides with the
next row.

## 3. The round

The round draws one question. The shared player gives it everything it needs:

```tsx
export const MyRound: React.FC<RoundProps> = ({theme, question, accent, frame, phases, revealed}) => {
  const t = frame / theme.canvas.fps;
  const options = question.options ?? [];
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <span style={textStyle(theme, 'title')}>{question.prompt}</span>
      <RevealEngine theme={theme} options={options} answer={question.answerIndex ?? 0} t={t} from={phases.hold.from / theme.canvas.fps} mode="full" accent={accent} />
    </div>
  );
};
```

`RoundProps` carries the theme, the question, the level and its accent, the local frame, the phase ranges (relative
to the question segment), the phase on screen, the seconds left on the countdown and whether the answer is revealed.
The shared round (`SharedRound`) is the fallback: prompt, chips, countdown, reveal and the did-you-know line.

Layout is written in 1280x720 reference units (`ref(theme.canvas, 24)`), never in screen pixels.

## 4. The player

```tsx
export const MyEpisode: React.FC<{episode: Episode}> = ({episode}) => (
  <SharedEpisodePlayer episode={episode} format={MY_MANIFEST} renderRound={MyRound} />
);
```

The shared player builds the theme and the timeline once per episode, plays every segment of the engine (hook,
rules, level card, question, bonus round, score card, scoreboard, outro), throws on a segment kind it does not know,
plays the cuts with the motion kit's transitions, drifts the camera from segment to segment, mounts the kit's
atmosphere and finish, and plays the sound layer (voice, SFX, music).

## 5. The compositions

```tsx
const sample = episodeMetadata(SAMPLE_EPISODE, MY_MANIFEST);

const MyRegister: React.FC = () => (
  <>
    <Composition
      id="Format-MyFormat-Full"
      component={MyEpisode}
      durationInFrames={sample.durationInFrames}
      fps={sample.fps}
      width={sample.width}
      height={sample.height}
      defaultProps={{episode: SAMPLE_EPISODE}}
      calculateMetadata={({props}) => episodeMetadata(props.episode, MY_MANIFEST)}
    />
    {Array.from({length: partCount(SAMPLE_EPISODE, MY_MANIFEST)}, (_, i) => (
      <Composition key={i} id={`Format-MyFormat-Part${i + 1}`} component={MyEpisode} /* ... */ defaultProps={{episode: SAMPLE_EPISODE, part: i}} />
    ))}
    <Composition id="Format-MyFormat-Preview" component={MyEpisode} /* ... */ defaultProps={{episode: SAMPLE_EPISODE, previewSec: 24}} />
  </>
);

export default MyRegister;
```

`calculateMetadata` rebuilds the timeline of the episode that is given, so a composition is always as long as its
episode — never as long as the sample.

`src/Root.tsx` finds every `src/**/register.tsx` at bundle time: nothing else has to be registered.

## 6. Before you push

```
npm run typecheck
npm run test:unit
npm run check:all          # layer order, contrast, no SF Symbols / no Math.random
npm run check:render       # stills of every segment of every composition
```

Render a still of every kind of segment and look at them: `npm run check:render -- --only Format-MyFormat --sheets
out/sheets` writes a contact sheet per composition.

## Rules that apply to every format

- The look is the dark iOS glass (`src/quiz/theme`); the motion is the iOS motion kit (`src/kit/motion`).
- Nothing video-specific in a component: the text comes from the episode, the colour from the theme.
- Components are pure functions of the frame: no `Math.random`, no clock.
- No Apple logos, SF Pro, SF Symbols or unlicensed art or music.
- Output is 2560x1440 at 60 fps; layouts are in 1280x720 reference units (2x).
- A format never imports another format.
