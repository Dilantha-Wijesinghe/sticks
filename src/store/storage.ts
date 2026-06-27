/** localStorage key the Zustand `persist` middleware reads/writes. */
export const STORAGE_KEY = "sticks:v1";

/**
 * Schema version of the persisted/exported data. Bump when the AppData shape
 * changes in a breaking way and add a migration in the store / io layer.
 */
export const SCHEMA_VERSION = 1;
