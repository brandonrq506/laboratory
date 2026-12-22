/** Interchangeable options for one trigger; never empty. */
export type Variants<T = string> = readonly [T, ...T[]];

/** Phrase that names how many Completed Tasks are done. */
export type MilestonePhrase = (count: number) => string;
