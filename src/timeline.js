// The original 16 choreography units play at half speed for readable captions.
export const LOOP_SECONDS = 32;
const PERIOD = 16;

export function ramp01(value, start, end) {
  return Math.min(1, Math.max(0, (value - start) / (end - start)));
}

const CAPTIONS = [
  [3, 'During the feast, when drink is wanted, the head butler calls to the angel to blow his trumpet'],
  [5.6, 'The man hidden in the vault blows hard into the pipe to the angel, who raises the trumpet to his mouth and sounds it loudly'],
  [12, 'Hearing it, servants in the cellar outside pour the four drinks into their conduits; the serpents pour wine, clarified mare’s milk, honey mead and rice wine'],
  [13.8, 'The butlers draw from the silver bowls and the cup-bearer climbs to the Khan, who drinks as an attendant cries “Uuhai!” and the music begins'],
  [16, 'When the Khan has drunk, the attendant cries again and the music stops; the cup-bearer comes down the other flight and all drink in turn'],
];

export function readTimeline(seconds) {
  const time = (seconds % LOOP_SECONDS) / LOOP_SECONDS * PERIOD;
  const step = CAPTIONS.findIndex(([end]) => time < end);
  return {
    time,
    stepLabel: `Step ${step + 1} of ${CAPTIONS.length}`,
    caption: CAPTIONS[step][1],
    progress: time / PERIOD,
  };
}
