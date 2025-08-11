// src/app/countries/[name]/page.tsx
import Image from "next/image";
import { createClient } from "@supabase/supabase-js";
import PeopleAndSociety from "@/components/pages/country/PeopleAndSociety";

// If you already have a server client factory, use that instead of this.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // server-only; do NOT expose in client components
);

type CoalitionParty = {
  party: string;
  seats: number | null;
  seats_share: number | null;
};

type SourceRef = {
  id: number | null;
  name: string | null;
  url: string | null;
  retrieved_at: string | null;
};

type Snapshot = {
  id: string;
  name: string;
  display_name: string | null;
  official_name: string | null;
  flag_url: string | null;
  map_url: string | null;
  description: string | null;
  population: {
    year: number | null;
    total: number | null;
    male: number | null;
    female: number | null;
    source?: SourceRef | null;
  } | null;
  languages:
    | {
        code: string;
        pct: number | null;
        role: string | null;
        year: number | null;
        source?: SourceRef | null;
      }[]
    | null;
  ethnic_groups:
    | {
        id: string;
        name: string;
        pct: number | null;
        year: number | null;
        source?: SourceRef | null;
      }[]
    | null;
  military: {
    year: number | null;
    active_personnel: number | null;
    reserve_personnel: number | null;
    expenditure_usd_bil: number | null;
    expenditure_gdp_pct: number | null;
    source?: SourceRef | null;
  } | null;
  government: {
    system: string | null;
    head_of_state: string | null;
    head_of_gov: string | null;
    start_date: string | null;
    end_date: string | null;
    source?: SourceRef | null;
    coalition:
      | { party: string; seats: number | null; seats_share: number | null }[]
      | null;
  } | null;
};

type PageProps = { params: { name: string } };

export default async function CountriesPage({ params }: PageProps) {
  const name = decodeURIComponent(params.name);

  // ONE request to the view
  const { data, error } = await supabase
    .from("api_country_snapshot")
    .select("*")
    .eq("name", name)
    .single<Snapshot>();

  if (error)
    return <div className="p-6 pt-16 text-red-600">Error: {error.message}</div>;
  if (!data) return <div className="p-6 pt-16">Country not found.</div>;

  const country = data;
  const title = country.display_name ?? country.name;

  return (
    <div className="p-6 pt-16 mx-auto max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        {country.flag_url ? (
          <Image
            src={country.flag_url}
            alt={`${title} flag`}
            width={48}
            height={32}
            className="rounded border"
          />
        ) : (
          <span className="text-3xl">🏳️</span>
        )}
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          {country.official_name && (
            <p className="text-sm text-muted-foreground">
              {country.official_name}
            </p>
          )}
        </div>
      </div>

      {/* KPIs row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Kpi
          label="Population"
          value={country.population?.total}
          sub={
            country.population?.year
              ? `as of ${country.population.year}${
                  country.population?.source?.name
                    ? ` • ${country.population.source.name}`
                    : ""
                }`
              : undefined
          }
        />
        <Kpi
          label="Active Military"
          value={country.military?.active_personnel}
          sub={
            country.military?.year
              ? `as of ${country.military.year}`
              : undefined
          }
        />
        <Kpi
          label="Defense Spend (USD B)"
          value={country.military?.expenditure_usd_bil}
        />
        <Kpi
          label="Defense % GDP"
          value={country.military?.expenditure_gdp_pct}
          suffix="%"
        />
      </div>

      <PeopleAndSociety country={country} />

      {/* Government */}
      <Card title="Government">
        {country.government ? (
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                {country.government.system ?? "—"}
              </span>{" "}
              {country.government.start_date ? (
                <span>
                  (since {country.government.start_date}
                  {country.government.end_date
                    ? ` to ${country.government.end_date}`
                    : ""}
                  )
                </span>
              ) : null}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="text-muted-foreground">Head of State: </span>
                {country.government.head_of_state ?? "—"}
              </div>
              <div>
                <span className="text-muted-foreground">
                  Head of Government:{" "}
                </span>
                {country.government.head_of_gov ?? "—"}
              </div>
            </div>
            <div>
              <div className="font-medium mb-1">Coalition</div>
              {country.government.coalition?.length ? (
                <ul className="space-y-1">
                  {country.government.coalition
                    .slice()
                    .sort((a, b) => Number(b.seats ?? 0) - Number(a.seats ?? 0))
                    .map((p) => (
                      <li key={p.party} className="flex justify-between">
                        <span className="truncate">{p.party}</span>
                        <span>
                          {p.seats ?? "—"} seats
                          {p.seats_share != null ? ` • ${p.seats_share}%` : ""}
                        </span>
                      </li>
                    ))}
                </ul>
              ) : (
                <Empty text="No coalition data." />
              )}
            </div>
          </div>
        ) : (
          <Empty text="No government data." />
        )}
      </Card>

      {/* Description */}
      {country.description ? (
        <Card title="Overview">
          <div style={{ whiteSpace: "pre-line" }}>{country.description}</div>
        </Card>
      ) : null}
    </div>
  );
}

/** Small presentational helpers (server-safe) */
function Kpi({
  label,
  value,
  sub,
  suffix,
}: {
  label: string;
  value: number | null | undefined;
  sub?: string;
  suffix?: string;
}) {
  const formatted =
    value == null
      ? "—"
      : typeof value === "number"
      ? Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)
      : String(value);
  return (
    <div className="rounded-lg border p-4 bg-accent/30">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="text-2xl font-semibold">
        {formatted}
        {suffix ?? ""}
      </div>
      {sub ? <div className="text-xs text-muted-foreground">{sub}</div> : null}
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-lg font-semibold mb-2">{title}</div>
      {children}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="text-sm text-muted-foreground">{text}</div>;
}
