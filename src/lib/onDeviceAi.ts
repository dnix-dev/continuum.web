// The browser's own built-in AI, where it has one. It runs on the visitor's
// device, costs nothing, and sends nothing anywhere. Not every browser or
// computer has it, so everything here may say "not available" and the caller
// carries on without it.
import {
  aiRequest,
  BLURB_MAX,
  type BlurbOrder,
  type BlurbTitle,
} from "@/lib/groupBlurb";

type Session = {
  prompt: (text: string) => Promise<string>;
  destroy?: () => void;
};
type Model = {
  availability: (options?: unknown) => Promise<string>;
  create: (options?: unknown) => Promise<Session>;
};

function model(): Model | undefined {
  const found = (globalThis as { LanguageModel?: Model }).LanguageModel;
  return found && typeof found.create === "function" ? found : undefined;
}

const LANGUAGE = {
  expectedInputs: [{ type: "text", languages: ["en"] }],
  expectedOutputs: [{ type: "text", languages: ["en"] }],
};

/** Whether the model is already on the device. A download is never started. */
export async function onDeviceReady(): Promise<boolean> {
  const ai = model();
  if (!ai?.availability) return false;
  try {
    return (await ai.availability(LANGUAGE)) === "available";
  } catch {
    try {
      return (await ai.availability()) === "available";
    } catch {
      return false;
    }
  }
}

/** A description written by the on-device model, or `null`. */
export async function writeOnDevice(
  name: string,
  titles: BlurbTitle[],
  order?: BlurbOrder,
): Promise<string | null> {
  const ai = model();
  if (!ai) return null;
  const ask = aiRequest(name, titles, order);
  let session: Session | undefined;
  try {
    session = await ai.create(LANGUAGE).catch(() => ai.create());
    // Slower than ten seconds is no help to someone waiting.
    const reply = await Promise.race([
      session.prompt(ask),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 10_000)),
    ]);
    const text = reply?.trim().replace(/^["“]|["”]$/g, "");
    return text ? text.slice(0, BLURB_MAX) : null;
  } catch {
    return null;
  } finally {
    session?.destroy?.();
  }
}
