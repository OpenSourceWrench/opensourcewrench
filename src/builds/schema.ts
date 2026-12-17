// The build format: docs/design.md, section 3.4. Types come from these schemas.
import { z } from 'zod';

/** The interface: every build has all of these, with these letters, in this order. The order is the build order. */
export const CATEGORIES = [
  { id: 'A', slug: 'prep', name: 'Prep' },
  { id: 'B', slug: 'bottom-end', name: 'Bottom end' },
  { id: 'C', slug: 'top-end', name: 'Top end' },
  { id: 'D', slug: 'cam-and-timing', name: 'Cam and timing' },
  { id: 'E', slug: 'lubrication', name: 'Lubrication' },
  { id: 'F', slug: 'cooling', name: 'Cooling' },
  { id: 'G', slug: 'fuel-and-intake', name: 'Fuel and intake' },
  { id: 'H', slug: 'exhaust', name: 'Exhaust' },
  { id: 'I', slug: 'belts-and-pulleys', name: 'Belts and pulleys' },
  { id: 'J', slug: 'ignition', name: 'Ignition' },
  { id: 'K', slug: 'electrical', name: 'Electrical' },
  { id: 'L', slug: 'wrap-up', name: 'Wrap up' },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]['id'];

const obj = z.strictObject;
const Str = z.string().trim().min(1);
/** Plain text that may hold references such as {T1}. */
const Text = Str;
/** A decimal exactly as the source prints it. A string, so no digits are lost. */
const Decimal = z.string().regex(/^(\d+(\.\d+)?|\.\d+)$/, 'must be a number written as text, such as "24" or ".004"');
const kebab = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be lowercase words joined with hyphens');
const numbered = (letter: string) => z.string().regex(new RegExp(`^${letter}[1-9]\\d?$`), `must be ${letter} and a number, such as ${letter}1`);
const StepId = z.string().regex(/^[A-L][1-9]\d?$/, 'must be a category letter and a number, such as C5');

const PartSchema = obj({ id: numbered('P'), item: Str, spec: Text, why: Text.optional() });

/** A category has steps, or says which steps in other categories do it, or is skipped with a reason. The checker makes sure. */
const CategorySchema = obj({
  steps: z.array(StepId).min(1).optional(),
  /** Steps in other categories that belong to this one too. */
  doneIn: z.array(StepId).min(1).optional(),
  /** Why this engine skips the category. */
  skip: Text.optional(),
  intro: Text.optional(),
  assets: z.array(kebab).optional(),
});

const NoteSchema = obj({
  id: kebab,
  kind: z.enum(['look-out-for', 'research']),
  heading: Str,
  intro: Text.optional(),
  groups: z.array(obj({ heading: Str.optional(), items: z.array(Text).min(1) })).min(1),
});

/** With a date it's published and never changes. Without one it's a draft. */
const RevisionSchema = obj({ number: z.number().int().positive(), date: z.iso.date().optional(), changes: z.array(Str).min(1) });

export const BuildSchema = obj({
  formatVersion: z.literal(3),
  /** Newest first. */
  revisions: z.array(RevisionSchema).min(1),
  /** The engine, as it came from the factory: what anyone with one would recognize. */
  summary: Text,
  /** This build: the exact engine the guide is for, and the choices made for it that aren't stock. */
  // A build's name on the site is the manufacturer and the name.
  engine: obj({
    manufacturer: Str,
    name: Str,
    family: kebab,
    displacementCc: z.number().positive(),
    cylinders: z.number().int().positive(),
    code: Str.optional(),
  }),
  cover: kebab,
  gallery: z.array(obj({ heading: Str, assets: z.array(kebab).min(1) })).optional(),
  conventions: obj({
    torqueUnit: z.enum(['ft-lb', 'Nm']),
    lengthUnit: z.enum(['in', 'mm']),
    cylinderNumbering: Text,
    firingOrder: Str,
    orientation: Text,
    /** Settings people look up often: timing, plugs, valve lash. */
    setup: z.array(obj({ label: Str, text: Text })).optional(),
    assets: z.array(kebab).optional(),
    threads: Text.optional(),
    rules: z.array(Text).optional(),
  }),
  sheet: z.array(PartSchema),
  categories: obj(Object.fromEntries(CATEGORIES.map((c) => [c.id, CategorySchema])) as Record<CategoryId, typeof CategorySchema>),
  notes: z.array(NoteSchema).optional(),
});

const refs = (letter: string) => obj({ ids: z.array(numbered(letter)), note: Text.optional() }).optional();

const StepSchema = obj({
  id: StepId,
  title: Str,
  requires: z.array(StepId).optional(),
  goal: Text.optional(),
  /** Parts and tools are always listed. An empty list means none. */
  parts: z.array(Text),
  tools: z.array(Text),
  procedure: z.array(Text).min(1),
  torque: refs('T'),
  measurements: refs('M'),
  sealant: refs('S'),
  checks: z.array(Text).min(1),
  ifItFails: Text.optional(),
  gotchas: z.array(Text).optional(),
  assets: z.array(kebab).optional(),
});
export const StepsFileSchema = obj({ steps: z.array(StepSchema) });

const Unit = z.enum(['ft-lb', 'Nm', 'kg-m', 'in', 'mm']);
const Range = z.tuple([Decimal, Decimal]);
const QuantitySchema = z.union([
  obj({ value: Decimal, range: Range.optional(), about: z.boolean().optional(), unit: Unit }),
  obj({ range: Range, unit: Unit }),
  obj({ text: Str }),
]);

const SourceRefSchema = obj({ id: kebab, at: Str.optional(), says: Str.optional() });
const someSources = z.array(SourceRefSchema).min(1);

/** Every value says where it stands. */
const sourced = { status: z.literal('sourced'), sources: someSources };
const decision = { status: z.literal('decision'), reason: Text, sources: someSources.optional() };
const confirm = { status: z.literal('confirm'), confirm: Text, sources: someSources.optional() };
const notChecked = { status: z.literal('not-checked'), reason: Text };
/** The number depends on the reader's own parts: say whose spec it comes from. */
const fromYourParts = { status: z.literal('from-your-parts'), fromYourParts: Text, sources: someSources.optional() };

const torque = {
  id: numbered('T'),
  fastener: Str,
  thread: Str.optional(),
  stages: z.array(z.union([obj({ value: Decimal, note: Str.optional() }), obj({ angle: Decimal, note: Str.optional() })])).min(1).optional(),
  final: QuantitySchema,
  notes: Text.optional(),
};
const TorqueSchema = z.discriminatedUnion('status', [
  obj({ ...torque, ...sourced }),
  obj({ ...torque, ...decision }),
  obj({ ...torque, ...confirm }),
  obj({ ...torque, final: QuantitySchema.optional(), ...fromYourParts }),
]);

const measurement = {
  id: numbered('M'),
  check: Str,
  target: QuantitySchema,
  limit: QuantitySchema.optional(),
  action: Text.optional(),
};
const MeasurementSchema = z.discriminatedUnion('status', [
  obj({ ...measurement, ...sourced }),
  obj({ ...measurement, ...decision }),
  obj({ ...measurement, ...confirm }),
  obj({ ...measurement, target: QuantitySchema.optional(), ...notChecked }),
  obj({ ...measurement, target: QuantitySchema.optional(), ...fromYourParts }),
]);

const SealantSchema = obj({ id: numbered('S'), location: Str, product: Str, how: Text });

export const ValuesSchema = obj({
  torque: z.array(TorqueSchema),
  measurements: z.array(MeasurementSchema),
  sealant: z.array(SealantSchema),
});

const SourceSchema = obj({
  id: kebab,
  title: Str,
  type: z.enum(['manual', 'parts-list', 'part-maker', 'vendor', 'video', 'forum', 'builder']),
  appliesTo: z.array(kebab).min(1),
  url: z.url().optional(),
  edition: Str.optional(),
  localFile: Str.optional(),
});
export const SourcesFileSchema = obj({ sources: z.array(SourceSchema) });

/** builds/providers.json: the people and places sources come from, credited on every Sources page.
 *  A source belongs to the first provider whose `hosts` has its web address, or else whose `titles`
 *  starts its title. It's not part of any guide, so changing it needs no revision. */
const ProviderSchema = obj({
  id: kebab,
  name: Str,
  url: z.url().optional(),
  hosts: z.array(Str).optional(),
  titles: z.array(Str).optional(),
  /** A line of thanks on their card, for what they did beyond the sources listed. */
  thanks: Str.optional(),
  /** Guides (by slug) where this provider is recommended: their card comes first, even if no value cites them. */
  recommendFor: z.array(kebab).optional(),
  /** A public business phone number, as the provider lists it on their own site. */
  phone: z.string().regex(/^\d{3}-\d{3}-\d{4}$/, 'must look like 937-275-9501').optional(),
  /** Their video channel, as their own site links to it. A plain link: never embedded. */
  videos: z.url().optional(),
});
export const ProvidersFileSchema = obj({ providers: z.array(ProviderSchema) });
export type Provider = z.infer<typeof ProviderSchema>;

const AssetSchema = obj({
  id: kebab,
  type: z.enum(['diagram', 'photo', 'drawing', 'render']),
  file: z.string().regex(/^(?!\/)(?!.*\.\.)[\w./-]+$/, 'must be a path inside assets/'),
  alt: Str,
  caption: Text.optional(),
  number: z.number().int().positive().optional(),
});
export const AssetsFileSchema = obj({ assets: z.array(AssetSchema) });

/**
 * builds/<slug>/built/<id>/build.json: one real engine made from the guide. A record of what its builder
 * did, never instructions: the guide never takes a number from a build.
 */
const ValueId = z.string().regex(/^[TMS][1-9]\d?$/, 'must be a torque, measurement, or sealant id from the guide, such as T1');
const BuiltValueSchema = z.discriminatedUnion('status', [
  obj({ id: ValueId, status: z.literal('decision'), value: QuantitySchema, reason: Text }),
  obj({ id: ValueId, status: z.literal('measured'), result: QuantitySchema, note: Text.optional() }),
  obj({ id: ValueId, status: z.literal('not-checked'), reason: Text }),
]);
export const BuiltSchema = obj({
  /** A handle the builder picks. Never a legal name. */
  label: Str,
  /** The guide revision this build followed. */
  guideRevision: z.number().int().positive(),
  summary: Text,
  /**
   * What this engine went in, such as a car or a boat, shown at the top of the build's page: a name for it,
   * a few paragraphs about it, and photo ids to show with them. Those photos aren't shown again under Photos.
   */
  installedIn: obj({ name: Str, about: z.array(Text).min(1), pictures: z.array(kebab).optional() }).optional(),
  /** A photo id. */
  cover: kebab.optional(),
  /** A guide part (P1) and what this build used for it, or a part of its own (X1) that the guide doesn't list. */
  parts: z.array(z.union([
    obj({ id: z.string().regex(/^P[1-9]\d?$/, 'must be a part id from the guide, such as P1'), spec: Str, why: Text.optional() }),
    obj({ id: z.string().regex(/^X[1-9]\d?$/, 'must be X and a number, such as X1'), item: Str, spec: Str, why: Text.optional() }),
  ])),
  /** What this build did differently at a step. */
  tweaks: z.array(obj({ step: StepId, text: Text })),
  values: z.array(BuiltValueSchema),
  sources: z.array(SourceSchema),
});
export const PhotosFileSchema = obj({
  photos: z.array(obj({
    id: kebab,
    file: z.string().regex(/^[\w-]+\.(jpg|webp)$/, 'must be a .jpg or .webp file in photos/'),
    /** A render or drawing made on a computer, not a photo of the real thing. The page labels it as one. */
    type: z.enum(['photo', 'render']).optional(),
    alt: Str,
    caption: Text.optional(),
    step: StepId.optional(),
  })),
});

export const PurchasedSchema = obj({
  sheet: obj({ title: Str, syncedOn: z.iso.date(), total: Str.optional() }),
  rows: z.array(obj({
    category: Str, part: Str, partNumber: z.string(), qty: Str,
    price: Str.optional(), provider: Str, notes: Str.optional(),
  })),
});

/** An engine we plan to add: a folder with only stub.json and a picture in assets/. */
export const StubSchema = obj({
  engine: obj({ manufacturer: Str, name: Str }),
  image: obj({ file: z.string().regex(/^[\w-]+\.(png|jpg|webp|svg)$/, 'must be a picture in assets/'), alt: Str }),
});
export type Stub = z.infer<typeof StubSchema>;

/** Every file a build folder can hold. */
export const FILES = {
  'build.json': { schema: BuildSchema, required: true },
  'steps.json': { schema: StepsFileSchema, required: true },
  'values.json': { schema: ValuesSchema, required: true },
  'sources.json': { schema: SourcesFileSchema, required: true },
  'assets.json': { schema: AssetsFileSchema, required: true },
  'purchased.json': { schema: PurchasedSchema, required: false },
} as const;
export type FileName = keyof typeof FILES;

export type Build = z.infer<typeof BuildSchema>;
export type Revision = z.infer<typeof RevisionSchema>;
export type Part = z.infer<typeof PartSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Note = z.infer<typeof NoteSchema>;
export type Step = z.infer<typeof StepSchema>;
export type Refs = NonNullable<Step['torque']>;
export type Values = z.infer<typeof ValuesSchema>;
export type Quantity = z.infer<typeof QuantitySchema>;
export type Torque = z.infer<typeof TorqueSchema>;
export type Measurement = z.infer<typeof MeasurementSchema>;
export type Standing = Pick<Torque, 'status'> | Pick<Measurement, 'status'>;
export type Sealant = z.infer<typeof SealantSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type SourceRef = z.infer<typeof SourceRefSchema>;
export type Asset = z.infer<typeof AssetSchema>;
export type Purchased = z.infer<typeof PurchasedSchema>;
export type Built = z.infer<typeof BuiltSchema>;
export type BuiltValue = z.infer<typeof BuiltValueSchema>;
export type Photo = z.infer<typeof PhotosFileSchema>['photos'][number];
