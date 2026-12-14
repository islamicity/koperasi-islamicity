/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Scale,
  Handshake,
  Ban,
  PieChart,
  CheckCircle2,
  ShieldCheck,
  ZoomIn,
  X,
  ArrowUpRight,
  BookOpen,
  Landmark
} from 'lucide-react';
import { ActiveTab } from '../Sidebar';

interface HukumKoperasiViewProps {
  onNavigateTab?: (tab: ActiveTab) => void;
}

interface LegalPillar {
  id: 'syirkah' | 'riba' | 'shu';
  number: string;
  title: string;
  subtitle: string;
  dalilRef: string;
  summary: string;
  principles: string[];
  islamicityImplementation: string;
  linkedTab: ActiveTab;
  linkedTabLabel: string;
  comparisonKonvensional: string;
  comparisonSyariah: string;
}

const LEGAL_PILLARS: LegalPillar[] = [
  {
    id: 'syirkah',
    number: '01',
    title: 'Akad Syirkah (Kerjasama Syariah)',
    subtitle: 'Landasan kemitraan usaha yang adil dan bebas ketidakpastian',
    dalilRef: 'QS. Al-Maidah: 2 · Fatwa DSN-MUI Akad Musyarakah & Mudharabah',
    summary:
      'Koperasi dalam Islam dibangun di atas akad syirkah (kemitraan/ta’awun), di mana anggota menyatukan modal dan kontribusi kerja secara sukarela untuk menjalankan usaha halal yang hasilnya dinikmati bersama.',
    principles: [
      'Berdasarkan prinsip keadilan dan transparansi penuh antar-anggota',
      'Pembagian keuntungan dan risiko kerugian (profit & loss sharing) sesuai nisbah kesepakatan',
      'Menghindari unsur ketidakpastian (gharar), spekulasi (maisir), dan manipulasi',
      'Pengelolaan usaha secara bersama dan demokratis dalam musyawarah anggota',
    ],
    islamicityImplementation:
      'Diterapkan pada Pembiayaan Musyarakah Mitra Tani, Investasi Mudharabah Mutlaqah, Formasi Kolektif QS 8:65, serta kontrak Salam Pertanian.',
    linkedTab: 'banking',
    linkedTabLabel: 'Lihat Akad di BMT Syariah',
    comparisonKonvensional:
      'Hubungan kreditur vs debitur; risiko usaha dibebankan sepihak kepada peminjam meskipun usaha mengalami gagal panen.',
    comparisonSyariah:
      'Hubungan mitra syirkah; nisbah bagi hasil disepakati di muka dan kerugian riil ditanggung bersama secara proporsional tanpa penzaliman.',
  },
  {
    id: 'riba',
    number: '02',
    title: 'Larangan Riba (Bunga)',
    subtitle: 'Membersihkan seluruh simpanan dan pembiayaan dari tambahan berbunga',
    dalilRef: 'QS. Al-Baqarah: 275 & 278 · Larangan Mutlak Riba Nasi’ah & Fadhl',
    summary:
      'Islam mengharamkan segala bentuk tambahan (bunga) yang dipersyaratkan di muka atas pinjaman maupun simpanan. Koperasi Islamicity mengganti mekanisme bunga dengan jual-beli riil, bagi hasil usaha, dan akad kebajikan.',
    principles: [
      'Tidak ada tambahan bunga maupun denda berbunga pada pinjaman atau simpanan',
      'Seluruh transaksi kas, simpanan, dan pembiayaan harus bebas dari praktik riba',
      'Penekanan pada perolehan keuntungan riil dari sektor halal dan penuh keberkahan',
      'Mencegah eksploitasi finansial oleh rentenir dan tengkulak terhadap anggota kecil',
    ],
    islamicityImplementation:
      'Simpanan menggunakan akad Wadiah Yad Dhamanah (titipan murni 0% bunga), pinjaman kebajikan Qardh Hasan, dan Pasar Bebas Tengkulak.',
    linkedTab: 'marketplace',
    linkedTabLabel: 'Buka Pasar Bebas Tengkulak',
    comparisonKonvensional:
      'Menarik bunga simpanan/pinjaman tetap berbasis persentase waktu serta denda keterlambatan majemuk yang memberatkan anggota kecil.',
    comparisonSyariah:
      'Bebas bunga (0% riba); pembiayaan berbasis sektor riil (Salam/Murabahah) dan titipan amanah Wadiah dengan pengawasan Dewan Pengawas Syariah.',
  },
  {
    id: 'shu',
    number: '03',
    title: 'Distribusi SHU (Sisa Hasil Usaha)',
    subtitle: 'Pembagian keuntungan usaha riil secara proporsional dan transparan',
    dalilRef: 'UU Perkoperasian · Keputusan Rapat Anggota Tahunan (RAT) Syariah',
    summary:
      'Sisa Hasil Usaha (SHU) dalam koperasi syariah bukan bunga atas uang yang mengendap, melainkan selisih bersih keuntungan riil usaha koperasi setelah dikurangi biaya operasional, yang dibagikan secara adil.',
    principles: [
      'SHU bukan bunga modal, melainkan keuntungan usaha riil koperasi selama satu tahun buku',
      'Dibagikan secara adil sesuai kontribusi nyata anggota (Jasa Modal & Jasa Usaha/Belanja)',
      'Mekanisme persentase dan alokasi pembagian ditentukan sah oleh Rapat Anggota Tahunan (RAT)',
      'Transparansi penuh dalam pencatatan, perhitungan audit, dan pendistribusian ke rekening anggota',
    ],
    islamicityImplementation:
      'Porsi SHU dihitung otomatis pada Dasbor SHU (35% Jasa Modal, 25% Jasa Usaha, 25% Cadangan, 10% Dana Sosial/ZISWAF, 5% Pendidikan) dan divoting di RAT.',
    linkedTab: 'masjid',
    linkedTabLabel: 'Buka Voting RAT Koperasi Masjid',
    comparisonKonvensional:
      'Sering kali hanya menekankan dividen modal pasif atau perhitungan tertutup tanpa keterlibatan langsung anggota dalam alokasi dana sosial.',
    comparisonSyariah:
      'SHU lahir dari aktivitas usaha halal, mengakomodasi jasa transaksi anggota + dana sosial ZISWAF + pendidikan, disahkan via Voting RAT transparan.',
  },
];

const INFOGRAPHIC_SRC =
  '/assets/aistudio/Hukum_Koperasi_dalam_Islam_photo_2026-11-18_18-21-22_047d6111.jpg';

export const HukumKoperasiView: React.FC<HukumKoperasiViewProps> = ({
  onNavigateTab,
}) => {
  const [activePillarId, setActivePillarId] = useState<'syirkah' | 'riba' | 'shu'>('syirkah');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    akad: true,
    noRiba: true,
    noGharar: true,
    shuRat: true,
  });

  const activePillar =
    LEGAL_PILLARS.find((p) => p.id === activePillarId) || LEGAL_PILLARS[0];

  const getPillarIcon = (id: LegalPillar['id']) => {
    if (id === 'syirkah') return <Handshake className="w-4 h-4" />;
    if (id === 'riba') return <Ban className="w-4 h-4" />;
    return <PieChart className="w-4 h-4" />;
  };

  const complianceScore = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5" />
              Landasan Fiqih Muamalah Koperasi Islamicity
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-arabic text-sm text-slate-700 dark:text-slate-300">
              أحل الله البيع وحرم الربا
            </span>
            <span aria-hidden="true">·</span>
            <span>3 Pilar Hukum Koperasi dalam Islam</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Hukum Koperasi dalam Islamicity
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Koperasi hukumnya <strong className="text-slate-900 dark:text-white">mubah (boleh) dan sangat dianjurkan</strong> dalam Islam sebagai wujud <em className="not-italic font-medium">syirkah ta’awuniyah</em> (kerja sama tolong-menolong dalam kebaikan), selama tegak di atas akad syirkah yang sah, bebas mutlak dari riba serta gharar, dan membagikan Sisa Hasil Usaha (SHU) secara adil melalui Rapat Anggota.
          </p>
        </div>

        {onNavigateTab && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('education')}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Buka Akademi Kurikulum</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Split Grid: Left Infographic Poster + Right Interactive 3-Pillar Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Official Visual Infographic Reference */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Infografis Hukum Koperasi dalam Islam
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Referensi resmi 3 pilar kepatuhan syariah koperasi
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ZoomIn className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Perbesar</span>
            </button>
          </div>

          <div
            onClick={() => setIsLightboxOpen(true)}
            className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-zoom-in group relative"
          >
            {!imgError ? (
              <img
                src={INFOGRAPHIC_SRC}
                alt="Infografis Hukum Koperasi dalam Islam: 1. Akad Syirkah, 2. Larangan Riba, 3. Distribusi SHU"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
            ) : (
              <div className="p-8 text-center space-y-2 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-900">
                <Landmark className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Hukum Koperasi dalam Islam
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  1. Akad Syirkah · 2. Larangan Riba · 3. Distribusi SHU Adil
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive 3-Pillar Breakdown & Compliance Verification */}
        <div className="lg:col-span-7 space-y-6">
          {/* Pillar Selector Tabs */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Eksplorasi 3 Pilar Hukum Syariah Koperasi
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pilih pilar untuk melihat dasar hukum, prinsip operasional, dan implementasi di SuperApp
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {LEGAL_PILLARS.map((pillar) => {
                const isActive = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillarId(pillar.id)}
                    className={`px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {getPillarIcon(pillar.id)}
                    <span className="truncate">
                      {pillar.number}. {pillar.id === 'syirkah' ? 'Akad Syirkah' : pillar.id === 'riba' ? 'Larangan Riba' : 'Distribusi SHU'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Pillar Content */}
            <div className="space-y-5">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Pilar {activePillar.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activePillar.dalilRef}</span>
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activePillar.title}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePillar.summary}
                </p>
              </div>

              {/* 4 Key Bullet Principles */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  Ketentuan Pokok Syariah:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activePillar.principles.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comparison: Konvensional vs Islamicity Syariah */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="p-3.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/50 space-y-1">
                  <span className="text-xs font-bold text-rose-700 dark:text-rose-400 block">
                    Praktik Konvensional (Dihindari)
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activePillar.comparisonKonvensional}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/50 space-y-1">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 block">
                    Praktik Koperasi Islamicity (Halal)
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activePillar.comparisonSyariah}
                  </p>
                </div>
              </div>

              {/* Implementation & Direct Module Action */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                    Implementasi di Koperasi Islamicity
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {activePillar.islamicityImplementation}
                  </p>
                </div>

                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(activePillar.linkedTab)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    <span>{activePillar.linkedTabLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Sharia Governance Self-Check */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Daftar Periksa Kepatuhan Hukum Syariah Koperasi
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Verifikasi syarat sah koperasi syariah sesuai prinsip fiqih muamalah
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {complianceScore} / 4 Syarat Terpenuhi
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  key: 'akad',
                  label: 'Akad kerjasama (Syirkah/Wadiah/Salam) tertulis jelas dan disepakati anggota',
                },
                {
                  key: 'noRiba',
                  label: 'Bebas 100% dari bunga simpanan, bunga pinjaman, maupun denda berbunga',
                },
                {
                  key: 'noGharar',
                  label: 'Transaksi riil bebas ketidakjelasan (gharar) dan spekulasi',
                },
                {
                  key: 'shuRat',
                  label: 'SHU dibagi adil berdasarkan jasa modal & usaha sesuai ketetapan RAT',
                },
              ].map((chk) => {
                const isChecked = !!checkedItems[chk.key];
                return (
                  <button
                    key={chk.key}
                    type="button"
                    onClick={() =>
                      setCheckedItems((prev) => ({ ...prev, [chk.key]: !prev[chk.key] }))
                    }
                    className={`p-3 rounded-xl border text-left text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-slate-800 dark:text-slate-100'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 border ${
                        isChecked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {isChecked && <CheckCircle2 className="w-3 h-3" />}
                    </div>
                    <span className="leading-snug">{chk.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Infographic Zoom Lightbox Modal */}
      {isLightboxOpen && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col"
          >
            <div className="flex items-center justify-between pb-2.5 px-1">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                Infografis Hukum Koperasi dalam Islam — Koperasi Islamicity
              </span>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Tutup tampilan perbesar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto rounded-xl bg-slate-50 dark:bg-slate-950">
              <img
                src={INFOGRAPHIC_SRC}
                alt="Infografis Hukum Koperasi dalam Islam"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
