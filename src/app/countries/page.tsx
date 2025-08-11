// src/app/countries/page.tsx

import { supabase } from "@/lib/supabase";

export default async function CountriesPage() {
  const { data: countries, error } = await supabase
    .from("countries")
    .select("*");

  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Countries</h1>
      <ul>
        {countries.map((country) => (
          <li key={country.id}>
            {country.name} ({country.description})
          </li>
        ))}
      </ul>
    </div>
  );
}
