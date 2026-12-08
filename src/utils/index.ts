import type { Ref } from "react";
import { up } from "up-fetch";

export function capitalize<T extends string>(str: T): Capitalize<T> {
  // SAFETY: JavaScript Capitalize uppercases the first character, matching this transform.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return (str.charAt(0).toUpperCase() + str.slice(1)) as Capitalize<T>;
}

export const unsafeEntries: <T extends object>(obj: T) => Array<[keyof T, T[keyof T]]> =
  Object.entries;

const unsafeFromEntries: <const TEntries extends ReadonlyArray<readonly [PropertyKey, unknown]>>(
  entries: TEntries,
) => {
  -readonly [TEntry in TEntries[number] as TEntry[0]]: TEntry[1];
} = Object.fromEntries;

// oxlint-disable-next-line anti-slop/no-object-parameters -- This reflection helper intentionally accepts any object.
const enumerableKeys = (obj: object) =>
  Reflect.ownKeys(obj).filter((key) => Object.getOwnPropertyDescriptor(obj, key)?.enumerable);

export const promiseAllKeyed = async <T extends Record<PropertyKey, unknown>>(
  keyed: T,
): Promise<{
  [K in keyof T]: Awaited<T[K]>;
}> => {
  const entries = await Promise.all(
    enumerableKeys(keyed).map(async (key) => [key, await keyed[key]] as const),
  );

  // SAFETY: Every output pair retains its source key and the awaited value read from that key.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return unsafeFromEntries(entries) as never;
};

export const upfetch = up(fetch);

type CodeLanguage = "css" | "esquery" | "js" | "regex" | "ts" | "tsx";

// SAFETY: The proxy getter supplies String.raw for every supported language key.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- The get trap guarantees every language key.
const codeTarget = {} as Record<CodeLanguage, typeof String.raw>;

/**
 * A utility object for generating code strings, particularly for regular expressions.
 * Accessing a supported language key on this object returns `String.raw`.
 * The main benefit is IDEs will use the key to achieve syntax highlighting and autocompletion for the code strings.
 * @example
 * const code = code.ts`const foo = "bar"`;
 * const styles = code.css`body { color: red; }`;
 */
export const code = new Proxy(codeTarget, {
  get() {
    return String.raw;
  },
});

export function assert(condition: unknown, message = "Assertion failed"): asserts condition {
  if (!condition) throw new Error(message);
}

export function mergeRefs<T>(...refs: Array<Ref<T> | null | undefined>) {
  return (instance: T | null) => {
    const cleanups: Array<() => void> = [];

    for (const ref of refs) {
      if (!ref) continue;

      if (typeof ref === "function") {
        const cleanup = ref(instance);
        cleanups.push(
          typeof cleanup === "function"
            ? cleanup
            : () => {
                ref(null);
              },
        );
      } else {
        ref.current = instance;
        cleanups.push(() => {
          ref.current = null;
        });
      }
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  };
}
