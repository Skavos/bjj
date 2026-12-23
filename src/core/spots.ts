/**
 * The places where a round is decided, always seen from oneself. Order: from standing down to the
 * ground, the same everywhere in the app, so that a place is found without reading.
 *
 * Ideas and rounds are common fundamentals, meant as a start. What the coach shows comes first.
 */
export type SpotId =
  | 'stand'
  | 'guard-u' | 'guard-o'
  | 'half-u' | 'half-o'
  | 'side-u' | 'side-o'
  | 'mount-u' | 'mount-o'
  | 'back-u' | 'back-o'
  | 'turtle-u' | 'turtle-o'
  | 'legs-u' | 'legs-o';

export interface Spot {
  id: SpotId;
  name: string;
  /** „Wenn …, dann …“ to start from. */
  ideas: readonly (readonly [when: string, then: string])[];
  /** A round that starts right there. */
  round: { start: string; you: string; other: string };
}

export interface SpotRow {
  name: string;
  /** Missing `over`: the place has no two sides (standing). */
  under: SpotId;
  over?: SpotId;
}

export const ROWS: readonly SpotRow[] = [
  { name: 'Stand', under: 'stand' },
  { name: 'Guard', under: 'guard-u', over: 'guard-o' },
  { name: 'Halbe Guard', under: 'half-u', over: 'half-o' },
  { name: 'Side Control', under: 'side-u', over: 'side-o' },
  { name: 'Mount', under: 'mount-u', over: 'mount-o' },
  { name: 'Rücken', under: 'back-u', over: 'back-o' },
  { name: 'Turtle', under: 'turtle-u', over: 'turtle-o' },
  { name: 'Beinhebel', under: 'legs-u', over: 'legs-o' },
];

const list: readonly Spot[] = [
  {
    id: 'stand', name: 'Stand',
    ideas: [
      ['der andere meinen Kragen greift', 'zuerst den Griff lösen, dann erst selbst angreifen'],
      ['der andere den Kopf tief nimmt', 'seinen Kopf nach unten ziehen und nach vorn um ihn herum'],
    ],
    round: { start: 'Ihr steht, noch ohne Griffe.', you: 'mit einem Takedown', other: 'mit einem Takedown' },
  },
  {
    id: 'guard-u', name: 'Guard, unten',
    ideas: [
      ['der andere in meiner Guard aufsteht', 'beide Knöchel festhalten und ihn nach hinten kippen'],
      ['der andere an meinen Knien vorbeikommt', 'Rahmen an Schulter und Hüfte, Knie wieder dazwischen'],
    ],
    round: { start: 'Du liegst unten, der andere ist in deiner Guard.', you: 'mit Sweep oder Submission', other: 'mit dem Pass' },
  },
  {
    id: 'guard-o', name: 'Guard, oben',
    ideas: [
      ['der andere meine Ärmel hält', 'zuerst die Griffe lösen, dann passen'],
      ['der andere die Beine geschlossen hat', 'aufrecht bleiben, seine Hüfte festhalten, dann aufstehen'],
    ],
    round: { start: 'Du bist oben in der Guard des anderen.', you: 'mit dem Pass', other: 'mit Sweep oder Submission' },
  },
  {
    id: 'half-u', name: 'Halbe Guard, unten',
    ideas: [
      ['ich flach auf dem Rücken liege', 'auf die Seite drehen und den Arm unter seine Achsel'],
      ['der andere meinen Kopf wegdrückt', 'Unterarm vor seine Schulter, bis wieder Platz ist'],
    ],
    round: { start: 'Du liegst unten in der halben Guard, auf der Seite.', you: 'mit Sweep, Rücken oder ganzer Guard', other: 'mit dem Pass' },
  },
  {
    id: 'half-o', name: 'Halbe Guard, oben',
    ideas: [
      ['der andere seinen Arm unter meiner Achsel hat', 'meinen Arm fest über seinen legen und seine Schulter zur Matte drücken'],
      ['mein Fuß festhängt', 'zuerst seine Schultern flach machen, dann das Knie befreien'],
    ],
    round: { start: 'Du bist oben in der halben Guard.', you: 'mit dem Pass oder einer Submission', other: 'mit Sweep oder ganzer Guard' },
  },
  {
    id: 'side-u', name: 'Side Control, unten',
    ideas: [
      ['der andere schwer auf meiner Brust liegt', 'Unterarme an Hals und Hüfte, Platz machen, Knie dazwischen'],
      ['der andere zur Mount will', 'Knie und Ellbogen zusammen, damit kein Bein durchpasst'],
    ],
    round: { start: 'Du liegst unten in Side Control.', you: 'mit Guard oder wenn du aufstehst', other: 'mit Mount, Rücken oder Submission' },
  },
  {
    id: 'side-o', name: 'Side Control, oben',
    ideas: [
      ['der andere einen Rahmen baut', 'seinen Ellbogen anheben und näher an ihn heran'],
      ['der andere sich von mir wegdreht', 'mitgehen und den Rücken nehmen'],
    ],
    round: { start: 'Du bist oben in Side Control.', you: 'mit Mount, Rücken oder Submission', other: 'mit Guard oder wenn er aufsteht' },
  },
  {
    id: 'mount-u', name: 'Mount, unten',
    ideas: [
      ['der andere sich mit einer Hand abstützt', 'diesen Arm und den Fuß derselben Seite einklemmen, über die Schulter brücken'],
      ['der andere locker sitzt', 'Ellbogen ans Knie, auf die Seite, Bein zurückholen'],
    ],
    round: { start: 'Du liegst unten in der Mount.', you: 'mit Guard, halber Guard oder Umdrehen', other: 'mit Submission oder Rücken' },
  },
  {
    id: 'mount-o', name: 'Mount, oben',
    ideas: [
      ['der andere brückt', 'Hände weit aufsetzen und schwer bleiben'],
      ['der andere sich auf die Seite dreht', 'mit den Knien nachrücken oder den Rücken nehmen'],
    ],
    round: { start: 'Du sitzt oben in der Mount.', you: 'mit Submission oder Rücken', other: 'mit Guard, halber Guard oder Umdrehen' },
  },
  {
    id: 'back-u', name: 'Rücken, Abwehr',
    ideas: [
      ['der andere einen Arm an meinem Hals hat', 'zuerst mit beiden Händen diesen Arm festhalten, dann die Schultern zur Matte'],
      ['ein Haken offen ist', 'Hüfte über dieses Bein schieben und zu ihm drehen'],
    ],
    round: { start: 'Der andere hat deinen Rücken, beide Haken drin.', you: 'wenn du frei bist oder ihn anschaust', other: 'mit einer Submission' },
  },
  {
    id: 'back-o', name: 'Rücken, Angriff',
    ideas: [
      ['der andere meine Hände abwehrt', 'eine Hand festhalten, mit der anderen an den Hals'],
      ['der andere die Schultern zur Matte bringt', 'mitdrehen und in die Mount'],
    ],
    round: { start: 'Du hast den Rücken des anderen, beide Haken drin.', you: 'mit einer Submission', other: 'wenn er frei ist oder dich anschaut' },
  },
  {
    id: 'turtle-u', name: 'Turtle, unten',
    ideas: [
      ['der andere um mich herumläuft', 'mitdrehen und ein Bein greifen'],
      ['der andere einen Haken setzen will', 'Ellbogen ans Knie, damit keine Lücke bleibt'],
    ],
    round: { start: 'Du bist in der Turtle.', you: 'mit Guard oder wenn du aufstehst', other: 'mit Rücken oder Submission' },
  },
  {
    id: 'turtle-o', name: 'Turtle, oben',
    ideas: [
      ['der andere ganz zu ist', 'Gewicht auf ihn, dann an einer Seite die Lücke öffnen'],
      ['der andere aufstehen will', 'seine Hüfte festhalten und ihn zurückziehen'],
    ],
    round: { start: 'Der andere ist in der Turtle, du bist daneben.', you: 'mit Rücken oder Submission', other: 'mit Guard oder wenn er aufsteht' },
  },
  {
    id: 'legs-u', name: 'Beinhebel, Abwehr',
    ideas: [
      ['der andere mein Bein umschließt', 'zuerst das Knie befreien, dann aufstehen'],
      ['ich nicht weiß, wo der Druck herkommt', 'sofort abklopfen'],
    ],
    round: { start: 'Der andere hat ein Bein von dir. Langsam, nur Kontrolle, kein Abschluss.', you: 'wenn dein Knie frei ist', other: 'wenn er 10 Sekunden hält' },
  },
  {
    id: 'legs-o', name: 'Beinhebel, Angriff',
    ideas: [
      ['der andere das Knie herausziehen will', 'zuerst über dem Knie festhalten, dann erst an den Fuß'],
      ['der andere aufsteht', 'sein zweites Bein mitgreifen'],
    ],
    round: { start: 'Du hast ein Bein des anderen. Langsam, nur Kontrolle, kein Abschluss.', you: 'wenn du 10 Sekunden hältst', other: 'wenn sein Knie frei ist' },
  },
];

export const SPOT_IDS = list.map((s) => s.id) as readonly SpotId[];
const byId = new Map(list.map((s) => [s.id, s]));
export const spot = (id: SpotId): Spot => byId.get(id)!;
/** What tells the two sides of a row apart: „unten“, „Abwehr“. */
export const sideOf = (id: SpotId): string => spot(id).name.split(', ')[1] ?? '';
export const isSpot = (s: string | undefined): s is SpotId => byId.has(s as SpotId);
