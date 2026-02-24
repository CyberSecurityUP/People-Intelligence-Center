import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "People Intelligence Center",
  description: "HR Analytics & People Management Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
