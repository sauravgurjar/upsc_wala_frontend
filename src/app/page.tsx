import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/LandingPage";

export const metadata: Metadata = {
  title: "UPSC Wala | Less Scrolling. More Selection.",
  description: "A focused preparation space for UPSC, SSC, Banking, Railways and government exams.",
  robots: { index: true, follow: true },
};

export default function Home() {
  return <LandingPage />;
}
