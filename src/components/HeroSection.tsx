import React from 'react';

export const HeroSection: React.FC = () => {
  return (
    <section className="mb-gutter-xl pb-gutter-lg border-b border-outline-variant flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
      <div className="max-w-2xl">
        <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance mb-gutter-sm">
          Temukan film yang paling pas dengan suasana hati dan karaktermu hari ini.
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant text-pretty">
          Kurasi personal bebas spoiler dalam hitungan detik—cukup pilih mood, teman menonton, dan pantangan yang ingin dihindari.
        </p>
      </div>
      <div className="flex items-center gap-gutter-sm shrink-0 text-on-surface-variant">
        <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
          verified
        </span>
        <span className="font-label text-label-md whitespace-nowrap">
          Bebas Spoiler • Patuh Batasan 100%
        </span>
      </div>
    </section>
  );
};
