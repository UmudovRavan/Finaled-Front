import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <h1 className="text-5xl font-extrabold text-indigo-500 mb-2">404</h1>
      <p className="text-base font-semibold text-slate-900 dark:text-white mb-1">
        Səhifə tapılmadı
      </p>
      <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6">
        Axtardığınız səhifə mövcud deyil və ya köçürülüb.
      </p>
      <Link
        to="/"
        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
      >
        Ana səhifəyə qayıt
      </Link>
    </div>
  );
};
