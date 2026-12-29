import { createServerFn } from "@tanstack/react-start";
import { profileById } from "@/lib/lumen/content";

const PULSES = new Set(["pulse-rio", "pulse-nora", "pulse-lyon", "pulse-salle"]);
const MUSES = new Set(["muse-lea", "muse-ada", "muse-marco", "muse-ines"]);

const cache = new Map<string, string>();
let inFlight = false;
let made = 0;
let blockedUntil = 0;
const CAP = 6;

type Result = { ok: true; url: string } | { ok: false; code: "study" };

export const projectRoom = createServerFn({ method: "POST" })
  .validator((input: { pulseId: string; museId: string }) => {
    if (!input || !PULSES.has(input.pulseId) || !MUSES.has(input.museId)) {
      throw new Error("Unknown pair");
    }
    return { pulseId: input.pulseId, museId: input.museId };
  })
  .handler(async ({ data }): Promise<Result> => {
    const key = `${data.pulseId}~${data.museId}`;
    const cached = cache.get(key);
    if (cached) return { ok: true, url: cached };
    if (inFlight || made >= CAP || Date.now() < blockedUntil || !process.env.XAI_API_KEY) {
      return { ok: false, code: "study" };
    }

    const muse = profileById(data.museId);
    const pulse = profileById(data.pulseId);
    if (!muse || !pulse) return { ok: false, code: "study" };

    let dataUrl: string;
    try {
      const { readFile } = await import("node:fs/promises");
      const buf = await readFile(`${process.cwd()}/public/lumen/${data.pulseId}.jpg`);
      dataUrl = `data:image/jpeg;base64,${buf.toString("base64")}`;
    } catch {
      return { ok: false, code: "study" };
    }

    const theme = [muse.place.en, muse.intent.en, muse.statement.en, ...muse.docBody.en].join(" ");
    const prompt = [
      `This is the existing bar ${pulse.place.en} in ${pulse.city.en}.`,
      "Keep its architecture, camera, and bones.",
      "Do not add people, text, logos, or signage.",
      "Restage only the lighting, materials, and atmosphere to fit this concept:",
      theme,
      "Photoreal, quiet, high-end hospitality. The same address, after the concept.",
    ].join(" ");

    inFlight = true;
    try {
      const res = await fetch("https://api.x.ai/v1/images/edits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.XAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "grok-imagine-image-2.0",
          prompt,
          image: { url: dataUrl, type: "image_url" },
          response_format: "url",
          resolution: "1k",
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.status === 402) blockedUntil = Date.now() + 10 * 60 * 1000;
      if (!res.ok) return { ok: false, code: "study" };
      const body = (await res.json()) as { data?: { url?: string }[] };
      const url = body.data?.[0]?.url ?? "";
      if (!url.startsWith("http")) return { ok: false, code: "study" };
      cache.set(key, url);
      made += 1;
      return { ok: true, url };
    } catch {
      return { ok: false, code: "study" };
    } finally {
      inFlight = false;
    }
  });
