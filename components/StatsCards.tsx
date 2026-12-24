"use client";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";

type Stats = { products: number; orders: number; revenue: number; lowStock: number };

export function StatsCards() {
  const { data, error, isLoading } = useSWR<Stats>("/api/reports", fetcher, {
    refreshInterval: 10000,
  });

  if (error) return <p className="mx-4 text-red-500">Statistika yüklənmədi</p>;

  const cards = [
    { label: "Məhsullar", value: data?.products },
    { label: "Sifarişlər", value: data?.orders },
    { label: "Gəlir", value: data ? `$${data.revenue}` : undefined },
    { label: "Bitmis Stock", value: data?.lowStock, warn: (data?.lowStock ?? 0) > 0 },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 mx-4 my-2 md:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`rounded-xl border p-4 shadow-sm ${
            c.warn ? "border-amber-300 bg-amber-50" : "border-gray-200 bg-white"
          }`}
        >
          <p className="text-sm text-gray-500">{c.label}</p>
          <p className={`mt-1 text-2xl font-bold ${c.warn ? "text-amber-700" : ""}`}>
            {isLoading ? "..." : c.value}
          </p>
        </div>
      ))}
    </div>
  );
}