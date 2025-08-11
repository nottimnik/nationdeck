"use client";
import Link from "next/link";
import { NavigationMenuDemo } from "./navmenu";

export default function Navbar() {
  return (
    <nav className="w-full fixed top-0 left-0 p-1 z-50 bg-white shadow">
      <div className="flex justify-center">
        <div className="container mx-auto flex flex-row gap-8 items-center">
          <h1 className="text-[20px] font-bold">NationDeck</h1>
          <NavigationMenuDemo />
        </div>
      </div>
    </nav>
  );
}
