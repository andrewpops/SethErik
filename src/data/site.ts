// Shared site content. Copy comes from docs/WEBSITE.md page briefs; every claim traces to an
// approved row in _BrandFuse/evidence.md (row ids in the comments).

export const tagline = 'Big presence. True story. Animals on request.';
export const email = 'hello@setherik.com';
export const handsOnExotics = 'https://www.handsonexotics.com/';

export const nav = [
  { href: '/speaking/', label: 'Speaking' },
  { href: '/animals-on-set/', label: 'Animals on set' },
  { href: '/modeling/', label: 'Modeling' },
  { href: '/about/', label: 'About' },
];

export type InquiryType = 'speaking' | 'tv' | 'on-set' | 'modeling';

export const inquiryTypes: { value: InquiryType; label: string }[] = [
  { value: 'speaking', label: 'Speaking' },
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
  },
  {
    id: 'finding-my-birth-mom',
    title: 'Finding my birth mom',
    body: 'Adoption, growing up different, and the story of finding my birth mom. A talk about celebrating differences, yours included.',
    short: 'A talk about celebrating differences, yours included.',
  },
  {
    id: 'black-and-queer',
    title: 'Black and queer, told personally',
    body: 'Black entrepreneurship, the Black experience and trans-racial adoption, from my own life rather than a platform.',
    short: 'Black entrepreneurship, the Black experience and trans-racial adoption.',
  },
  {
    id: 'good-pets-bad-pets',
    title: 'Good pets, bad pets',
    body: 'Exotic pets 101: which animals belong in a home, which don’t, and how to tell.',
    short: 'Which animals belong in a home, which don’t, and how to tell.',
  },
  {
    id: 'backyard-conservation',
    title: 'Backyard conservation',
    body: 'Endangered species and the wild next door, and what anyone can do about them.',
    short: 'Endangered species and the wild next door.',
  },
];

// Home, under the Guide: the credits that are not talks, labelled by kind. The two speaking stages are a sentence
// in the Guide itself [C-116] [C-112]. "Shoots and campaigns" asserts no role (modeling or animal work).
export const appearedGroups = [
  { label: 'On screen', names: ['CP24 Breakfast', 'CTV’s The Good Stuff with Mary Berg'] }, // [C-034] [C-035]
  { label: 'Shoots and campaigns', names: ['Italian Vogue', 'Roots', 'Via Rail Canada', 'Indigo'] }, // [C-059] [C-026] [C-050] [C-051]
];

export interface Credit { project: string; client: string; year?: string }

// [C-052] [C-054] [C-055] [C-053] [C-061] [C-063]. Role not stated until Seth confirms which was which.
export const setCredits: Credit[] = [
  { project: 'The Craft', client: 'Columbia Pictures', year: '2020' },
  { project: 'The Prodigy', client: 'Orion Pictures', year: '2019' },
  { project: 'LG Velvet 5G', client: 'Bell Canada / LG' },
  { project: 'Anything for Pets', client: 'PetSmart' },
  { project: 'Basilisk', client: 'Telus Mobile' },
  { project: 'All These Parties', client: 'Johnny Orlando, Universal Music Canada' },
];

// [C-026] [C-050] [C-051] [C-049] [C-048] [C-059] [C-058] [C-062] [C-056] [C-060] [C-057]
export const modelingCredits: Credit[] = [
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
export const screenCredits: Credit[] = [
  { project: 'CP24 Breakfast', client: 'On the solar eclipse and animals' },
  { project: 'The Good Stuff with Mary Berg', client: 'CTV, with animals' },
];

export const hoeRoute =
  'Looking for an animal visit at a party, school or corporate event, rather than a talk?'; // [C-008]
