/* Generated from gigs.schema.json. Do not edit by hand. */

export type Artists = [NonBlankString, ...NonBlankString[]];
export type NonBlankString = string;

/**
 * Attended music events
 */
export interface GigHistory {
  /**
   * Location of the JSON Schema used to validate this file.
   */
  $schema?: string;
  events: GigEvent[];
}
export interface GigEvent {
  /**
   * Main/co-billed artists, excluding support acts.
   */
  artists: Artists;
  /**
   * Standardised venue name, with city stored separately.
   */
  venue: NonBlankString;
  /**
   * Event date in YYYY-MM-DD format.
   */
  date: string;
  city: NonBlankString;
  /**
   * Optional support acts. Omit when none are recorded.
   */
  support?: Artists;
}
