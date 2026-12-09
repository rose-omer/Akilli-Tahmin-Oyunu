import type { Metadata } from "next";
import { BrowserStatistics } from "./BrowserStatistics";

export const metadata: Metadata = { title: "İstatistikler" };

export default function StatisticsPage() {
  return <BrowserStatistics />;
}
