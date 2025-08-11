import Link from "next/link";
import React from "react";

type SourceRef = {
  id: number | null;
  name: string | null;
  url: string | null;
  retrieved_at: string | null;
};

type Population = {
  year: number | null;
  total: number | null;
  male: number | null;
  female: number | null;
  source?: SourceRef | null;
};

type Language = {
  code: string;
  pct: number | null;
  role: string | null;
  year: number | null;
};

type EthnicGroup = {
  id: string;
  name: string;
  pct: number | null;
  year: number | null;
};

export type CountryData = {
  population: Population | null;
  languages: Language[] | null;
  ethnic_groups: EthnicGroup[] | null;
};

function Empty({ text }: { text: string }) {
  return <div className="text-sm text-muted-foreground">{text}</div>;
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

const numberFormat = (n: number | null | undefined) =>
  n != null ? Intl.NumberFormat("en-US").format(n) : "—";

export default function PeopleAndSociety({
  country,
}: {
  country: CountryData;
}) {
  return (
    <>
      <h1>People and Society</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card title="Population">
          <p>
            <span className="font-bold">total:</span>{" "}
            {numberFormat(country.population?.total)}
          </p>
          <p>
            <span className="font-bold">male:</span>{" "}
            {numberFormat(country.population?.male)}
            {country.population?.male != null && country.population?.total ? (
              <span>
                {" "}
                (
                {(
                  (country.population.male / country.population.total) *
                  100
                ).toFixed(1)}
                %)
              </span>
            ) : null}
          </p>
          <p>
            <span className="font-bold">female:</span>{" "}
            {numberFormat(country.population?.female)}
            {country.population?.female != null && country.population?.total ? (
              <span>
                {" "}
                (
                {(
                  (country.population.female / country.population.total) *
                  100
                ).toFixed(1)}
                %)
              </span>
            ) : null}
            <div className="text-xs text-muted-foreground">
              (as of {country.population?.year}){" "}
              {country.population?.source?.url ? (
                <Link
                  href={country.population.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={country.population?.source?.name ?? undefined}
                >
                  [source]
                </Link>
              ) : null}
            </div>
          </p>
        </Card>

        <Card title="Languages">
          {country.languages?.length ? (
            <ul className="space-y-1">
              {country.languages
                .slice()
                .sort((a, b) => Number(b.pct ?? 0) - Number(a.pct ?? 0))
                .map((l) => (
                  <li
                    key={`${l.code}-${l.year}`}
                    className="flex justify-between"
                  >
                    <span className="truncate">
                      {l.code.toUpperCase()}{" "}
                      {l.role ? (
                        <em className="text-xs text-muted-foreground">
                          ({l.role})
                        </em>
                      ) : null}
                    </span>
                    <span>{l.pct ?? "—"}%</span>
                  </li>
                ))}
            </ul>
          ) : (
            <Empty text="No language data." />
          )}
        </Card>

        <Card title="Ethnic Groups">
          {country.ethnic_groups?.length ? (
            <ul className="space-y-1">
              {country.ethnic_groups
                .slice()
                .sort((a, b) => Number(b.pct ?? 0) - Number(a.pct ?? 0))
                .map((g) => (
                  <li
                    key={`${g.id}-${g.year}`}
                    className="flex justify-between"
                  >
                    <span className="truncate">{g.name}</span>
                    <span>{g.pct ?? "—"}%</span>
                  </li>
                ))}
            </ul>
          ) : (
            <Empty text="No ethnic group data." />
          )}
        </Card>
      </div>
    </>
  );
}
