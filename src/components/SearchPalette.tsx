"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Search } from "lucide-react";

// Example usage:
// <SearchPalette
//   people=[
//     { name: "Ada Lovelace", slug: "ada-lovelace" },
//     { name: "Alan Turing", slug: "alan-turing" },
//   ]
// />

export type Person = { name: string; slug: string };

export default function SearchPalette({
  people,
  className,
}: {
  people: Person[];
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  // Open on Cmd+K (mac) or Ctrl+K (win/linux). "Win+K" is OS-reserved in Windows and
  // won't reach the browser reliably; Meta+K covers macOS Command and some browsers on Windows.
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // If focused in an input/textarea/select, still allow opening
      const isMod = e.metaKey || e.ctrlKey; // covers Command (mac) and Control (win/linux)
      if (isMod && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Optional: pre-filter items manually if you want to restrict to names-only search.
  // cmdk already does good fuzzy matching by default, so we just feed all items.

  const handleSelect = (slug: string) => {
    setOpen(false);
    setQuery("");
    // Redirect only when an existing option is selected
    router.push(`/countries/${slug}`); // change to your route, e.g., /country/[slug]
  };

  return (
    <div>
      {/* You can place this trigger anywhere as a visible button if you want */}
      <button
        type="button"
        onClick={() => setOpen(true)}
  className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm bg-accent hover:bg-accent hover:text-accent-foreground ${className}`}
        aria-label="Open search (Cmd/Ctrl+K)"
      >
        <Search className="h-4 w-4" />
        <div className="flex justify-between w-full">
          <span>Search Through Over 150 Countries</span>
          <kbd className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[10px]">
            ⌘ / Ctrl + K
          </kbd>
        </div>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search country by name…"
        />
        <CommandList>
          <CommandEmpty>No matches.</CommandEmpty>
          <CommandGroup heading="Countries">
            {people.map((p) => (
              <CommandItem
                key={p.slug}
                value={p.name}
                onSelect={() => handleSelect(p.slug)}
              >
                {p.name}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
