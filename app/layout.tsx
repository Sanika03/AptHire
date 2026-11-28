import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "HireRight: one hiring standard for your school",
  description: "A hiring assistant that makes every hire follow the A Method: Scorecard, Source, Select, Sell.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
            <Link href="/" className="text-lg font-bold text-indigo-700">
              HireRight
            </Link>
            <span className="hidden text-xs text-slate-500 sm:block">Scorecard · Source · Select · Sell</span>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
      </body>
    </html>
  );
}
