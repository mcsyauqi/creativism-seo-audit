'use client';

import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full py-8 mt-12 border-t border-gray-200 bg-white/50">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Free SEO Audit Tool
        </h3>
        <p className="text-gray-600 mb-4 flex items-center justify-center gap-1">
          Dibuat dengan{' '}
          <Heart className="w-4 h-4 text-red-500 fill-red-500 inline" />{' '}
          oleh{' '}
          <a
            href="https://creativism.id"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2982BA] hover:text-[#1e6591] font-medium transition-colors"
          >
            Creativism Digital Marketing Agency
          </a>
        </p>
        <p className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Creativism. Jagonya Digital Marketing.
        </p>
      </div>
    </footer>
  );
}
