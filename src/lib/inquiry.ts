// The inquiry's fields and rules, shared by the form (browser) and the endpoint (server), so both
// validate the same way. Error copy: docs/DESIGN.md § Form copy.
import { talks, type InquiryType } from '../data/site';

export const TYPES: InquiryType[] = ['speaking', 'hosting', 'tv', 'on-set', 'modeling'];
export const typeLabel: Record<InquiryType, string> = {
  speaking: 'Speaking',
  hosting: 'Hosting',
  tv: 'TV segment',
  'on-set': 'On set',
  modeling: 'Modeling',
};

export const MAX_LEN = 2000;

/** Field name → the label used in emails. Order here is the order in the email. */
export const shared: [string, string][] = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['organisation', 'Organisation or event'],
  ['date', 'Date'],
  ['city', 'City'],
  ['phone', 'Phone'],
];
export const byType: Record<InquiryType, [string, string][]> = {
  speaking: [
    ['audience', 'Who’s in the audience'],
    ['slot', 'Slot length'],
    ['talk', 'Talk of interest'],
    ['animals', 'Should the animals come'],
  ],
  hosting: [
    ['evening', 'How long is the event'],
    ['guests', 'Guests or tables'],
    ['host_animals', 'Should the animals come'],
  ],
  tv: [
    ['show', 'Show'],
    ['segment_date', 'Segment date'],
    ['topic', 'Topic'],
    ['tv_animals', 'Should the animals come'],
  ],
  'on-set': [
    ['production', 'Production'],
    ['script_need', 'What the script needs'],
    ['book_as', 'Book me as'],
  ],
  modeling: [
    ['brand', 'Brand'],
    ['usage', 'Usage'],
    ['shoot_dates', 'Shoot dates'],
  ],
};
export const closing: [string, string][] = [
  ['budget', 'Budget'],
  ['message', 'Anything else'],
];

export const talkOptions = [...talks.map((t) => t.title), 'Not sure yet'];

export const errors = {
  name: 'Add your name so I know who to reply to.',
  email: 'Check your email. It needs an @ and a domain, like name@example.com.',
  organisation: 'Add your organisation or event name.',
  date: 'Add a date or month, or tick ‘Not set yet’.',
} as const;
export type RequiredField = keyof typeof errors;
export const requiredFields = Object.keys(errors) as RequiredField[];

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

export type Values = Record<string, string>;

/** Returns the message for one required field, or '' when it's fine. */
export function check(field: RequiredField, v: Values): string {
  const value = (v[field] ?? '').trim();
  if (field === 'email') return EMAIL.test(value) && value.length <= 254 ? '' : errors.email;
  if (field === 'date') return value || v.date_unset ? '' : errors.date;
  return value ? '' : errors[field];
}

export function validate(v: Values): Partial<Record<RequiredField, string>> {
  const found: Partial<Record<RequiredField, string>> = {};
  for (const field of requiredFields) {
    const message = check(field, v);
    if (message) found[field] = message;
  }
  return found;
}

export function isType(value: unknown): value is InquiryType {
  return typeof value === 'string' && (TYPES as string[]).includes(value);
}

/** The answers as label/value pairs, in reading order, for the emails. Empty answers are left out. */
export function summary(type: InquiryType, v: Values): [string, string][] {
  const rows: [string, string][] = [['Inquiry type', typeLabel[type]]];
  for (const [name, label] of [...shared, ...byType[type], ...closing]) {
    let value = (v[name] ?? '').trim();
    if (name === 'date' && v.date_unset) value = value ? `${value} (not set yet)` : 'Not set yet';
    if (value) rows.push([label, value]);
  }
  return rows;
}
