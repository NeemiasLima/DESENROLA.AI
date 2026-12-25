import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s | Painel Pulso" },
  robots: { index: false, follow: false },
};

export default function LayoutDoAdmin({ children }: { children: React.ReactNode }) {
  return children;
}
