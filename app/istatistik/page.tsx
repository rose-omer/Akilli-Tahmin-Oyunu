import type { Metadata } from "next";
import { StatisticsView } from "@/components/StatisticsView";
import { getStore } from "@/lib/game/runtime";
import type { Statistics } from "@/lib/store/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "İstatistikler" };

export default async function StatisticsPage() {
  const store = getStore();
  let stats: Statistics | null = null;
  try {
    stats = await store.getStatistics(new Date());
  } catch (error) {
    console.error("[istatistik] yüklenemedi:", error);
  }
  return (
    <StatisticsView
      stats={stats}
      note={
        store.persistent
          ? undefined
          : "Veritabanı bağlı değil. Sayılar yalnız bu sunucu açıkken bellekte tutulur."
      }
    />
  );
}
