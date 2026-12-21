import type { ComponentType as ReactComponent } from "react";
import FocusTimerButton from "@/showcase/focus-timer-button";
import HabitStreakCard from "@/showcase/habit-streak-card";
import ColorContrastChecker from "@/showcase/color-contrast-checker";
import LaptopCatQuiz from "@/showcase/laptop-cat-quiz";
import CatMouseDuel from "@/showcase/cat-mouse-duel";
import GuitarStudio from "@/showcase/guitar-studio";
import ProgressStepsLoader from "@/showcase/progress-steps-loader";
import TiltCard from "@/showcase/tilt-card";
import BubbleSortPuzzle from "@/showcase/bubble-sort-puzzle";
import MoodLightingRoom from "@/showcase/mood-lighting-room";
import LofiRadioTuner from "@/showcase/lofi-radio-tuner";
import PolaroidSnapCamera from "@/showcase/polaroid-snap-camera";
import RobotBand from "@/showcase/robot-band";
import ThermometerRating from "@/showcase/thermometer-rating";
import InkBlotMaker from "@/showcase/ink-blot-maker";
import SkillSphere from "@/showcase/skill-sphere";
import BoxModelInspector from "@/showcase/box-model-inspector";
import LedSpinnerPro from "@/showcase/led-spinner-pro";
import PipeFlowGarden from "@/showcase/pipe-flow-garden";

export type ComponentType_ =
  | "button" | "form" | "card" | "modal" | "navbar"
  | "table" | "loader" | "section" | "chart" | "input";

export type PropDoc = { name: string; type: string; default: string; description: string };

export type GalleryItem = {
  slug: string;
  name: string;
  type: ComponentType_;
  week: number;
  description: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: ReactComponent<any>;
  previewProps?: Record<string, unknown>; // props used for the demo on the home page and component page
  props: PropDoc[];
  usage: string; // copy-paste example shown on the component page
  previewScale?: number; // shrink big components so they fit the home page card
  previewWidth?: number; // fixed layout width (px) of the home page preview, for components wider than the card
  date: string; // YYYY-MM-DD the component was added
  summary: string; // longer explanation shown on the component page
  features: string[];
  howToUse: string[];
  tech: string[];
  files?: string[]; // files in src/showcase to show under "Source"; defaults to <slug>.tsx
};

// To add a component: create src/showcase/<slug>.tsx, import it, add one entry here.
export const registry: GalleryItem[] = [
  {
    slug: "focus-timer-button",
    name: "Focus Timer Button",
    type: "button",
    week: 1,
    description: "A glowing button that morphs into an aurora timer orb with a live tick ring, color shift and confetti finish.",
    Component: FocusTimerButton,
    previewScale: 0.42,
    date: "2026-10-01",
    summary:
      "A start button that turns into a full focus timer. Pick a session length, hit Start focus, and the pill morphs into a glowing orb with a live countdown, a ring of 60 ticks that light up as time passes, and colors that shift from indigo to amber. Finish a session and it celebrates with confetti and counts it.",
    features: [
      "Pill button morphs into a circular timer orb (animated width, height and radius)",
      "5, 15 and 25 minute presets; the presets lock while a session runs",
      "Pause and resume by tapping the orb, plus a Reset button",
      "SVG progress arc with a glowing spark and 60 ticks that light up",
      "Color shifts from indigo to magenta to amber as the session progresses",
      "Confetti burst when a session completes, and a Sessions today counter that is saved in the browser: it survives reloads and starts again at 0 each new day",
      "Countdown is computed from a wall-clock deadline, so it stays accurate in background tabs",
      "Fully responsive: fills small screens up to 340px wide and scales the timer down below 380px, with no horizontal overflow",
      "Typed props for labels, presets, color, persistence and callbacks; disabled and loading states; visible keyboard focus; reduced-motion support",
    ],
    howToUse: [
      "Choose 5, 15 or 25 min.",
      "Click Start focus. The button becomes the timer.",
      "Tap the orb to pause or resume. Use Reset to start over.",
      "When it hits 00:00, tap the orb to begin another session.",
    ],
    tech: ["React", "Tailwind CSS", "SVG", "CSS keyframes"],
    props: [
      { name: "presets", type: "number[]", default: "[5, 15, 25]", description: "Session lengths in minutes shown as chips." },
      { name: "defaultMinutes", type: "number", default: "25", description: "Preset selected first." },
      { name: "startLabel", type: "string", default: '"Start focus"', description: "Text on the idle button." },
      { name: "doneLabel", type: "string", default: '"Done!"', description: "Text shown when a session ends." },
      { name: "sessionsLabel", type: "string", default: '"Sessions today"', description: "Label of the counter." },
      { name: "accentHue", type: "number", default: "250", description: "Starting hue (0-360) of the ring colors." },
      { name: "persist", type: "boolean", default: "true", description: "Keep the daily session count in localStorage." },
      { name: "storageKey", type: "string", default: '"focus-timer-button:v1"', description: "localStorage key used when persist is on." },
      { name: "disabled", type: "boolean", default: "false", description: "Disable every control." },
      { name: "loading", type: "boolean", default: "false", description: "Show a spinner on the button and disable it." },
      { name: "onStart", type: "(minutes: number) => void", default: "-", description: "Called when a session starts." },
      { name: "onPause", type: "(secondsLeft: number) => void", default: "-", description: "Called when the timer is paused." },
      { name: "onComplete", type: "(sessionsToday: number) => void", default: "-", description: "Called when a session finishes." },
      { name: "onReset", type: "() => void", default: "-", description: "Called when the timer is reset." },
      { name: "className", type: "string", default: '""', description: "Extra classes for the outer wrapper." },
    ],
    usage: `import FocusTimerButton from "@/showcase/focus-timer-button";

export default function Page() {
  return (
    <FocusTimerButton
      presets={[10, 25, 50]}
      defaultMinutes={25}
      startLabel="Begin deep work"
      accentHue={170}
      onComplete={(n) => console.log(\`Sessions today: \${n}\`)}
    />
  );
}`,
  },
  {
    slug: "habit-streak-card",
    name: "Habit Streak Card",
    type: "card",
    week: 1,
    description: "A working weekly habit tracker with editable habit, streak counter, completion ring and saved progress.",
    Component: HabitStreakCard,
    previewScale: 0.5,
    date: "2026-10-01",
    summary:
      "A weekly habit tracker you can actually use. Name your habit, tap the days you did it, and the card works out your current streak, your best run this week and your completion percentage. Your progress is saved in the browser, so it is still there tomorrow.",
    features: [
      "Editable habit name",
      "Seven day buttons (M to S) that toggle done and not done; today is outlined",
      "Current streak counts consecutive done days ending today (or yesterday if today is not done yet)",
      "Animated completion ring with percentage and x/7 days",
      "Best run this week, a motivating message, and the glow turns gold at 7/7",
      "Progress and habit name are saved in localStorage",
      "Uses the viewer's local timezone: the week runs Monday to Sunday on their own clock and resets at their local midnight, even if the page stays open",
      "Fully responsive: fills small screens up to 320px wide with no horizontal overflow",
      "Typed props for habit, labels, persistence and an onChange callback; disabled and loading states; keyboard focus, full weekday names for screen readers and reduced-motion support",
    ],
    howToUse: [
      "Click the habit title to rename it.",
      "Tap a day to mark it done, tap again to undo.",
      "Watch the streak, ring and message update.",
      "Use Reset week to start a fresh week.",
    ],
    tech: ["React", "Tailwind CSS", "SVG", "localStorage"],
    previewProps: { defaultDone: [true, true, false, false, false, false, false] },
    props: [
      { name: "habit", type: "string", default: '"Deep work, 2 hours"', description: "Habit name (editable by the user)." },
      { name: "title", type: "string", default: '"This week\'s habit"', description: "Small caption above the habit name." },
      { name: "dayLabels", type: "string[]", default: '["M","T","W","T","F","S","S"]', description: "Seven day labels, Monday first." },
      { name: "defaultDone", type: "boolean[]", default: "all false", description: "Days ticked at first, Monday first. Ignored once progress is saved." },
      { name: "editable", type: "boolean", default: "true", description: "Allow renaming the habit." },
      { name: "resetLabel", type: "string", default: '"Reset week"', description: "Text of the reset button." },
      { name: "persist", type: "boolean", default: "true", description: "Keep progress in localStorage." },
      { name: "storageKey", type: "string", default: '"habit-streak-card:v1"', description: "localStorage key used when persist is on." },
      { name: "disabled", type: "boolean", default: "false", description: "Disable every control." },
      { name: "loading", type: "boolean", default: "false", description: "Show a skeleton and disable the card." },
      { name: "onChange", type: "(state: HabitState) => void", default: "-", description: "Called with { habit, done, streak } on every change." },
      { name: "className", type: "string", default: '""', description: "Extra classes for the outer wrapper." },
    ],
    usage: `import HabitStreakCard from "@/showcase/habit-streak-card";

export default function Page() {
  return (
    <HabitStreakCard
      habit="Read 20 pages"
      dayLabels={["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]}
      storageKey="reading-habit"
      onChange={({ streak }) => console.log("Streak:", streak)}
    />
  );
}`,
  },
  {
    slug: "color-contrast-checker",
    name: "Color Contrast Checker",
    type: "form",
    week: 2,
    description: "Pick a text and background color and see the WCAG contrast ratio, pass/fail badges and a one-click fix.",
    Component: ColorContrastChecker,
    previewScale: 0.3,
    date: "2026-10-06",
    summary:
      "A small accessibility tool for designers and developers. Choose a text color and a background color and it instantly shows the WCAG contrast ratio, whether the pair passes AA and AAA for normal and large text, and whether it is strong enough for UI parts like icons and borders. If the pair fails, it suggests the closest shade of your text color that passes, and you can copy the result as CSS.",
    features: [
      "Native color pickers plus hex fields that accept 3 or 6 digits, with or without #",
      "Live preview with normal text, large heading text and a bordered UI element",
      "Contrast ratio computed with the WCAG 2.x formula, shown truncated so 4.499 never looks like a pass",
      "Five pass/fail checks: AA and AAA for normal and large text, and UI components (3:1)",
      "Meter that shows where the ratio sits against the 3, 4.5 and 7 thresholds",
      "Smart fix: keeps the hue and nudges the lightness to the nearest passing shade, with a Use it button",
      "Swap button and Copy as CSS button",
      "Invalid hex input is flagged and the last valid color keeps being used",
      "Typed props for colors, text and callbacks; disabled and loading states; labelled inputs, live result announcements and visible keyboard focus",
      "Fully responsive down to 280px wide",
    ],
    howToUse: [
      "Pick a text color and a background color with the swatches, or type hex values.",
      "Read the ratio and the five Pass/Fail checks under the preview.",
      "If AA fails, press Use it to apply the suggested shade.",
      "Press Swap to flip the colors, or Copy as CSS to copy both values.",
    ],
    tech: ["React", "Tailwind CSS", "TypeScript", "WCAG 2.x math"],
    props: [
      { name: "foreground", type: "string", default: '"#e0e7ff"', description: "Text color (3 or 6 digit hex)." },
      { name: "background", type: "string", default: '"#4f46e5"', description: "Background color (3 or 6 digit hex)." },
      { name: "sampleText", type: "string", default: '"The quick brown fox..."', description: "Text shown in the live preview." },
      { name: "title", type: "string", default: '"Color contrast checker"', description: "Heading of the card." },
      { name: "disabled", type: "boolean", default: "false", description: "Disable every control." },
      { name: "loading", type: "boolean", default: "false", description: "Show a skeleton and disable the card." },
      { name: "onChange", type: "(result: ContrastResult) => void", default: "-", description: "Called with the colors, ratio and every pass/fail flag when a color changes." },
      { name: "className", type: "string", default: '""', description: "Extra classes for the outer wrapper." },
    ],
    usage: `import ColorContrastChecker from "@/showcase/color-contrast-checker";

export default function Page() {
  return (
    <ColorContrastChecker
      foreground="#1f2937"
      background="#fef3c7"
      sampleText="Check your brand colors"
      onChange={({ ratio, aaNormal }) =>
        console.log(\`Ratio \${ratio}:1, AA normal text: \${aaNormal ? "pass" : "fail"}\`)
      }
    />
  );
}`,
  },
  {
    slug: "laptop-cat-quiz",
    name: "Laptop Cat Quiz",
    type: "card",
    week: 2,
    description: "A cat pops out of a laptop. Click it and it asks you questions one by one, reacts to your answers and waves goodbye.",
    Component: LaptopCatQuiz,
    previewScale: 0.5,
    date: "2026-10-06",
    summary:
      "A tiny quiz with a mascot. A laptop sits on screen, and after a moment a cat springs up from behind it. Click the cat and it asks your questions one at a time, as multiple choice or as a typed answer. The cat looks puzzled while you think, happy when you are right and sad when you are wrong, then shows the explanation and your final score. Questions are plain data, so you can swap in your own.",
    features: [
      "Cat springs out from behind the laptop with a bounce, then blinks, twitches an ear and swishes its tail; after the last question it waves goodbye with its paw",
      "Click the cat (or the Ask me button) to start; questions come one at a time with a progress count",
      "Multiple choice with a correct answer, opinion questions with no right answer, or typed answers",
      "Cat moods: puzzled while asking, happy on a correct answer, sad on a wrong one",
      "Explanation after each answer, a final score and Play again",
      "Questions are a typed array: { id, question, options?, answerIndex?, explanation?, placeholder? }",
      "onAnswer and onComplete callbacks give you every answer and the score",
      "Responsive up to 420px wide with no overflow; disabled and loading (skeleton) states; autoReveal off shows an Open the laptop button",
      "Live region and focus move with each step, visible focus rings, reduced-motion support",
    ],
    howToUse: [
      "Wait a second for the cat to pop out of the laptop, then click it (or press Ask me).",
      "Choose an answer, or type one and press Send.",
      "Read the cat's reaction and press Next question.",
      "At the end, check your score and press Play again to restart.",
    ],
    tech: ["React", "Tailwind CSS", "TypeScript", "SVG", "CSS animations"],
    props: [
      { name: "questions", type: "CatQuestion[]", default: "3 simple questions", description: "Questions as { id, question, options?, answerIndex?, explanation?, placeholder? }. No options means a typed answer." },
      { name: "catName", type: "string", default: '"Messi"', description: "Name the cat uses for itself." },
      { name: "introText", type: "string", default: "auto", description: "What the cat says when it pops out." },
      { name: "doneTitle", type: "string", default: '"All done!"', description: "Heading on the final screen." },
      { name: "accentHue", type: "number", default: "265", description: "Hue (0 to 360) of buttons and the screen glow." },
      { name: "autoReveal", type: "boolean", default: "true", description: "Pop the cat out automatically. When false, an Open the laptop button appears." },
      { name: "revealDelayMs", type: "number", default: "700", description: "Delay before the cat pops out." },
      { name: "onAnswer", type: "(question, answer, correct) => void", default: "-", description: "Called after each answer. correct is null for typed or opinion answers." },
      { name: "onComplete", type: "(result: CatQuizResult) => void", default: "-", description: "Called with { score, total, answers } when the last question is done." },
      { name: "disabled", type: "boolean", default: "false", description: "Lock the cat and all buttons." },
      { name: "loading", type: "boolean", default: "false", description: "Keep the cat asleep and show a skeleton." },
      { name: "className", type: "string", default: '""', description: "Extra classes for the outer wrapper." },
    ],
    usage: `import LaptopCatQuiz from "@/showcase/laptop-cat-quiz";

export default function Onboarding() {
  return (
    <LaptopCatQuiz
      catName="Pixel"
      accentHue={180}
      questions={[
        { id: "a", question: "Which tag makes a link?", options: ["<div>", "<a>", "<p>"], answerIndex: 1, explanation: "<a> is the anchor element." },
        { id: "b", question: "What do you want to learn next?", placeholder: "e.g. Next.js" },
      ]}
      onComplete={(r) => console.log(r.score, "/", r.total)}
    />
  );
}`,
  },
  {
    slug: "cat-mouse-duel",
    name: "Cat vs Mouse Duel",
    type: "section",
    week: 3,
    description: "Pick the cat or the mouse, and an AI plays the other one in a quick three-heart fight.",
    Component: CatMouseDuel,
    previewProps: { defaultSide: "cat" },
    previewScale: 0.55,
    date: "2026-10-06",
    summary:
      "A tiny fighting game. First you choose your fighter: play as the cat and the AI controls the mouse, or play as the mouse and the AI controls the cat. Then you trade moves round by round. Every move beats one move and loses to another, so you have to guess what the AI will do. The winner of a round lunges and the other fighter loses a heart. Empty the other side's hearts first and you win.",
    features: [
      "Side picker: play as the cat (AI is the mouse) or as the mouse (AI is the cat)",
      "Three moves in a rock-paper-scissors triangle, with themed names per side (Scratch, Pounce, Leap away for the cat; Bite, Trap, Scurry for the mouse)",
      "AI opponent that sometimes reads your last move; difficulty easy, normal or hard",
      "Hearts for each fighter, a lunge and hit burst on every won round, a clash ring when both pick the same move",
      "Knocked-out fighter falls over with X eyes while the winner cheers",
      "Round log announces what happened, in a live region for screen readers",
      "Play again with the same side, or change side",
      "Typed props for starting side, hit points, difficulty, title and callbacks; disabled and loading states; visible focus; reduced-motion support",
      "Responsive up to 420px wide with no overflow down to 280px",
    ],
    howToUse: [
      "Press Play as Cat or Play as Mouse.",
      "Each round pick one of three moves. The hint under each button says which move it beats.",
      "Win a round to take a heart from the AI; lose one and you lose a heart.",
      "When one side is out of hearts the fight ends. Press Play again or Change side.",
    ],
    tech: ["React", "Tailwind CSS", "TypeScript", "SVG", "CSS animations"],
    props: [
      { name: "defaultSide", type: '"cat" | "mouse"', default: "-", description: "Skip the side picker and start as this side." },
      { name: "hp", type: "number", default: "3", description: "Hearts each fighter starts with." },
      { name: "difficulty", type: '"easy" | "normal" | "hard"', default: '"normal"', description: "How often the AI reads your last move." },
      { name: "title", type: "string", default: '"Cat vs Mouse"', description: "Heading of the card." },
      { name: "onRound", type: "(info) => void", default: "-", description: "Called after every round with { player, ai, outcome }." },
      { name: "onFinish", type: "(result: DuelResult) => void", default: "-", description: "Called once with { side, won, playerHp, aiHp, rounds } when the fight ends." },
      { name: "disabled", type: "boolean", default: "false", description: "Lock every button." },
      { name: "loading", type: "boolean", default: "false", description: "Show a skeleton instead of the game." },
      { name: "className", type: "string", default: '""', description: "Extra classes for the outer wrapper." },
    ],
    usage: `import CatMouseDuel from "@/showcase/cat-mouse-duel";
import GuitarStudio from "@/showcase/guitar-studio";
import ProgressStepsLoader from "@/showcase/progress-steps-loader";

export default function Arcade() {
  return (
    <CatMouseDuel
      title="Cat vs Mouse"
      hp={5}
      difficulty="hard"
      onFinish={(r) => console.log(r.won ? "You won" : "You lost", "in", r.rounds, "rounds")}
    />
  );
}`,
  },
  {
    slug: "progress-steps-loader",
    name: "Progress Steps Loader",
    type: "loader",
    week: 3,
    description: "A step-by-step progress tracker with a spinner on the running step, a filling connector and a retry flow.",
    Component: ProgressStepsLoader,
    previewProps: { autoPlay: true, demoFailAt: 2 },
    previewScale: 0.8,
    date: "2026-10-13",
    summary:
      "A tracker for jobs that happen in stages, such as uploading, processing and publishing. Finished steps get a tick, the running step shows a spinner, and a connector line fills between them. If a step fails it turns red with a Retry button. The demo plays by itself and fails once on purpose so you can try the retry.",
    features: [
      "Four states per step: waiting, running (spinner and description), done (tick) and failed (red, with Retry)",
      "Connector line fills with a gradient as steps finish",
      "Drive it yourself with current and failedIndex, or use autoPlay for a self-running demo",
      "demoFailAt makes one step fail on its first try, to show the retry flow",
      "Live status line for screen readers (Step 2 of 4: Process) and aria-current on the running step",
      "Replay button after it finishes in autoPlay",
      "Typed props for steps, titles, timing and callbacks (onRetry, onComplete)",
      "Responsive: switches to a vertical list below 480px, no overflow down to 280px; reduced-motion support",
    ],
    howToUse: [
      "Watch each step run and tick off by itself.",
      "At step 3 the demo fails on purpose. Press Retry to try again.",
      "When all steps are done, press Replay to run it again.",
    ],
    tech: ["React", "TypeScript", "CSS"],
    props: [
      { name: "steps", type: "LoaderStep[]", default: "4 sample steps", description: "List of { id, label, description? }." },
      { name: "current", type: "number", default: "0", description: "Index of the running step; use steps.length for all done." },
      { name: "failedIndex", type: "number | null", default: "null", description: "Index of a failed step." },
      { name: "autoPlay", type: "boolean", default: "false", description: "Demo mode that moves through the steps on a timer." },
      { name: "stepMs", type: "number", default: "1500", description: "Milliseconds per step in autoPlay." },
      { name: "demoFailAt", type: "number | null", default: "null", description: "In autoPlay, step that fails once." },
      { name: "title", type: "string", default: '"Publishing your post"', description: "Heading above the steps." },
      { name: "doneText", type: "string", default: '"All done"', description: "Message when every step is finished." },
      { name: "onRetry", type: "(index: number) => void", default: "undefined", description: "Called when Retry is pressed." },
      { name: "onComplete", type: "() => void", default: "undefined", description: "Called once when all steps are done." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import ProgressStepsLoader from "@/showcase/progress-steps-loader";

export default function Example({ stage, error }: { stage: number; error: boolean }) {
  return (
    <ProgressStepsLoader
      title="Importing contacts"
      steps={[
        { id: "read", label: "Read file" },
        { id: "check", label: "Check rows" },
        { id: "save", label: "Save" },
      ]}
      current={stage}
      failedIndex={error ? stage : null}
      onRetry={() => console.log("retry")}
    />
  );
}`,
  },
  {
    slug: "guitar-studio",
    name: "Guitar Studio",
    type: "card",
    week: 4,
    description: "A playable acoustic guitar with chords, a tuner, a tab player, a strum pattern and a song maker, all with real plucked-string sound.",
    Component: GuitarStudio,
    previewScale: 0.4,
    previewWidth: 800,
    date: "2026-10-14",
    summary:
      "A drawn acoustic guitar you can actually play. Press a spot on the neck to sound that fret, or drag across the strings to strum. The sound is made in the browser by simulating a plucked string, so there are no audio files. Six tabs turn it into a small studio: free play, a chord library, a tuner you can detune and tune back, a scrolling tab with a playhead, a looping strum pattern, and a song maker where you put chords into bars and play your own song.",
    features: [
      "Realistic drawing: wood grain top, rosette soundhole, headstock with tuners, silver frets, pearl markers, and thick wound strings against thin plain ones",
      "Plucked-string sound made with the Web Audio API (Karplus-Strong), with a different pitch for every string and fret, plus a soft wood body tone",
      "Strings wobble and fade out when played; drag across the neck to strum, press a fret region to play that note",
      "Chords tab: Am, C, G, Em, D and E with finger dots, muted (x) and open (o) marks, and Strum down or up that sweeps across the strings",
      "Tuner tab: a needle gauge, Detune strings, and − / + to turn each string back to In tune",
      "Tab tab: a 16-step fingerpicking tab with a moving playhead and a tempo slider",
      "Strum tab: an 8-slot down, up or rest pattern that loops on the chosen chord",
      "Song tab: put chords into 8 bars, pick a strum style (Folk, Pop, Slow or Fingerpick), set the tempo and press Play song; the neck shows each chord as it plays",
      "Name and save your songs in the browser (localStorage), reload them later or delete them; three example songs are included",
      "Chord library now has Am, C, G, Em, D, E, F and Dm",
      "Typed props for chords, tab, tempo, sound on or off and an onPluck callback; disabled state; keyboard-reachable buttons and a live note announcement",
      "Responsive: the neck scrolls sideways inside the card on phones, no page overflow down to 280px; reduced-motion support",
    ],
    howToUse: [
      "Press the Play tab and click a spot on the neck, or drag across the strings.",
      "Open Chords, pick a chord and press Strum down.",
      "Open Tuner, press Detune strings, then use − and + until the needle says In tune.",
      "Open Tab or Strum and press Play. Change the tempo with the slider.",
      "Open Song, tap chords to fill the bars, choose a strum style and press Play song. Press Save to keep it.",
    ],
    tech: ["React", "TypeScript", "SVG", "Web Audio API"],
    props: [
      { name: "defaultMode", type: '"play" | "chords" | "tuner" | "tab" | "strum" | "song"', default: '"play"', description: "Which tab opens first." },
      { name: "chords", type: "GuitarChord[]", default: "8 sample chords", description: "List of { name, frets } with frets from low E to high e (-1 muted, 0 open)." },
      { name: "defaultChord", type: "string", default: "first chord", description: "Chord selected at the start." },
      { name: "tab", type: "TabNote[][]", default: "16-step sample", description: "Steps for the tab player; each step is a list of { string, fret }." },
      { name: "tempo", type: "number", default: "90", description: "Beats per minute for Tab, Strum and Song." },
      { name: "songs", type: "GuitarSong[]", default: "3 example songs", description: "Examples for the Song tab: { name, bars, style, tempo }." },
      { name: "storageKey", type: "string", default: '"guitar-studio:songs"', description: "localStorage key for songs saved from the Song tab." },
      { name: "muted", type: "boolean", default: "false", description: "Keep the animation but turn the sound off." },
      { name: "disabled", type: "boolean", default: "false", description: "Disable every control." },
      { name: "onPluck", type: "({ string, fret, frequency }) => void", default: "undefined", description: "Called every time a string sounds." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import GuitarStudio from "@/showcase/guitar-studio";

export default function Example() {
  return (
    <GuitarStudio
      defaultMode="chords"
      defaultChord="G"
      tempo={80}
      onPluck={({ string, fret }) => console.log(string, fret)}
    />
  );
}`,
  },
  {
    slug: "tilt-card",
    name: "Holo Tilt Card",
    type: "card",
    week: 4,
    description: "A holographic collector card that tilts in 3D toward your pointer while an emerald foil shine and glare slide across it.",
    Component: TiltCard,
    previewProps: { showFoilPicker: true },
    previewScale: 0.62,
    date: "2026-10-28",
    summary:
      "A trading-card style card that leans toward your mouse or finger in 3D. A foil shine moves across the surface as it tilts, sparkles show up near the edges and a soft white glare follows the pointer, just like turning a real holo card in the light. Pick an emerald, gold or ice foil under the card.",
    features: [
      "3D tilt that follows the pointer, with a slight zoom while you hover",
      "Foil shine, sparkles and light glare that move with the tilt",
      "The art inside the window shifts a little the other way, so it feels deeper",
      "Three foils: emerald, gold and ice, with an optional picker",
      "Works with mouse, touch and keyboard (arrow keys tilt, Escape resets)",
      "Smooth: updates CSS variables once per frame, with no React re-render while moving",
      "Typed props for name, HP, art, moves, rarity, foil, tilt strength and glare",
      "Reduced-motion and disabled support, visible focus ring, no overflow down to 280px",
    ],
    howToUse: [
      "Move your mouse over the card, or drag a finger on it, and watch it tilt.",
      "Go to the corners to see the strongest foil shine and sparkles.",
      "Press Tab to focus the card, then use the arrow keys to tilt it. Escape puts it back.",
      "Pick Emerald, Gold or Ice under the card to switch the foil.",
    ],
    tech: ["React", "TypeScript", "CSS 3D transforms"],
    props: [
      { name: "name", type: "string", default: '"Lofi Cat"', description: "Name at the top of the card." },
      { name: "hp", type: "number", default: "90", description: "Number shown as HP." },
      { name: "art", type: "ReactNode", default: '"🐱"', description: "Picture in the art window." },
      { name: "moves", type: "HoloMove[]", default: "2 sample moves", description: "List of { icon, name, power }." },
      { name: "rarity", type: "string", default: '"★ HOLO RARE"', description: "Label at the bottom right." },
      { name: "foil", type: '"emerald" | "gold" | "ice"', default: '"emerald"', description: "Colour of the foil shine." },
      { name: "showFoilPicker", type: "boolean", default: "false", description: "Show buttons to switch the foil." },
      { name: "maxTilt", type: "number", default: "16", description: "Biggest tilt in degrees." },
      { name: "glare", type: "boolean", default: "true", description: "Show the white light glare." },
      { name: "disabled", type: "boolean", default: "false", description: "Turn the tilt and shine off." },
      { name: "onFoilChange", type: "(foil: HoloFoil) => void", default: "undefined", description: "Called when the foil is switched." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import TiltCard from "@/showcase/tilt-card";

export default function Example() {
  return (
    <TiltCard
      name="Night Owl"
      hp={120}
      art="🦉"
      foil="ice"
      moves={[
        { icon: "🌙", name: "Moon Glide", power: 40 },
        { icon: "🎹", name: "Soft Keys", power: 70 },
      ]}
    />
  );
}`,
  },
  {
    slug: "bubble-sort-puzzle",
    name: "Bubble Sort Puzzle",
    type: "chart",
    week: 5,
    description: "A puzzle game where you sort the bars yourself by swapping neighbours, and try to match the moves of my Python bubble_sort.",
    Component: BubbleSortPuzzle,
    previewScale: 0.4,
    previewWidth: 760,
    date: "2026-11-03",
    summary:
      "A small puzzle game built on my Python bubble_sort. You sort the bars by hand: tap a bar, then tap the bar next to it to swap them. Only neighbours can swap, just like in bubble sort. The game counts your moves and time and compares them with the number of swaps the code makes, which is also the fewest moves possible. Match it for 3 stars. Bars lock in green when they reach their final spot, a wrong swap shakes red, Hint lights up the pair the code would swap next, and levels add more bars as you win. When you are curious, press \"Show me how the code does it\" to watch the real code sort the same puzzle step by step.",
    features: [
      "Tap a bar, then its neighbour to swap. Only neighbour swaps, like bubble sort",
      "Best score comes from the code: the number of swaps bubble_sort makes",
      "3, 2 or 1 stars depending on how close you get to the code",
      "Bars lock in green once they are in their final place",
      "Wrong swaps shake red, Undo takes them back",
      "Hint lights up the pair the code would swap next",
      "Levels from 6 up to 14 bars, plus New puzzle",
      "Watch mode: an animated run of the real Python code on the same puzzle, with the running line lit up",
      "Keyboard play (Tab to a bar, Enter to pick, arrow keys to swap), screen reader messages, reduced-motion support, works on phones",
    ],
    howToUse: [
      "Tap any bar to pick it. It lifts up and turns pink.",
      "Tap the bar right next to it to swap them. Keep going until the bars go from small to big.",
      "Try to finish in the Best number of moves (what the code needs) for 3 stars.",
      "Stuck? Press Hint. Made a mistake? Press Undo.",
      "Press Next level for more bars, or Show me how the code does it to watch bubble_sort solve it.",
    ],
    tech: ["React", "TypeScript", "CSS transitions"],
    files: ["bubble-sort-puzzle.tsx", "bubble-sort-bars.tsx"],
    props: [
      { name: "startLevel", type: "number", default: "1", description: "Level to start on. Level 1 has 6 bars, each level adds one, up to 14." },
      { name: "showWatch", type: "boolean", default: "true", description: "Show the button that plays the code's own run of the puzzle." },
      { name: "onWin", type: "(result: BubbleSortPuzzleResult) => void", default: "undefined", description: "Called with level, bars, moves, best, stars and seconds when a puzzle is solved." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import BubbleSortPuzzle from "@/showcase/bubble-sort-puzzle";
import MoodLightingRoom from "@/showcase/mood-lighting-room";

export default function Example() {
  return (
    <BubbleSortPuzzle
      startLevel={2}
      onWin={(r) => console.log(\`Level \${r.level}: \${r.stars} stars in \${r.moves} moves\`)}
    />
  );
}`,
  },
  {
    slug: "mood-lighting-room",
    name: "Cozy Mood Lighting",
    type: "card",
    week: 5,
    description: "A cozy decorated room where you switch the lamp, fairy lights, laptop and ceiling light on and off, flip day and night, and watch the mood change.",
    Component: MoodLightingRoom,
    previewWidth: 640,
    previewScale: 0.5,
    date: "2026-11-03",
    summary:
      "A small lofi bedroom with a floor lamp, fairy lights, a desk with a laptop, a beanbag with a sleepy cat and a plant. Turn each light on or off, switch the window between day and night, and slide the warmth from cool blue to warm gold. The room fades between looks, the lights glow on the walls, and a label names the mood you made, like Late-night study or Cozy lofi evening. When every light is off at night, only the cat's eyes are left glowing.",
    features: [
      "Four lights you can switch on and off: floor lamp, fairy lights, laptop glow and ceiling light",
      "Day and night window with sun and clouds or moon and stars, plus a sunbeam on the floor by day",
      "Warmth slider that recolours the lamp, fairy lights and ceiling light from cool blue to warm gold",
      "Live mood label that changes with your setup",
      "Study, Chill, Sleep and Sunny presets in one click",
      "Click the lamp, laptop, fairy lights or ceiling light inside the room to toggle them too",
      "Small details: twinkling fairy lights, steaming mug, swishing cat tail and glowing cat eyes in the dark",
      "Keyboard friendly switches, reduced-motion support, and the panel drops under the room on small screens",
    ],
    howToUse: [
      "Flip the switches in the Lights & mood panel to turn lights on and off.",
      "Pick Day or Night to change the window and how dark the room gets.",
      "Drag the Warmth slider to make the light cooler or warmer.",
      "Try a preset like Study or Chill, or click a lamp in the room itself.",
      "Turn every light off at night and look for the cat.",
    ],
    tech: ["React", "TypeScript", "SVG", "CSS transitions"],
    props: [
      { name: "defaultLights", type: "Partial<RoomLights>", default: "lamp, fairy and laptop on", description: "Which lights are on at the start." },
      { name: "defaultTime", type: '"day" | "night"', default: '"night"', description: "Day or night outside the window at the start." },
      { name: "defaultWarmth", type: "number", default: "70", description: "Start colour of the lights, 0 (cool) to 100 (warm)." },
      { name: "showPresets", type: "boolean", default: "true", description: "Show the Study, Chill, Sleep and Sunny buttons." },
      { name: "onChange", type: "(state: MoodRoomState) => void", default: "undefined", description: "Called with the lights, time, warmth and mood after every change." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import MoodLightingRoom from "@/showcase/mood-lighting-room";

export default function Example() {
  return (
    <MoodLightingRoom
      defaultTime="night"
      defaultWarmth={85}
      defaultLights={{ lamp: true, fairy: true, laptop: false }}
      onChange={(s) => console.log(s.mood)}
    />
  );
}`,
  },
  {
    slug: "lofi-radio-tuner",
    name: "Lofi Radio Tuner",
    type: "input",
    week: 6,
    description: "A wooden retro radio. Turn the knob to scan the dial, hear faint music through the static, lock onto five lofi stations and hunt for four hidden ones.",
    Component: LofiRadioTuner,
    previewWidth: 560,
    previewScale: 0.42,
    date: "2026-11-03",
    summary:
      "A cozy wooden radio you actually tune. Drag the big knob (or scroll, or use the arrow keys) and the red needle slides across the 88 to 108 FM dial. Between stations you hear and see static; as you get close to a station the static fades, the name un-scrambles and the signal bars fill up. Each of the five stations plays its own generated lofi loop with its own ambience (rain, crickets, waves or a crackling fire), shows its own little animated scene, and recolours the whole radio's glow. The static is never silent: the nearest station leaks through faintly and muffled, getting clearer as you get closer. Four secret stations (Music Box, 8-bit Arcade, Old Piano Bar and Space Echo) hide in the gaps as \"?\" marks with a narrower signal; find one and it turns into a ★, and finding all four sets off confetti. All the sound is made live in the browser with the Web Audio API, so there are no audio files.",
    features: [
      "Drag-to-turn tuning knob with scroll wheel and full keyboard support (arrows, Page Up/Down to jump stations, Home/End)",
      "Real tuning feel: static fades out and the music fades in as the needle gets close to a station",
      "Station name scrambles on a weak signal and clears up when you lock on, with a 5-bar signal meter",
      "Five stations: Rain Café, Night Drive, Sunday Study, Ocean Tapes and Fireplace FM, each with its own colour, scene and sound",
      "Faint, muffled music leaks through the static from the nearest station, so the dial is never silent",
      "Four hidden stations with their own sound (music box, chiptune, piano bar, space pads) and scenes, a ★ found counter and confetti when you find them all",
      "Lofi music generated live with Web Audio: swung drums, soft chord pads, random melody notes and vinyl dust, plus rain, crickets, waves or fire crackle",
      "Animated scene window (rain, stars and moon, sun and clouds, waves, fireplace) with TV-style snow on static",
      "Click anywhere on the dial to jump there, or use the ◀ ▶ seek buttons; power button and volume slider",
      "Bring your own stations through the stations prop; onTune tells you when a station locks in",
      "Reduced-motion support and a stacked layout on phones",
    ],
    howToUse: [
      "Press the power button (⏻) to switch the radio on and allow sound.",
      "Drag the big Tune knob around, scroll on it, or use the arrow keys.",
      "Listen for the static to clear and watch the station name sharpen up.",
      "Use ◀ ▶ to jump straight to the previous or next station.",
      "Try all five stations and watch the scene and colours change.",
      "Listen for faint music in the static and hunt down the four ? hidden stations.",
    ],
    tech: ["React", "TypeScript", "Web Audio API", "CSS animations"],
    props: [
      { name: "defaultFrequency", type: "number", default: "97.7", description: "Where the needle starts, from 88 to 108." },
      { name: "stations", type: "RadioStation[]", default: "DEFAULT_STATIONS", description: "Stations on the dial: freq, name, vibe, color, scene, bpm and root note." },
      { name: "hiddenStations", type: "RadioStation[]", default: "DEFAULT_HIDDEN_STATIONS", description: "Secret stations hidden in the static, shown as ? until found. Pass [] to turn them off." },
      { name: "defaultVolume", type: "number", default: "0.6", description: "Start volume, 0 to 1." },
      { name: "onTune", type: "(station: RadioStation | null, frequency: number) => void", default: "undefined", description: "Called when you lock onto a station, or drift off one (station is null on static)." },
      { name: "onFind", type: "(station: RadioStation, found: number, total: number) => void", default: "undefined", description: "Called the first time each hidden station is found." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import LofiRadioTuner, { DEFAULT_STATIONS } from "@/showcase/lofi-radio-tuner";

export default function Example() {
  return (
    <LofiRadioTuner
      defaultFrequency={89.5}
      stations={[
        ...DEFAULT_STATIONS,
        { freq: 99.9, name: "Yomna FM", vibe: "my own station", color: "#ff8fb1", scene: "night", bpm: 75, root: 58 },
      ]}
      onFind={(s, n, total) => console.log(\`Found \${s.name} (\${n}/\${total})\`)}
      onTune={(s, f) => console.log(s ? \`Tuned to \${s.name}\` : \`Static at \${f}\`)}
    />
  );
}`,
  },
  {
    slug: "polaroid-snap-camera",
    name: "Polaroid Snap Camera",
    type: "card",
    week: 6,
    description: "Upload any photo and a retro instant camera flashes, prints it, and the picture slowly develops in a Dreamy Glow, Pop Dots or B&W Film look. Add a caption and download it.",
    Component: PolaroidSnapCamera,
    previewProps: { autoSample: true, sound: false, defaultCaption: "late night desk ✿" },
    previewWidth: 760,
    previewScale: 0.36,
    date: "2026-11-03",
    summary:
      "A cream instant camera for your own photos. Upload a photo (click, drag and drop, or paste), the flash goes off with a little shutter click, and a print slides out of the slot. It starts blank and milky, then slowly develops, and you can shake it with the mouse or your finger to make it develop faster. Pick a look: Dreamy Glow adds a soft bloom and a pink-violet haze, Pop Dots re-prints the photo as comic-book halftone dots, and B&W Film turns it into contrasty black and white with grain and a vignette, or keep the Original. Write a caption in handwriting under the photo and download the whole Polaroid as a PNG. The looks are made right in your browser with canvas maths inside a Web Worker, so it is fast, free and your photo never leaves your device.",
    features: [
      "Upload by clicking, drag and drop, or pasting an image, plus a built-in sample photo to try",
      "Flash, shutter click and a print that slides out of the camera slot",
      "The print develops from blank to full colour, and shaking it speeds it up",
      "Three looks (Dreamy Glow, Pop Dots, B&W Film) plus Original, switchable after printing",
      "Looks run in a Web Worker: Gaussian bloom with screen blending, anti-aliased halftone dots, and a film-style black and white with grain and vignette",
      "Handwritten caption under the photo, up to 28 characters",
      "Download the finished Polaroid, frame and caption included, as a PNG",
      "Private by design: the photo is never uploaded anywhere",
      "Keyboard friendly, screen reader status updates, reduced-motion support and a stacked layout on phones",
    ],
    howToUse: [
      "Press the red button on the camera or Upload a photo. You can also drag a photo in or paste one.",
      "Watch the flash and the print slide out.",
      "Move your mouse or finger back and forth over the photo to shake it while it develops.",
      "Switch between Dreamy Glow, Pop Dots, B&W Film and Original.",
      "Write a caption, then Download PNG to save your Polaroid.",
    ],
    tech: ["React", "TypeScript", "Canvas 2D", "Web Workers", "Web Audio API", "CSS animations"],
    files: ["polaroid-snap-camera.tsx", "polaroid-looks.ts"],
    props: [
      { name: "defaultStyle", type: '"glow" | "halftone" | "bw" | "original"', default: '"glow"', description: "Look the photo prints in. The user can switch it after printing." },
      { name: "defaultCaption", type: "string", default: '""', description: "Text written under the photo. The user can edit it." },
      { name: "developMs", type: "number", default: "4200", description: "How long the print takes to develop, in ms. Shaking speeds it up." },
      { name: "autoSample", type: "boolean", default: "false", description: "Print the built-in sample photo as soon as the camera appears." },
      { name: "sound", type: "boolean", default: "true", description: "Play a small shutter click made with Web Audio." },
      { name: "onPrint", type: "(style) => void", default: "undefined", description: "Called once a print has fully developed." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import PolaroidSnapCamera from "@/showcase/polaroid-snap-camera";
import RobotBand from "@/showcase/robot-band";

export default function Example() {
  return (
    <PolaroidSnapCamera
      defaultStyle="bw"
      defaultCaption="quiet room ✿"
      onPrint={(look) => console.log("Printed in", look)}
    />
  );
}`,
  },
  {
    slug: "robot-band",
    name: "Copycat Robot Band",
    type: "input",
    week: 7,
    description: "Record 5 sounds with your microphone (a table tap, a clap, your voice, anything), press Generate, and five little robots turn them into a looping tune.",
    Component: RobotBand,
    previewWidth: 560,
    previewScale: 0.5,
    date: "2026-11-03",
    summary:
      "Make a tune out of any sounds around you. Press the big REC button and make a sound (tap the table, clap, hum, say a word, ting a glass); it stops by itself when you go quiet. Do that five times, listening back or re-recording any clip you don't like. Then pick a style and press Generate tune. The component looks at your five sounds and gives each one a job: sounds with a clear pitch, like your voice or a hum, become the bass and the melody and are re-tuned to play real notes, and of the rest the darkest becomes the kick drum, the brightest the hi-hat and the middle one the snare. Five robots wake up and bop as they play their sound. Switch between nine styles (Lofi, Chiptune, Bossa, Boom Bap, House, Trap, Reggaeton, Funk and Dreamy), roll a new melody, and save the tune as a WAV file. Everything runs in your browser with the Web Audio API, so your recordings are never uploaded.",
    features: [
      "One big REC button that walks you through 5 recordings, with a live level ring and auto-stop when you go quiet",
      "Each clip shows its waveform, with ▶ to listen back and ↺ to record it again",
      "Recordings are trimmed of silence, faded and normalised so even quiet sounds work",
      "✨ Generate tune picks a job for every sound: pitch detection (autocorrelation) finds the voice-like sounds for bass and melody, brightness sorts the rest into kick, snare and hi-hat",
      "Bass and melody re-pitch your sound to play a four-bar chord progression and a generated melody",
      "Nine styles, each with its own beat, tempo, chords and effects: Lofi, Chiptune, Bossa, Boom Bap, House, Trap, Reggaeton, Funk and Dreamy; 🎲 New tune writes a new melody",
      "Five robots that sleep until their sound is recorded and bop in time with the beat",
      "Save two loops as a WAV file, rendered offline in the browser",
      "Built-in demo sounds so it works without a microphone; private by design, nothing is uploaded",
      "Keyboard friendly, screen reader status updates, reduced-motion support and phone layout",
    ],
    howToUse: [
      "Press ● REC and allow the microphone when the browser asks.",
      "Make any short sound, then go quiet. Sound 1 is saved.",
      "Press ● REC again for sounds 2 to 5. Use ▶ to listen and ↺ to redo one.",
      "Pick a style (Lofi, Chiptune, Bossa, Boom Bap, House, Trap, Reggaeton, Funk or Dreamy) and press ✨ Generate tune.",
      "Try other styles and 🎲 New tune, then ⬇ Save WAV. Press ● Record again to start over.",
    ],
    tech: ["React", "TypeScript", "Web Audio API", "MediaRecorder", "getUserMedia", "OfflineAudioContext", "CSS animations"],
    files: ["robot-band.tsx", "robot-band-audio.ts"],
    props: [
      { name: "defaultGenre", type: "GenreId", default: '"lofi"', description: 'Style selected at the start: "lofi", "chip", "bossa", "boombap", "house", "trap", "reggaeton", "funk" or "dreamy".' },
      { name: "demo", type: "boolean", default: "false", description: "Fill the five slots with built-in sounds so it works before anyone uses the microphone." },
      { name: "defaultVolume", type: "number", default: "0.7", description: "Start volume, 0 to 1." },
      { name: "maxSeconds", type: "number", default: "3", description: "Longest recording, in seconds." },
      { name: "onRecord", type: "(slot, seconds, pitch) => void", default: "undefined", description: "Called after each recording. pitch is in Hz, or null for noisy sounds." },
      { name: "onGenerate", type: "(roles: Record<RoleId, number>) => void", default: "undefined", description: "Called when the tune is generated, with the sound number (1 to 5) each robot plays." },
      { name: "onPlayChange", type: "(playing: boolean) => void", default: "undefined", description: "Called when the band starts or stops." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import RobotBand from "@/showcase/robot-band";

export default function Example() {
  return (
    <RobotBand
      defaultGenre="bossa"
      onGenerate={(roles) => console.log("melody plays sound", roles.melo)}
    />
  );
}`,
  },
  {
    slug: "thermometer-rating",
    name: "Thermometer Rating",
    type: "input",
    week: 7,
    description: "A 1 to 5 rating input shaped like a thermometer: drag the mercury up and the colour, the face and the label heat up from Freezing to On fire.",
    Component: ThermometerRating,
    previewScale: 0.56,
    date: "2026-11-17",
    summary:
      "A rating input that replaces the usual row of stars with a glass thermometer. Press anywhere on the tube and drag: the mercury follows your finger and its colour slides from icy blue through yellow to hot red. A little face next to it reacts live, from a shivering frown at 1 to a beaming grin at 5, and the label changes from Freezing to On fire. Let go and the mercury springs onto the nearest whole level. At 1 frost sparkles around the bulb, at 5 heat bubbles rise out of it. Press Send rating to submit it and get a thank-you note. It works with the keyboard as a real slider and makes a soft tick on every level.",
    features: [
      "Drag or tap anywhere on the thermometer; the mercury follows the pointer, then springs to the nearest of 5 levels",
      "Colour of the mercury, bulb glow, label and Send button moves smoothly from cold blue to hot red",
      "SVG face that reacts live: the mouth bends from frown to grin, cheeks blush, it shivers at 1 and bobs happily at 5",
      "Frost sparkles at level 1 and rising heat bubbles at level 5",
      "Five custom labels (Freezing, Chilly, Okay, Warm, On fire! by default) and a custom question",
      "Optional Send rating button with a thank-you note and a Change link",
      "Soft tick sound on each level and a chime on send, made with Web Audio (can be turned off)",
      "Accessible slider: role, value text, arrow keys, Home/End and number keys 1 to 5, visible focus",
      "Touch friendly (pointer capture, no page scroll while dragging), reduced-motion support and a compact phone layout",
    ],
    howToUse: [
      "Press on the thermometer and drag the mercury up or down.",
      "Watch the face and the label change, then let go to pick that level.",
      "Or focus it and use the arrow keys, or press 1 to 5.",
      "Press Send rating. Use Change to rate again.",
    ],
    tech: ["React", "TypeScript", "SVG", "Pointer Events", "Web Audio API", "CSS animations"],
    props: [
      { name: "question", type: "string", default: '"How did you like this component?"', description: "Text shown above the thermometer." },
      { name: "labels", type: "[string, string, string, string, string]", default: '["Freezing", "Chilly", "Okay", "Warm", "On fire!"]', description: "Label for each level, coldest first." },
      { name: "defaultValue", type: "number", default: "4", description: "Rating selected at the start, 1 to 5." },
      { name: "showSubmit", type: "boolean", default: "true", description: "Show the Send button and the thank-you note." },
      { name: "submitLabel", type: "string", default: '"Send rating"', description: "Text on the Send button." },
      { name: "sound", type: "boolean", default: "true", description: "Play a soft tick on every level and a chime on send." },
      { name: "disabled", type: "boolean", default: "false", description: "Lock the rating." },
      { name: "onChange", type: "(value: number) => void", default: "undefined", description: "Called when the rating settles on a new level." },
      { name: "onSubmit", type: "(value: number) => void", default: "undefined", description: "Called when Send is pressed." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import ThermometerRating from "@/showcase/thermometer-rating";

export default function Example() {
  return (
    <ThermometerRating
      question="How was your coffee?"
      labels={["Ice cold", "Lukewarm", "Fine", "Hot", "Perfect!"]}
      onSubmit={(value) => console.log("Rated", value)}
    />
  );
}`,
  },
  {
    slug: "ink-blot-maker",
    name: "Ink Blot Maker",
    type: "section",
    week: 8,
    description: "A mini ink studio: paint on one half, fold the paper and get a mirrored Rorschach blot. Blow ink with a straw, tilt it to drip, bring it to life with googly eyes.",
    Component: InkBlotMaker,
    previewWidth: 820,
    previewScale: 0.34,
    date: "2026-11-20",
    summary:
      "A small art studio built around the old Rorschach trick. Paint on one side of the paper with a pen, a soft brush, a rainbow brush, ink drops, spray or splatter, then press Fold: the paper flips over, presses the wet ink onto the other side and opens again with a perfectly mirrored blot, and it guesses what it sees. Fold left and right, top and bottom, or four ways for a kaleidoscope. Turn on Live mirror to paint both sides at once. A straw tool blows the ink into branching veins, Tilt paper makes the wet ink run down in drips, and Bring to life gives the blot googly eyes that follow your pointer, blink and talk. Sign it with a red seal, replay how it was painted as a timelapse, download a PNG, or hang it in a framed gallery that is saved in the browser.",
    features: [
      "8 tools: pen, soft brush, rainbow brush, wet ink drop that spreads, straw blow, spray, splatter and eraser",
      "10 ink colours plus a picker for any colour, size slider and 4 papers (cream, white, kraft, black)",
      "Fold animation in 3 ways (left/right, top/bottom, four ways) that presses the wet ink across, then guesses what it looks like",
      "Live mirror paints every stroke on all folded sides at once",
      "Straw blow: drag away from the ink and it branches out like blown-ink art",
      "Tilt paper: wet ink runs down in drips with a drop at the end",
      "Bring to life: googly eyes that follow the pointer, blink, a breathing wobble and speech bubbles",
      "Red signature seal with initials from the picture name, timelapse replay and Undo",
      "Framed gallery with name and date, saved in localStorage, click a frame to keep editing; PNG download",
      "Keyboard shortcuts, touch drawing without page scroll, paper and ink sounds made with Web Audio",
    ],
    howToUse: [
      "Pick a colour and a tool, then paint on one half of the paper.",
      "Press Fold (or F) to press the ink onto the other half. Try the ↕ and ✚ folds too.",
      "Use Straw blow: press on the ink and drag outward. Press Tilt paper to make it drip.",
      "Press Bring to life, then move your pointer around the eyes.",
      "Type a name, press Sign, then Add to gallery or ⬇ PNG.",
    ],
    tech: ["React", "TypeScript", "Canvas 2D", "Pointer Events", "Web Audio API", "localStorage", "CSS 3D transforms"],
    props: [
      { name: "colors", type: "string[]", default: "10 ink colours", description: "Ink colours in the palette. A picker for any colour is always added." },
      { name: "papers", type: "string[]", default: '["#f6efe2", "#ffffff", "#c9a77c", "#17151c"]', description: "Paper colours. The first one is used at the start." },
      { name: "defaultTool", type: '"pen" | "brush" | "rainbow" | "drop" | "blow" | "spray" | "splat" | "eraser"', default: '"brush"', description: "Tool selected at the start." },
      { name: "defaultMode", type: '"v" | "h" | "q"', default: '"v"', description: "Fold at the start: left/right, top/bottom or four ways." },
      { name: "showExample", type: "boolean", default: "true", description: "Start with a folded example blot." },
      { name: "showGallery", type: "boolean", default: "true", description: "Show the framed gallery under the studio." },
      { name: "storageKey", type: "string", default: '"ink-blot-gallery"', description: "localStorage key for the gallery. Empty string turns saving off." },
      { name: "signature", type: "string", default: '"INK"', description: "Initials on the seal when no picture name is typed." },
      { name: "sound", type: "boolean", default: "true", description: "Paper, ink and squeak sounds." },
      { name: "onSave", type: "(picture: { name: string; dataUrl: string }) => void", default: "undefined", description: "Called when a picture is added to the gallery, with a full size PNG." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import InkBlotMaker from "@/showcase/ink-blot-maker";

export default function Example() {
  return (
    <InkBlotMaker
      defaultMode="q"
      signature="Yomna T"
      onSave={({ name, dataUrl }) => console.log("Saved", name, dataUrl.length)}
    />
  );
}`,
  },
  {
    slug: "skill-sphere",
    name: "Skill Sphere",
    type: "section",
    week: 8,
    description: "Your skills floating on a 3D globe. Drag to spin, click a skill to bring it to the front with a detail card, filter by category and morph the cloud into a ring, a DNA helix or a heart.",
    Component: SkillSphere,
    previewWidth: 820,
    previewScale: 0.28,
    date: "2026-11-21",
    summary:
      "A portfolio skills section that feels like a toy. Every skill is a coloured tag placed on a 3D sphere that spins slowly and leans toward your pointer. Drag it and it keeps spinning with momentum, then slows down. Click a skill and the globe turns until that skill faces you, then a card slides in with its level bar, experience and related skills, while glowing dashed lines with travelling sparks link it to those related skills. Filter by category or search, and everything that does not match fades into the back. The shape buttons fly every tag into a new formation: a Saturn ring, a DNA helix with rungs, or a heart with a glowing outline, and Scatter blows them apart before they snap back. Visitors can add their own skill with an emoji, a category and a level; it flies out of the centre and is kept in localStorage.",
    features: [
      "Real 3D tag cloud: depth based size, fade and blur, sorted so front tags sit on top",
      "Drag to spin with momentum, gentle auto rotation, tilt toward the pointer, wheel and ＋/－ zoom, pause button",
      "Click a skill: the sphere rotates it to the front and opens a detail card with an animated level bar, experience and related chips",
      "Animated links from the selected skill to its related skills, with sparks running along curved lines",
      "Category filter buttons and live search that fade non matching tags",
      "Shape morph: Globe, Saturn ring, DNA helix (with rungs) and Heart (with a glowing outline), plus Scatter",
      "Add your own skill (emoji, name, category, level) that flies in from the centre and is saved in localStorage",
      "Stats row with skill count, categories, average level and top skill",
      "Keyboard: arrow keys spin, Tab moves through tags, Enter selects, Esc closes; soft Web Audio pings with a mute button",
      "Respects prefers-reduced-motion and works with touch (no page scroll while dragging)",
    ],
    howToUse: [
      "Drag the sphere to spin it, or scroll over it to zoom.",
      "Click a skill to bring it to the front and read its card. Click a related chip to jump.",
      "Pick a category or type in the search box to highlight skills.",
      "Try Ring, DNA and Heart, then press Scatter.",
      "Type a new skill at the bottom and press Add.",
    ],
    tech: ["React", "TypeScript", "CSS 3D projection", "Canvas 2D", "Pointer Events", "Web Audio API", "localStorage"],
    props: [
      { name: "skills", type: "Skill[]", default: "24 sample skills", description: "Skills as { emoji, name, category, level, experience?, description?, related? }." },
      { name: "categories", type: "Record<string, string>", default: "Frontend, Design, Tools, Fun", description: "Category name to colour. The order sets the filter buttons." },
      { name: "title", type: "string", default: '"✨ My Skills"', description: "Heading of the section." },
      { name: "defaultShape", type: '"sphere" | "ring" | "helix" | "heart"', default: '"sphere"', description: "Shape at the start." },
      { name: "autoRotate", type: "boolean", default: "true", description: "Spin slowly on its own." },
      { name: "allowAdd", type: "boolean", default: "true", description: "Show the form for adding a skill." },
      { name: "storageKey", type: "string", default: '"skill-sphere:v1"', description: "localStorage key for added skills. Empty string turns saving off." },
      { name: "height", type: "number", default: "480", description: "Height of the 3D stage in px." },
      { name: "sound", type: "boolean", default: "true", description: "Soft pings made with Web Audio." },
      { name: "onSelect", type: "(skill: Skill | null) => void", default: "undefined", description: "Called when a skill is selected, or with null when the card closes." },
      { name: "onAdd", type: "(skill: Skill) => void", default: "undefined", description: "Called when a visitor adds a skill." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import SkillSphere from "@/showcase/skill-sphere";

export default function Skills() {
  return (
    <SkillSphere
      title="What I work with"
      categories={{ Code: "#7fd6c2", Design: "#ff7a90", Life: "#ffb86b" }}
      skills={[
        { emoji: "⚛️", name: "React", category: "Code", level: 90, related: ["CSS"] },
        { emoji: "🎨", name: "CSS", category: "Code", level: 85, related: ["Figma"] },
        { emoji: "🖌", name: "Figma", category: "Design", level: 80 },
        { emoji: "☕", name: "Coffee", category: "Life", level: 100 },
      ]}
      onSelect={(skill) => console.log(skill?.name)}
    />
  );
}`,
  },
  {
    slug: "box-model-inspector",
    name: "Box Model Inspector",
    type: "input",
    week: 9,
    description: "A DevTools style box model diagram you can drag: change margin, border, padding and width, watch a real button update live in X-ray colours, and copy the CSS.",
    Component: BoxModelInspector,
    previewWidth: 780,
    previewScale: 0.4,
    date: "2026-12-03",
    summary:
      "A small learning tool that looks like the box model panel in Chrome DevTools, but every number is a handle. Drag a number left or right (or focus it and use the arrow keys) and that side of the margin, border or padding changes. Next to it a real button is styled with those exact values. In X-ray view it is painted in the DevTools colours, so you can see the orange margin, yellow border, green padding and blue content around the text; switch to Real look to see the plain button. Flip between content-box and border-box and the note under the diagram does the maths for you, so you can see why width: 160px is not always 160px wide. The CSS block updates live with shorthand values and can be copied.",
    features: [
      "Nested margin, border, padding and content boxes in DevTools colours, with a number on every side",
      "Drag any number sideways to change it, or use arrow keys (Shift for steps of 10)",
      "Change all 4 sides together, or each side on its own",
      "Live preview of a real element with X-ray colours (margin, border, padding, content) or the real look",
      "content-box and border-box switch with a note that adds up the real width and the space it takes",
      "Hover a layer to highlight it and read what it does",
      "Generated CSS with smart shorthand (1, 2 or 4 values) and a Copy button",
      "Reset button, soft ticks while dragging (Web Audio), keyboard and touch friendly, reduced motion support",
    ],
    howToUse: [
      "Drag a number in the diagram left or right, or click it and use the arrow keys.",
      "Switch to Each side to change one side only.",
      "Toggle content-box and border-box and read the note under the diagram.",
      "Use X-ray and Real look to compare, then press Copy for the CSS.",
    ],
    tech: ["React", "TypeScript", "CSS box model", "Pointer Events", "Clipboard API", "Web Audio API"],
    props: [
      { name: "label", type: "string", default: '"Subscribe"', description: "Text inside the live element." },
      { name: "selector", type: "string", default: '".subscribe"', description: "Class name used in the generated CSS." },
      { name: "defaultMargin", type: "[number, number, number, number]", default: "[16, 16, 16, 16]", description: "Margin at the start: top, right, bottom, left." },
      { name: "defaultBorder", type: "[number, number, number, number]", default: "[3, 3, 3, 3]", description: "Border width at the start." },
      { name: "defaultPadding", type: "[number, number, number, number]", default: "[12, 28, 12, 28]", description: "Padding at the start." },
      { name: "defaultWidth", type: "number", default: "160", description: "Width in px (20 to 320)." },
      { name: "defaultHeight", type: "number", default: "24", description: "Line height of the content in px." },
      { name: "defaultBoxSizing", type: '"content-box" | "border-box"', default: '"content-box"', description: "box-sizing at the start." },
      { name: "defaultView", type: '"xray" | "real"', default: '"xray"', description: "Preview in DevTools colours or the real look." },
      { name: "linkSides", type: "boolean", default: "true", description: "Change all 4 sides of a layer together at the start." },
      { name: "sound", type: "boolean", default: "true", description: "Soft ticks while dragging." },
      { name: "onChange", type: "(css: BoxModelCss) => void", default: "undefined", description: "Called with width, lineHeight, margin, border, padding and boxSizing on every change." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import BoxModelInspector from "@/showcase/box-model-inspector";

export default function Example() {
  return (
    <BoxModelInspector
      label="Buy now"
      selector=".buy-button"
      defaultPadding={[10, 24, 10, 24]}
      defaultBoxSizing="border-box"
      onChange={(css) => console.log(css.padding)}
    />
  );
}`,
  },
  {
    slug: "led-spinner-pro",
    name: "LED Spinner Pro",
    type: "loader",
    week: 9,
    description: "A realistic 3D fidget spinner with LEDs. Flick it and the light trails draw your text, a live clock, a beat equalizer or the RPM in the air.",
    Component: LedSpinnerPro,
    previewWidth: 640,
    previewScale: 0.5,
    date: "2026-12-07",
    summary:
      "A black metal fidget spinner built in three.js, with real reflections, soft shadows and three LEDs on its arms. Drag sideways to flick it (or turn the motor on) and the LEDs leave glowing trails that light up the floor. Once it is spinning fast enough the LEDs act like a persistence of vision display: a dot matrix picture appears in the air above it. There are four modes. Text shows your own message and scrolls it if it is long. Clock draws a live analog or digital clock. Beat plays a small lofi drum loop, flashes the LEDs on every kick, changes colour each bar and shows a live equalizer. Speed shows the RPM, turns the LEDs from green to red as it speeds up, and throws sparks in overdrive. The spinner slows down with real friction and hums with its speed.",
    features: [
      "Realistic 3D spinner: metal body with clearcoat, steel bearings with balls, environment reflections and soft shadows",
      "Flick by dragging sideways (mouse or touch), a Flick button, or a Motor that keeps it spinning",
      "LED light trails whose length follows the speed, and LED light that reflects on the floor",
      "Dot matrix POV display that fades in at speed",
      "Text mode with your own message (up to 16 characters, long text scrolls)",
      "Clock mode with live analog or digital face",
      "Beat mode with a Web Audio lofi loop, kick flashes, colour per bar and a live equalizer",
      "Speed mode with RPM readout, green to red colour and overdrive sparks",
      "Friction physics, speed based hum, pauses rendering when off screen, cleans up WebGL and audio on unmount",
    ],
    howToUse: [
      "Drag sideways across the spinner fast to flick it, or press Motor on.",
      "Pick a mode with the tabs at the top: Text, Clock, Beat or Speed.",
      "In Text mode type your own message in the box.",
      "In Clock mode switch between Analog and Digital.",
      "Keep the sound on for the hum and the Beat mode music.",
    ],
    tech: ["React", "TypeScript", "three.js", "WebGL", "Canvas 2D", "Web Audio API", "Pointer Events"],
    props: [
      { name: "text", type: "string", default: '"LOFI STACK"', description: "Message drawn in Text mode (up to 16 characters)." },
      { name: "defaultMode", type: '"text" | "clock" | "beat" | "speed"', default: '"text"', description: "Mode at the start." },
      { name: "defaultFace", type: '"analog" | "digital"', default: '"analog"', description: "Clock face at the start." },
      { name: "editable", type: "boolean", default: "true", description: "Show the text box in Text mode." },
      { name: "autoMotor", type: "boolean", default: "false", description: "Start with the motor running (off when the visitor prefers reduced motion)." },
      { name: "height", type: "number", default: "380", description: "Height of the 3D stage in px." },
      { name: "sound", type: "boolean", default: "true", description: "Hum and the Beat mode music (Web Audio)." },
      { name: "overdriveRpm", type: "number", default: "450", description: "RPM where Speed mode turns red and throws sparks." },
      { name: "onModeChange", type: "(mode: LedMode) => void", default: "undefined", description: "Called when the mode changes." },
      { name: "onSpeedChange", type: "(rpm: number) => void", default: "undefined", description: "Called about 4 times a second with the RPM." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import LedSpinnerPro from "@/showcase/led-spinner-pro";
import PipeFlowGarden from "@/showcase/pipe-flow-garden";

export default function Example() {
  return (
    <LedSpinnerPro
      text="HELLO"
      defaultMode="clock"
      autoMotor
      onSpeedChange={(rpm) => console.log(rpm)}
    />
  );
}`,
  },
  {
    slug: "pipe-flow-garden",
    name: "Pipe Flow Garden",
    type: "section",
    week: 10,
    description: "A 50 level pipe puzzle. Turn the pipes so water runs from the tap to the plants and watch the flowers bloom.",
    Component: PipeFlowGarden,
    previewWidth: 600,
    previewScale: 0.45,
    date: "2026-12-21",
    summary:
      "A cozy puzzle game in three worlds: a garden, a rooftop and a night garden. Tap a pipe to turn it. As soon as pipes join up, water fills them from the tap and keeps flowing inside, so you can always see how far it gets. When the water reaches a pot, the plant grows and a flower opens. Level 1 is a tiny 3 by 3 board with only a few pipes. Every few levels something new arrives: bigger boards, decoy pipes you do not need, T pipes, two pots and then three, up to an 8 by 8 board at level 50. Every level is fixed, so everyone gets the same board, and every board is built from a real path, so it can always be solved.",
    features: [
      "50 levels in 3 worlds, from a 3 by 3 board with a few pipes to an 8 by 8 board with three pots",
      "Level map with stars and locks; each level opens after the one before it",
      "Water fills joined pipes live, tile by tile, with a flowing shine inside the pipe",
      "Plants grow and flowers bloom when water reaches them; open pipe ends drip to show a leak",
      "3 stars for solving within the turn limit without hints; stars are saved in the browser",
      "Undo, Hint (a wrong pipe blinks) and Restart; right click turns a pipe back",
      "Seeded level generator: same level number always gives the same board, and it is always solvable",
      "Keyboard play (Tab to a pipe, Enter or Space to turn), soft Web Audio clicks and water sound, reduced motion support",
    ],
    howToUse: [
      "Tap a pipe to turn it a quarter turn.",
      "Join the pipes from the red tap on the left to the pot on the right.",
      "Water shows how far the path reaches. Keep turning until the flower blooms.",
      "Use Map to pick a level, Undo to step back and Hint if you are stuck.",
    ],
    tech: ["React", "TypeScript", "SVG", "CSS transitions", "Web Audio API", "localStorage"],
    props: [
      { name: "startLevel", type: "number", default: "1", description: "Level to open first (1 to 50)." },
      { name: "startOnMap", type: "boolean", default: "false", description: "Open on the level map." },
      { name: "unlockAll", type: "boolean", default: "false", description: "Unlock every level from the start." },
      { name: "showUnlockSwitch", type: "boolean", default: "true", description: "Show the Unlock all switch on the map." },
      { name: "sound", type: "boolean", default: "true", description: "Click and water sounds (Web Audio)." },
      { name: "storageKey", type: "string", default: '"pipe-flow-garden-stars"', description: "localStorage key for stars. Empty string saves nothing." },
      { name: "onLevelComplete", type: "(level: number, stars: number) => void", default: "undefined", description: "Called when a level is solved." },
      { name: "className", type: "string", default: '""', description: "Extra class on the wrapper." },
    ],
    usage: `import PipeFlowGarden from "@/showcase/pipe-flow-garden";

export default function Example() {
  return (
    <PipeFlowGarden
      startLevel={1}
      onLevelComplete={(level, stars) => console.log(level, stars)}
    />
  );
}`,
  },
];

export const getItem = (slug: string) => registry.find((c) => c.slug === slug);
