import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { tx } from "@/lib/lumen/content";
import {
  EMPTY_FILTER,
  FILTER_COPY,
  cityChoices,
  type FeedFilter,
} from "@/lib/lumen/filter";
import { useLumen } from "@/lib/lumen/store";

export function FilterSheet() {
  const applied = useLumen((state) => state.filter);
  const setFilter = useLumen((state) => state.setFilter);
  const close = useLumen((state) => state.setFiltersOpen);
  const lang = useLumen((state) => state.lang);
  const [draft, setDraft] = useState<FeedFilter>(applied);
  const copy = FILTER_COPY[lang];

  function patch(next: Partial<FeedFilter>) {
    setDraft((value) => ({ ...value, ...next }));
  }

  const cities = cityChoices();

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-night">
      <header className="flex items-center justify-between px-5 py-4">
        <p className="text-xs tracking-widest text-gold uppercase">{copy.title}</p>
        <button type="button" onClick={() => close(false)} className="min-h-11 text-xs tracking-widest text-stone uppercase">
          {copy.close}
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        <p className="text-[10px] tracking-widest text-stone uppercase">{copy.profile}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Chip on={draft.side === "all"} onClick={() => patch({ side: "all" })}>{copy.all}</Chip>
          <Chip on={draft.side === "pulse"} onClick={() => patch({ side: "pulse" })}>{copy.places}</Chip>
          <Chip on={draft.side === "muse"} onClick={() => patch({ side: "muse" })}>{copy.themes}</Chip>
        </div>
        <p className="mt-6 text-[10px] tracking-widest text-stone uppercase">{copy.venue}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Chip on={draft.venue === "all"} onClick={() => patch({ venue: "all" })}>{copy.all}</Chip>
          <Chip on={draft.venue === "cocktail"} onClick={() => patch({ venue: "cocktail" })}>{copy.cocktail}</Chip>
          <Chip on={draft.venue === "cafe"} onClick={() => patch({ venue: "cafe" })}>{copy.cafe}</Chip>
          <Chip on={draft.venue === "club"} onClick={() => patch({ venue: "club" })}>{copy.club}</Chip>
          <Chip on={draft.venue === "restaurant"} onClick={() => patch({ venue: "restaurant" })}>{copy.restaurant}</Chip>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Field
            label={copy.location}
            value={draft.city}
            onChange={(city) => patch({ city })}
            options={[{ value: "all", label: copy.everyPlace }, ...cities.map(([key, profile]) => ({ value: key, label: tx(lang, profile.city) }))]}
          />
          <Field
            label={copy.style}
            value={draft.ambiance}
            onChange={(ambiance) => patch({ ambiance: ambiance as FeedFilter["ambiance"] })}
            options={[
              { value: "all", label: copy.all },
              { value: "quiet", label: copy.quiet },
              { value: "listening", label: copy.listening },
              { value: "night", label: copy.night },
              { value: "dawn", label: copy.dawn },
              { value: "ember", label: copy.ember },
            ]}
          />
          <Field
            label={copy.budget}
            value={draft.budget}
            onChange={(budget) => patch({ budget: budget as FeedFilter["budget"] })}
            options={[
              { value: "all", label: copy.all },
              { value: "modest", label: copy.modest },
              { value: "mid", label: copy.mid },
              { value: "high", label: copy.high },
            ]}
          />
          <Field
            label={copy.capacity}
            value={String(draft.seats)}
            onChange={(seats) => patch({ seats: Number(seats) as FeedFilter["seats"] })}
            options={[
              { value: "0", label: copy.anySize },
              { value: "20", label: "20" },
              { value: "40", label: "40" },
              { value: "80", label: "80" },
            ]}
          />
          <Field
            label={copy.status}
            value={draft.standing}
            onChange={(standing) => patch({ standing: standing as FeedFilter["standing"] })}
            options={[
              { value: "all", label: copy.all },
              { value: "open", label: copy.open },
              { value: "transform", label: copy.transform },
              { value: "new", label: copy.fresh },
            ]}
          />
          <Field
            label={copy.sort}
            value={draft.sort}
            onChange={(sort) => patch({ sort: sort as FeedFilter["sort"] })}
            options={[
              { value: "relevance", label: copy.relevance },
              { value: "city", label: copy.byCity },
              { value: "seats", label: copy.bySeats },
            ]}
          />
        </div>
      </div>
      <footer className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
        <button
          type="button"
          onClick={() => setDraft(EMPTY_FILTER)}
          className="min-h-11 text-xs tracking-widest text-gold uppercase underline decoration-gold/60 underline-offset-4"
        >
          {copy.reset}
        </button>
        <button
          type="button"
          onClick={() => setFilter(draft)}
          className="min-h-12 rounded-full bg-gold px-8 text-xs tracking-widest text-night uppercase"
        >
          {copy.apply}
        </button>
      </footer>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-9 rounded-full px-3 text-xs ${on ? "bg-gold text-night" : "border border-line text-stone"}`}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block min-w-0">
      <span className="text-[10px] tracking-widest text-stone uppercase">{label}</span>
      <span className="relative mt-2 block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-full border border-line bg-panel pr-9 pl-3 text-sm text-ink"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-stone" />
      </span>
    </label>
  );
}
