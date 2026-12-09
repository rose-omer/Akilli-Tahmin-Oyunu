"use client";

import { useEffect, useState } from "react";
import { StatisticsView } from "@/components/StatisticsView";
import { getBrowserStore } from "@/lib/browser/actions";
import type { Statistics } from "@/lib/store/types";

// GitHub Pages sürümü: istatistikler bu tarayıcıda oynanan oyunlardan hesaplanır.
export default function StatisticsPage() {
  const [stats, setStats] = useState<Statistics | null | undefined>(undefined);

  useEffect(() => {
    document.title = "İstatistikler · Akıllı Tahmin";
    getBrowserStore()
      .getStatistics(new Date())
      .then(setStats, () => setStats(null));
  }, []);

  if (stats === undefined) return null;
  return (
    <StatisticsView
      stats={stats}
      note="Bu demo sunucusuz çalışır. Sayılar ve öğrenilenler yalnız bu tarayıcıda saklanır."
    />
  );
}
