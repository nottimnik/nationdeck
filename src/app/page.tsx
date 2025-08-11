"use client";
import React, { useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { useRouter } from "next/navigation";
import SearchPalette from "@/components/SearchPalette";
import { Highlighter } from "@/components/magicui/highlighter";

const geoUrl = "/assets/map.json";

// Optional: Add extra country data here
const countryData: Record<string, { population: string; capital: string }> = {
  USA: { population: "331M", capital: "Washington D.C." },
  FRA: { population: "67M", capital: "Paris" },
  BRA: { population: "213M", capital: "Brasília" },
};

export default function MapChart() {
  const router = useRouter();
  const [tooltip, setTooltip] = useState<string>("");
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const handleCountryClick = (geo: any) => {
    const countryCode = geo.properties.ISO_A3;
    router.push(`/countries/${countryCode}`);
  };

  const handleMouseEnter = (geo: any) => {
    const id = geo.id;
    const name = geo.properties.name;
    const data = countryData[id];
    const text = `${name}
Population: ${data?.population || "N/A"}
Capital: ${data?.capital || "N/A"}`;
    setTooltip(text);
  };

  const people = [
    { name: "Ada Lovelace", slug: "ada-lovelace" },
    { name: "Alan Turing", slug: "alan-turing" },
  ];

  const handleMouseLeave = () => {
    setTooltip("");
  };

  const handleMouseMove = (evt: React.MouseEvent) => {
    setPosition({ x: evt.clientX + 10, y: evt.clientY + 10 });
  };

  return (
    <div className="flex justify-center font-inter pt-16">
      <div className="container">
        <div className="text-center">
          <span className="pointer-events-none whitespace-pre-wrap bg-gradient-to-b from-black to-gray-400 bg-clip-text text-center text-5xl font-bold leading-none text-transparent dark:from-white dark:to-slate-900/10">
            The World's Data, at Your Fingertips
          </span>
          <p className="mt-2">
            A global database of nations with detailed statistics on geography,
            military, economy and collective psychology.
          </p>
        </div>

        <div className="flex flex-col justify-center items-center w-full">
          <div className="worldmap" onMouseMove={handleMouseMove}>
            <ComposableMap>
              <Geographies geography={geoUrl}>
                {({ geographies }) =>
                  geographies.map((geo: any) => (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => handleCountryClick(geo)}
                      onMouseEnter={() => handleMouseEnter(geo)}
                      onMouseLeave={handleMouseLeave}
                      style={{
                        default: { fill: "#D6D6DA", outline: "none" },
                        hover: { fill: "#87CEFA", outline: "none" },
                        pressed: { fill: "#87CEFA", outline: "none" },
                      }}
                    />
                  ))
                }
              </Geographies>
            </ComposableMap>

            {tooltip && (
              <div
                className="pointer-events-none absolute z-10 whitespace-pre bg-white text-black text-sm px-2 py-1 border border-gray-300 rounded shadow"
                style={{ left: position.x, top: position.y }}
              >
                {tooltip}
              </div>
            )}
          </div>
          <SearchPalette people={people} className="w-[1000px] mt-[-10px]" />
        </div>
      </div>
    </div>
  );
}
