// Shared site content. Copy comes from docs/WEBSITE.md page briefs; every claim traces to an
// approved row in _BrandFuse/evidence.md (row ids in the comments).

export const tagline = 'Big presence. True story. Animals on request.';
export const email = 'hello@setherik.com';
export const handsOnExotics = 'https://www.handsonexotics.com/';

export const nav = [
  { href: '/speaking/', label: 'Speaking' },
  { href: '/on-screen/', label: 'On screen' },
  { href: '/animals-on-set/', label: 'Animals on set' },
  { href: '/modeling/', label: 'Modeling' },
  { href: '/about/', label: 'About' },
];

export type InquiryType = 'speaking' | 'hosting' | 'tv' | 'on-set' | 'modeling';

export const inquiryTypes: { value: InquiryType; label: string }[] = [
  { value: 'speaking', label: 'Speaking' },
  { value: 'hosting', label: 'Hosting' },
  { value: 'tv', label: 'TV segment' },
  { value: 'on-set', label: 'On set' },
  { value: 'modeling', label: 'Modeling' },
];

export const inquire = (type: InquiryType = 'speaking') => `/inquire/?type=${type}`;

// [C-114] [C-099] [C-021] [C-113] [C-112] [C-012] [C-011] [C-005] [C-039] [C-098]
export const talks = [
  {
    id: 'i-built-a-zoo',
    title: 'I built a zoo',
    body: 'How a kid who spent all his time learning about animals adopted Zoe the Macaw at 19 and started Hands On Exotics in 2011. Today the zoo is home to over 200 animals. A talk about following your passions.',
    // Home rows: the body's own words, cut short.
    short: 'A talk about following your passions.',
    // Speaking page "Good for": fit, not a claim of past bookings (same rooms as the page's audience list).
    fit: 'youth conferences, libraries',
  },
  {
    id: 'finding-my-birth-mom',
    title: 'Finding my birth mom',
    body: 'Adoption, growing up different, and the story of finding my birth mom. A talk about celebrating differences, yours included.',
    short: 'A talk about celebrating differences, yours included.',
    fit: 'youth conferences, community events',
  },
  {
    id: 'black-and-queer',
    title: 'Black and queer, told personally',
    body: 'Black entrepreneurship, the Black experience and trans-racial adoption, from my own life rather than a platform.',
    short: 'Black entrepreneurship, the Black experience and trans-racial adoption.',
    fit: 'heritage months, Pride and workplace committees',
  },
  {
    id: 'good-pets-bad-pets',
    title: 'Good pets, bad pets',
    body: 'Exotic pets 101: which animals belong in a home, which don’t, and how to tell.',
    short: 'Which animals belong in a home, which don’t, and how to tell.',
    fit: 'libraries, community events',
  },
  {
    id: 'backyard-conservation',
    title: 'Backyard conservation',
    body: 'Endangered species and the wild next door, and what anyone can do about them.',
    short: 'Endangered species and the wild next door.',
    fit: 'libraries, youth programmes',
  },
];

// Home, "Worked with" (WorkedWith.astro): every credit once, grouped by kind so a shoot never reads as a talk.
// Each is the client (its logo, or its name set in type until its file is in src/assets/clients/) over the
// project name as his own site lists it. No role is stated. `span` is the group's width on the 8-column sheet.
// Logos on the home page only, by designer decision 2026-12-08 (BRAND.md Decision Log).
// `short` is the stand-in shown in the tile while there is no logo file, where the full name is too long for it.
// `logo` names one or two one-ink SVGs in src/assets/clients/ (flattened from each brand's published logo, 2026-12-08).
export interface WorkedCredit { client: string; project: string; logo?: string[]; short?: string }
export interface WorkedGroup { id: string; label: string; span: number; credits: WorkedCredit[] }

// Order (BRAND.md Decision Log, 2026-12-17): the screen work leads, Canada's Drag Race first, and the campaigns
// open with Telus, PetSmart and Pet Valu, ahead of film. Roles are stated where the ledger now approves them.
export const workedGroups: WorkedGroup[] = [
  { id: 'screen', label: 'On screen and on air', span: 4, credits: [
    { client: 'Canada’s Drag Race', project: 'Pit crew, since season one' }, // [C-182]
    { client: 'Breakfast Television', project: 'Live animal segments' }, // [C-193]
    { client: 'CP24 Breakfast', logo: ['cp24'], project: 'Live animal segments' }, // [C-193] [C-034]
    { client: 'SiriusXM', project: 'Guest' }, // [C-199]
    { client: 'Canada’s Got Talent', project: 'Comedy animal act, live shows' }, // [C-190]
    { client: 'CTV', logo: ['ctv'], project: 'The Good Stuff with Mary Berg' }, // [C-035]
  ] },
  { id: 'campaigns', label: 'Campaigns', span: 8, credits: [
    { client: 'Telus Mobile', logo: ['telus'], project: 'Basilisk Photo Shoot' }, // [C-061]
    { client: 'PetSmart', logo: ['petsmart'], project: 'Anything for Pets' }, // [C-053]
    { client: 'Pet Valu', project: 'National campaign' }, // [C-217]
    { client: 'Roots', logo: ['roots'], project: 'Shop with Seth' }, // [C-026]
    { client: 'Via Rail Canada', logo: ['via'], project: 'Love the Way' }, // [C-050]
    { client: 'Indigo', logo: ['indigo'], project: 'Jingle All Your Way' }, // [C-051]
    { client: 'McDonald’s Canada', logo: ['mcdonalds'], project: 'McHappy Day Drop' }, // [C-049]
    { client: 'Hard Rock Hotel', project: 'Campaign' }, // [C-218]
    { client: 'Saintly Wine', project: 'Saintly Collective' }, // [C-048]
    { client: 'Bell Canada / LG', logo: ['bell', 'lg'], project: 'The LG Velvet 5G Commercial' }, // [C-055]
  ] },
  { id: 'stage', label: 'On stage', span: 2, credits: [
    { client: 'Ontario Association of Children’s Aid Societies', short: 'OACAS', project: 'YouthCan Conference' }, // [C-116]
    { client: 'Toronto Public Library', project: 'Exotic pets and conservation' }, // [C-112]
  ] },
  { id: 'film', label: 'Film and music', span: 3, credits: [
    { client: 'Columbia Pictures', logo: ['columbia'], project: 'The Craft (2020)' }, // [C-052]
    { client: 'Orion Pictures', logo: ['orion'], project: 'The Prodigy (2019)' }, // [C-054]
    { client: 'Universal Music Canada', logo: ['umg'], project: 'Johnny Orlando ‘All These Parties’' }, // [C-063]
  ] },
  { id: 'editorial', label: 'Editorial and runway', span: 3, credits: [
    { client: 'Italian Vogue', logo: ['vogue'], project: 'Frieda' }, // [C-059]
    { client: 'Globe Style', project: '‘Flight of Fancy’ Shoot' }, // [C-058]
    { client: 'Toronto Fashion Week', project: 'Korhani' }, // [C-062]
  ] },
];

export interface Credit { project: string; client: string; year?: string; kind?: string }

// [C-052] [C-054] [C-055] [C-053] [C-061] [C-063]. Role not stated until Seth confirms which was which.
// kind is the ledger's own word for the job (Film, Commercial…), shown on /animals-on-set.
export const setCredits: Credit[] = [
  { project: 'Basilisk', client: 'Telus Mobile', kind: 'Shoot' },
  { project: 'Anything for Pets', client: 'PetSmart', kind: 'Campaign' },
  { project: 'National campaign', client: 'Pet Valu', kind: 'Campaign' }, // [C-217]
  { project: 'LG Velvet 5G', client: 'Bell Canada / LG', kind: 'Commercial' },
  { project: 'The Craft', client: 'Columbia Pictures', year: '2020', kind: 'Film' },
  { project: 'The Prodigy', client: 'Orion Pictures', year: '2019', kind: 'Film' },
  { project: 'All These Parties', client: 'Johnny Orlando, Universal Music Canada', kind: 'Music video' },
];

// [C-026] [C-050] [C-051] [C-049] [C-048] [C-059] [C-058] [C-062] [C-056] [C-060] [C-057]
export const modelingCredits: Credit[] = [
  { project: 'Campaign', client: 'Hard Rock Hotel' }, // [C-218]
  { project: 'Shop with Seth', client: 'Roots' },
  { project: 'Love the Way', client: 'Via Rail Canada' },
  { project: 'Jingle All Your Way', client: 'Indigo' },
  { project: 'McHappy Day Drop', client: 'McDonald’s Canada' },
  { project: 'Saintly Collective', client: 'Saintly Wine' },
  { project: 'Frieda', client: 'Italian Vogue' },
  { project: 'Flight of Fancy', client: 'Globe Style' },
  { project: 'Korhani', client: 'Toronto Fashion Week' },
  { project: 'Fashion shoot', client: 'Stephan M Loban' },
  { project: 'Fashion shoot', client: 'Spencer Xiong' },
  { project: 'Clocks and Colours', client: 'Matt Barnes' },
];

// [C-034] [C-035]
// Talk plates (public/brand/talk-illustrations.svg): square framing for small plates (home on phones, /speaking grid): each drawing's bounds plus 7% margin a side.
export const talkPlateSquare: Record<string, string> = {
  'i-built-a-zoo': '272 101 891 891',
  'finding-my-birth-mom': '299 118 880 880',
  'black-and-queer': '274 112 880 880',
  'good-pets-bad-pets': '66 -78 1305 1305',
  'backyard-conservation': '251 110 858 858',
};

// Rooms the talks suit (fit, not a claim of past bookings) [C-117]. /speaking lists them and its
// inquiry starter offers them as "Who's in the room".
export const speakingAudiences = ['Youth conferences', 'Libraries', 'Community and culture events', 'Heritage months', 'Pride and workplace committees'];

// The Good Stuff with Mary Berg segment [C-035], played on /speaking (VideoEmbed.astro). YouTube's own
// title names him "Seth Falk", so the page sets its own caption and the player is loaded without one.
export const speakingVideo = {
  id: 'j0Vm2pd7gmQ',
  title: 'Seth Erik with his animals on CTV’s The Good Stuff with Mary Berg',
};

export const screenCredits: Credit[] = [
  { project: 'CP24 Breakfast', client: 'On the solar eclipse and animals' },
  { project: 'The Good Stuff with Mary Berg', client: 'CTV, with animals' },
];

// /on-screen: every screen and radio credit once, Canada's Drag Race first (BRAND.md Decision Log, 2026-12-17).
// [C-182] [C-190] [C-193] [C-034] [C-035] [C-195] [C-199]
export const onScreenCredits: Credit[] = [
  { project: 'Canada’s Drag Race', client: 'Pit crew, since season one' },
  { project: 'Canada’s Got Talent', client: 'Comedy animal act, live shows' },
  { project: 'Breakfast Television', client: 'Live animal segments' },
  { project: 'CP24 Breakfast', client: 'Live animal segments, and the solar eclipse and animals' },
  { project: 'The Good Stuff with Mary Berg', client: 'CTV, with animals' },
  { project: 'TVOKids, Treehouse and YTV', client: 'On camera and animal wrangler, kids’ shows' },
  { project: 'SiriusXM', client: 'Guest' },
];

export const hoeRoute =
  'Looking for an animal visit at a party, school or corporate event, rather than a talk or a host?'; // [C-008] [C-214]
// The same route, worded for a page whose alternative is a shoot, not a talk (/animals-on-set). [C-008]
export const hoeRouteShoot =
  'Need an animal visit for a party, school or corporate event instead?';
