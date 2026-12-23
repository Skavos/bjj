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
  { name: 'Half Guard', under: 'half-u', over: 'half-o' },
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
    round: { start: 'Ihr steht, noch ohne Griffe.', you: 'wenn du ihn zu Boden bringst', other: 'wenn er dich zu Boden bringt' },
  },
  {
    id: 'guard-u', name: 'Guard, unten',
    ideas: [
      ['der andere in meiner Guard aufsteht', 'beide Knöchel festhalten und ihn nach hinten kippen'],
      ['der andere an meinen Knien vorbeikommt', 'Unterarme gegen Schulter und Hüfte, dann ein Knie dazwischen'],
    ],
    round: { start: 'Du liegst unten, der andere ist in deiner Guard.', you: 'wenn du ihn umdrehst oder er abklopft', other: 'wenn er an deinen Beinen vorbei ist' },
  },
  {
    id: 'guard-o', name: 'Guard, oben',
    ideas: [
      ['der andere meine Ärmel hält', 'zuerst die Griffe lösen, dann an den Beinen vorbei'],
      ['der andere die Beine geschlossen hat', 'aufrecht bleiben, seine Hüfte festhalten, dann aufstehen'],
    ],
    round: { start: 'Du bist oben in der Guard des anderen.', you: 'wenn du an seinen Beinen vorbei bist', other: 'wenn er dich umdreht oder du abklopfst' },
  },
  {
    id: 'half-u', name: 'Half Guard, unten',
    ideas: [
      ['ich flach auf dem Rücken liege', 'auf die Seite drehen und den Arm unter seine Achsel'],
      ['der andere meinen Kopf wegdrückt', 'Unterarm vor seine Schulter, bis wieder Platz ist'],
    ],
    round: { start: 'Du liegst unten in der Half Guard, auf der Seite.', you: 'wenn du ihn umdrehst, seinen Rücken nimmst oder wieder beide Beine vor ihm hast', other: 'wenn er sein Bein befreit' },
  },
  {
    id: 'half-o', name: 'Half Guard, oben',
    ideas: [
      ['der andere seinen Arm unter meiner Achsel hat', 'meinen Arm fest über seinen legen und seine Schulter zur Matte drücken'],
      ['mein Fuß festhängt', 'zuerst seine Schultern flach machen, dann das Knie befreien'],
    ],
    round: { start: 'Du bist oben in der Half Guard.', you: 'wenn du dein Bein befreist', other: 'wenn er dich umdreht, deinen Rücken nimmt oder wieder beide Beine vor dir hat' },
  },
  {
    id: 'side-u', name: 'Side Control, unten',
    ideas: [
      ['der andere schwer auf meiner Brust liegt', 'Unterarme an Hals und Hüfte, Platz machen, Knie dazwischen'],
      ['der andere zur Mount will', 'Knie und Ellbogen zusammen, damit kein Bein durchpasst'],
    ],
    round: { start: 'Du liegst unten in Side Control.', you: 'wenn du ein Bein dazwischen bekommst oder aufstehst', other: 'wenn er in die Mount oder auf deinen Rücken kommt oder du abklopfst' },
  },
  {
    id: 'side-o', name: 'Side Control, oben',
    ideas: [
      ['der andere mich mit den Unterarmen wegdrückt', 'seinen Ellbogen anheben und näher an ihn heran'],
      ['der andere sich von mir wegdreht', 'mitgehen und den Rücken nehmen'],
    ],
    round: { start: 'Du bist oben in Side Control.', you: 'wenn du in die Mount oder auf seinen Rücken kommst oder er abklopft', other: 'wenn er ein Bein dazwischen bekommt oder aufsteht' },
  },
  {
    id: 'mount-u', name: 'Mount, unten',
    ideas: [
      ['der andere sich mit einer Hand abstützt', 'diesen Arm und den Fuß derselben Seite einklemmen, über die Schulter brücken'],
      ['der andere locker sitzt', 'Ellbogen ans Knie, auf die Seite, Bein zurückholen'],
    ],
    round: { start: 'Du liegst unten in der Mount.', you: 'wenn du ein Bein dazwischen bekommst oder ihn umdrehst', other: 'wenn er auf deinen Rücken kommt oder du abklopfst' },
  },
  {
    id: 'mount-o', name: 'Mount, oben',
    ideas: [
      ['der andere brückt', 'Hände weit aufsetzen und schwer bleiben'],
      ['der andere sich auf die Seite dreht', 'mit den Knien nachrücken oder den Rücken nehmen'],
    ],
    round: { start: 'Du sitzt oben in der Mount.', you: 'wenn du auf seinen Rücken kommst oder er abklopft', other: 'wenn er ein Bein dazwischen bekommt oder dich umdreht' },
  },
  {
    id: 'back-u', name: 'Rücken, Abwehr',
    ideas: [
      ['der andere einen Arm an meinem Hals hat', 'zuerst mit beiden Händen diesen Arm festhalten, dann die Schultern zur Matte'],
      ['ein Fuß des anderen locker ist', 'Hüfte über dieses Bein schieben und zu ihm drehen'],
    ],
    round: { start: 'Der andere hat deinen Rücken, beide Füße innen an deinen Oberschenkeln.', you: 'wenn du frei bist oder ihn anschaust', other: 'wenn du abklopfst' },
  },
  {
    id: 'back-o', name: 'Rücken, Angriff',
    ideas: [
      ['der andere meine Hände abwehrt', 'eine Hand festhalten, mit der anderen an den Hals'],
      ['der andere die Schultern zur Matte bringt', 'mitdrehen und in die Mount'],
    ],
    round: { start: 'Du hast den Rücken des anderen, beide Füße innen an seinen Oberschenkeln.', you: 'wenn er abklopft', other: 'wenn er frei ist oder dich anschaut' },
  },
  {
    id: 'turtle-u', name: 'Turtle, unten',
    ideas: [
      ['der andere um mich herumläuft', 'mitdrehen und ein Bein greifen'],
      ['der andere einen Fuß in meine Leiste setzen will', 'Ellbogen ans Knie, damit keine Lücke bleibt'],
    ],
    round: { start: 'Du bist in der Turtle.', you: 'wenn du aufstehst oder ihn vor deine Beine bekommst', other: 'wenn er auf deinen Rücken kommt oder du abklopfst' },
  },
  {
    id: 'turtle-o', name: 'Turtle, oben',
    ideas: [
      ['der andere ganz zu ist', 'Gewicht auf ihn, dann an einer Seite die Lücke öffnen'],
      ['der andere aufstehen will', 'seine Hüfte festhalten und ihn zurückziehen'],
    ],
    round: { start: 'Der andere ist in der Turtle, du bist daneben.', you: 'wenn du auf seinen Rücken kommst oder er abklopft', other: 'wenn er aufsteht oder dich vor seine Beine bekommt' },
  },
  {
    id: 'legs-u', name: 'Beinhebel, Abwehr',
    ideas: [
      ['der andere mein Bein umschließt', 'zuerst das Knie befreien, dann aufstehen'],
      ['ich nicht weiß, wo der Druck herkommt', 'sofort abklopfen'],
    ],
    round: { start: 'Der andere hält ein Bein von dir fest. Langsam und ohne Abschluss.', you: 'wenn dein Knie frei ist', other: 'wenn er es 10 Sekunden hält' },
  },
  {
    id: 'legs-o', name: 'Beinhebel, Angriff',
    ideas: [
      ['der andere das Knie herausziehen will', 'zuerst über dem Knie festhalten, dann erst an den Fuß'],
      ['der andere aufsteht', 'sein zweites Bein mitgreifen'],
    ],
    round: { start: 'Du hältst ein Bein des anderen fest. Langsam und ohne Abschluss.', you: 'wenn du es 10 Sekunden hältst', other: 'wenn sein Knie frei ist' },
  },
];

export const SPOT_IDS = list.map((s) => s.id) as readonly SpotId[];
const byId = new Map(list.map((s) => [s.id, s]));
export const spot = (id: SpotId): Spot => byId.get(id)!;
/** What tells the two sides of a row apart: „unten“, „Abwehr“. */
export const sideOf = (id: SpotId): string => spot(id).name.split(', ')[1] ?? '';
export const isSpot = (s: string | undefined): s is SpotId => byId.has(s as SpotId);
