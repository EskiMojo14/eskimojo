/** A manually resolved promise that also resolves on disposal to release waiting work. */
export function disposablePromise() {
  const promise = Promise.withResolvers<void>();

  return { ...promise, [Symbol.dispose]: () => promise.resolve() };
}
