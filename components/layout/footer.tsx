import Link from "next/link";
import { Crown } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-950 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-amber-500" />
            <span className="text-lg font-bold">
              <span className="text-white">Chess</span>
              <span className="text-amber-500">Bet</span>
            </span>
          </Link>

          {/* Links */}
          <nav className="flex items-center gap-6">
            <Link
              href="/terms"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/support"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Support
            </Link>
          </nav>

          {/* Copyright */}
          <p className="text-sm text-gray-500">
            © 2026 ChessBet. Play responsibly.
          </p>
        </div>
      </div>
    </footer>
  );
}
