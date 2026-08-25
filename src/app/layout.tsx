import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KanbanFlow - Project Management",
  description: "A beautiful Trello-style kanban board with drag-and-drop",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-mesh">
        {children}
      </body>
    </html>
  );
}
