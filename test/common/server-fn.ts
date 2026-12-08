import { HttpResponse } from "msw";
import { toCrossJSONAsync } from "seroval";

export async function serializeServerFnResponse(
  envelope: { result: unknown } | { error: unknown },
) {
  return HttpResponse.json(await toCrossJSONAsync(envelope), {
    headers: { "x-tss-serialized": "true" },
  });
}
