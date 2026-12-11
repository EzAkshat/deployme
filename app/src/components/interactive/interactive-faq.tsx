"use client";

import { useState, useMemo } from "react";

interface FAQItem {
  category: string;
  q: string;
  a: string;
}

interface InteractiveFAQProps {
  items: FAQItem[];
}

export function InteractiveFAQ({ items }: InteractiveFAQProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({ 0: true });

  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map((i) => i.category)));
    return ["All", ...cats];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesQuery =
        query.trim() === "" ||
        item.q.toLowerCase().includes(query.toLowerCase()) ||
        item.a.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [items, selectedCategory, query]);

  const toggleIndex = (index: number) => {
    setOpenIndices((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Search Input & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="search"
            aria-label="Search frequently asked questions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions (e.g. docker, timeouts, vite)..."
            className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
          />
          <svg
            aria-hidden="true"
            className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-surface text-muted-foreground border border-border hover:text-foreground hover:bg-surface-hover"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-12 text-center">
          <p className="text-base font-semibold text-foreground">No questions found</p>
          <p className="mt-1 text-xs text-muted-foreground">
            No FAQ entries matched &ldquo;{query}&rdquo;. Try another term or contact support.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="mt-4 inline-flex items-center rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item, idx) => {
            const isOpen = Boolean(openIndices[idx]);
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-border bg-surface transition-all hover:border-primary/40"
              >
                <button
                  type="button"
                  onClick={() => toggleIndex(idx)}
                  className="flex w-full items-center justify-between p-5 text-left font-medium text-foreground text-base focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="pr-4">{item.q}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline-block rounded-full bg-surface-secondary px-2 py-0.5 text-[11px] font-mono text-muted-foreground border border-border/50">
                      {item.category}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-6 w-6 items-center justify-center rounded-full bg-surface-secondary text-xs text-muted-foreground transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-primary" : ""
                      }`}
                    >
                      ▼
                    </span>
                  </div>
                </button>

                <div
                  hidden={!isOpen}
                  className="border-t border-border/50 bg-surface-secondary/20 p-5 text-sm leading-relaxed text-muted-foreground"
                >
                  <p>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
