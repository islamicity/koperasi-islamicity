/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Globe,
  Search,
  Download,
  FileSpreadsheet,
  ArrowUpRight,
  CheckCircle2,
  SlidersHorizontal,
  RotateCcw,
  Users,
  Sprout,
  Briefcase,
  GraduationCap,
  Scale,
  Landmark,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { jsPDF } from 'jspdf';
import { MemberProfile, Transaction, PembiayaanItem, ZiswafRecord } from '../../types/koperasi';
import { PasarOrder } from '../../types/pasar';
import { ActiveTab } from '../Sidebar';

export type SdgFocusGroup = 'all' | 'poverty_food' | 'economy_work' | 'education_governance';
export type ReportPeriod = '2026_ytd' | '2026_q1_q2' | '2027_target';

interface SdgProgramMapping {
  programName: string;
  akadOrMechanism: string;
  moduleTab: ActiveTab;
  moduleLabel: string;
  beneficiaries: number;
  fundAllocatedIdr: number;
  verifiedIndicator: string;
}

interface SdgQuarterlyPoint {
  period: string;
  realisasi: number;
  target: number;
}

export interface SdgGoalItem {
  id: string;
  sdgNumber: number;
  unTargetCode: string;
  title: string;
  englishTitle: string;
  focusGroup: Exclude<SdgFocusGroup, 'all'>;
  accentHex: string;
  badgeClass: string;
  barClass: string;
  summary: string;
  baseAchievementPct: number;
  targetBeneficiaries: number;
  baseBeneficiaries: number;
  baseFundIdr: number;
  kpiUnitLabel: string;
  primaryMetricName: string;
  programs: SdgProgramMapping[];
  quarterlyTrend: SdgQuarterlyPoint[];
}

interface SdgsImpactPanelProps {
  member: MemberProfile;
  transactions: Transaction[];
  pembiayaanList?: PembiayaanItem[];
  ziswafList?: ZiswafRecord[];
  orders?: PasarOrder[];
  onNavigateTab?: (tab: ActiveTab) => void;
}

const SDG_GOALS_DATA: SdgGoalItem[] = [
  {
    id: 'sdg-1',
    sdgNumber: 1,
    unTargetCode: 'Target 1.4',
    title: 'Tanpa Kemiskinan',
    englishTitle: 'No Poverty',
    focusGroup: 'poverty_food',
    accentHex: '#dc2626',
    badgeClass: 'text-rose-700 dark:text-rose-400',
    barClass: 'bg-rose-600',
    summary:
      'Membuka akses permodalan mikro tanpa riba (Qardh Hasan & BMT), santunan ZISWAF produktif, serta jaring pengaman sosial berbasis masjid bagi keluarga prasejahtera.',
    baseAchievementPct: 86,
    targetBeneficiaries: 220,
    baseBeneficiaries: 189,
    baseFundIdr: 165000000,
    kpiUnitLabel: 'KK Terentaskan',
    primaryMetricName: 'Rumah tangga menerima modal usaha syariah & dana sosial produktif',
    programs: [
      {
        programName: 'Pembiayaan Qardh Hasan & Modal Usaha Jamaah',
        akadOrMechanism: 'Akad Qardh Hasan (0% Margin)',
        moduleTab: 'banking',
        moduleLabel: 'BMT & Akad Syariah',
        beneficiaries: 112,
        fundAllocatedIdr: 98000000,
        verifiedIndicator: '98.2% kelancaran pengembalian modal bergulir',
      },
      {
        programName: 'Infaq Produktif & Paket Perintis Jamaah 180k',
        akadOrMechanism: 'Takaful Jamaah & Voucher Sosial',
        moduleTab: 'masjid',
        moduleLabel: 'Koperasi Masjid & Ummat',
        beneficiaries: 77,
        fundAllocatedIdr: 67000000,
        verifiedIndicator: '+42% peningkatan pendapatan bersih mikro per bulan',
      },
    ],
    quarterlyTrend: [
      { period: 'Q1 25', realisasi: 54, target: 60 },
      { period: 'Q2 25', realisasi: 63, target: 68 },
      { period: 'Q3 25', realisasi: 71, target: 75 },
      { period: 'Q4 25', realisasi: 79, target: 80 },
      { period: 'Q1 26', realisasi: 83, target: 85 },
      { period: 'Q2 26', realisasi: 86, target: 90 },
    ],
  },
  {
    id: 'sdg-2',
    sdgNumber: 2,
    unTargetCode: 'Target 2.3',
    title: 'Tanpa Kelaparan',
    englishTitle: 'Zero Hunger',
    focusGroup: 'poverty_food',
    accentHex: '#d97706',
    badgeClass: 'text-amber-700 dark:text-amber-400',
    barClass: 'bg-amber-600',
    summary:
      'Memutus rantai tengkulak melalui Pasar Tani Farm Direct, pembiayaan pra-panen Akad Salam Pertanian, serta cadangan beras Lumbung Pangan Masjid.',
    baseAchievementPct: 91,
    targetBeneficiaries: 300,
    baseBeneficiaries: 273,
    baseFundIdr: 245000000,
    kpiUnitLabel: 'Petani & KK Pangan',
    primaryMetricName: 'Petani mitra menikmati harga adil & pasokan lumbung pangan terjaga',
    programs: [
      {
        programName: 'Pasar Bebas Tengkulak (Farm Direct Marketplace)',
        akadOrMechanism: 'Akad Murabahah & Kontrak Harga Adil',
        moduleTab: 'marketplace',
        moduleLabel: 'Pasar Bebas Tengkulak',
        beneficiaries: 168,
        fundAllocatedIdr: 142000000,
        verifiedIndicator: 'Petani untung +38%, konsumen hemat 24% dibanding pasar tengkulak',
      },
      {
        programName: 'Pre-Financing Musim Tanam & Lumbung Beras Umat',
        akadOrMechanism: 'Akad Salam Pertanian',
        moduleTab: 'inventory',
        moduleLabel: 'Inventaris Mitra Tani',
        beneficiaries: 105,
        fundAllocatedIdr: 103000000,
        verifiedIndicator: '24.6 ton stok gabah & komoditas strategis tersimpan aman',
      },
    ],
    quarterlyTrend: [
      { period: 'Q1 25', realisasi: 61, target: 65 },
      { period: 'Q2 25', realisasi: 69, target: 70 },
      { period: 'Q3 25', realisasi: 77, target: 78 },
      { period: 'Q4 25', realisasi: 84, target: 85 },
      { period: 'Q1 26', realisasi: 88, target: 88 },
      { period: 'Q2 26', realisasi: 91, target: 92 },
    ],
  },
  {
    id: 'sdg-8',
    sdgNumber: 8,
    unTargetCode: 'Target 8.3',
    title: 'Pekerjaan Layak & Pertumbuhan Ekonomi',
    englishTitle: 'Decent Work & Economic Growth',
    focusGroup: 'economy_work',
    accentHex: '#059669',
    badgeClass: 'text-emerald-700 dark:text-emerald-400',
    barClass: 'bg-emerald-600',
    summary:
      'Mendorong kewirausahaan produktif lewat Formasi Kolektif QS 8:65, kemitraan investasi Mudharabah & Musyarakah, serta distribusi SHU transparan.',
    baseAchievementPct: 84,
    targetBeneficiaries: 260,
    baseBeneficiaries: 218,
    baseFundIdr: 380000000,
    kpiUnitLabel: 'Unit Usaha Aktif',
    primaryMetricName: 'UMKM & usaha agribisnis menyerap tenaga kerja lokal layak',
    programs: [
      {
        programName: 'Formasi Pembiayaan Kolektif QS 8:65 (Unit Sel 20/100/400)',
        akadOrMechanism: 'Akad Musyarakah & Mudharabah Mutlaqah',
        moduleTab: 'masjid',
        moduleLabel: 'Koperasi Masjid & Ummat',
        beneficiaries: 134,
        fundAllocatedIdr: 260000000,
        verifiedIndicator: '297 usaha mikro & ranting terakselerasi dengan 0.00% NPF',
      },
      {
        programName: 'Pendampingan Mentor Bisnis & KPI Produktivitas Syariah',
        akadOrMechanism: 'Mentoring Usaha & Bagi Hasil SHU',
        moduleTab: 'mentoring',
        moduleLabel: 'Dasbor KPI & Mentoring',
        beneficiaries: 84,
        fundAllocatedIdr: 120000000,
        verifiedIndicator: 'Pertumbuhan omzet rata-rata +29% YoY pada kelompok binaan',
      },
    ],
    quarterlyTrend: [
      { period: 'Q1 25', realisasi: 52, target: 60 },
      { period: 'Q2 25', realisasi: 61, target: 65 },
      { period: 'Q3 25', realisasi: 69, target: 72 },
      { period: 'Q4 25', realisasi: 75, target: 78 },
      { period: 'Q1 26', realisasi: 80, target: 82 },
      { period: 'Q2 26', realisasi: 84, target: 88 },
    ],
  },
  {
    id: 'sdg-4',
    sdgNumber: 4,
    unTargetCode: 'Target 4.4',
    title: 'Pendidikan Berkualitas',
    englishTitle: 'Quality Education',
    focusGroup: 'education_governance',
    accentHex: '#0284c7',
    badgeClass: 'text-sky-700 dark:text-sky-400',
    barClass: 'bg-sky-600',
    summary:
      'Meningkatkan kapasitas SDM anggota koperasi melalui 7 pilar kurikulum sistem informasi syariah, manajemen keuangan, halal, dan tata kelola digital.',
    baseAchievementPct: 79,
    targetBeneficiaries: 350,
    baseBeneficiaries: 276,
    baseFundIdr: 58000000,
    kpiUnitLabel: 'Anggota Tersertifikasi',
    primaryMetricName: 'Anggota & pengurus menyelesaikan pelatihan literasi koperasi digital',
    programs: [
      {
        programName: 'Akademi Koperasi Islamicity (7 Modul Kompetensi)',
        akadOrMechanism: 'Dana Pendidikan SHU (5%)',
        moduleTab: 'education',
        moduleLabel: 'Akademi & Kurikulum',
        beneficiaries: 210,
        fundAllocatedIdr: 36000000,
        verifiedIndicator: '210 sertifikat digital kompetensi koperasi syariah terbit',
      },
      {
        programName: 'Kaderisasi Pengurus Muda & Literasi Keuangan Syariah',
        akadOrMechanism: 'Beasiswa & Pelatihan Berkala',
        moduleTab: 'mentoring',
        moduleLabel: 'Dasbor KPI & Mentoring',
        beneficiaries: 66,
        fundAllocatedIdr: 22000000,
        verifiedIndicator: '66 calon pengurus ranting masjid siap memimpin unit koperasi',
      },
    ],
    quarterlyTrend: [
      { period: 'Q1 25', realisasi: 45, target: 55 },
      { period: 'Q2 25', realisasi: 54, target: 60 },
      { period: 'Q3 25', realisasi: 63, target: 68 },
      { period: 'Q4 25', realisasi: 70, target: 74 },
      { period: 'Q1 26', realisasi: 75, target: 80 },
      { period: 'Q2 26', realisasi: 79, target: 85 },
    ],
  },
  {
    id: 'sdg-10',
    sdgNumber: 10,
    unTargetCode: 'Target 10.2',
    title: 'Berkurangnya Kesenjangan',
    englishTitle: 'Reduced Inequalities',
    focusGroup: 'economy_work',
    accentHex: '#7c3aed',
    badgeClass: 'text-violet-700 dark:text-violet-400',
    barClass: 'bg-violet-600',
    summary:
      'Menjamin inklusi keuangan desa-kota lewat arsitektur sinkronisasi offline, akses setara 1 anggota = 1 suara, dan pemerataan margin perdagangan.',
    baseAchievementPct: 88,
    targetBeneficiaries: 400,
    baseBeneficiaries: 352,
    baseFundIdr: 92000000,
    kpiUnitLabel: 'Anggota Terinklusi',
    primaryMetricName: 'Jamaah pedesaan & wilayah sinyal lemah tetap terhubung aktif',
    programs: [
      {
        programName: 'Infrastruktur Offline-First Sync & API Terbuka Daerah',
        akadOrMechanism: 'Rekonsiliasi Cloud Otomatis E2EE',
        moduleTab: 'api',
        moduleLabel: 'API Pihak Ketiga',
        beneficiaries: 224,
        fundAllocatedIdr: 52000000,
        verifiedIndicator: '100% transaksi offline desa berhasil terekonsiliasi real-time',
      },
      {
        programName: 'Pemerataan Akses Modal Paket Perintis 180k',
        akadOrMechanism: 'Keanggotaan Terbuka & Setara',
        moduleTab: 'masjid',
        moduleLabel: 'Koperasi Masjid & Ummat',
        beneficiaries: 128,
        fundAllocatedIdr: 40000000,
        verifiedIndicator: 'Rasio partisipasi anggota desa naik dari 44% menjadi 88%',
      },
    ],
    quarterlyTrend: [
      { period: 'Q1 25', realisasi: 58, target: 62 },
      { period: 'Q2 25', realisasi: 66, target: 70 },
      { period: 'Q3 25', realisasi: 74, target: 76 },
      { period: 'Q4 25', realisasi: 81, target: 82 },
      { period: 'Q1 26', realisasi: 85, target: 86 },
      { period: 'Q2 26', realisasi: 88, target: 90 },
    ],
  },
  {
    id: 'sdg-16',
    sdgNumber: 16,
    unTargetCode: 'Target 16.6',
    title: 'Kelembagaan yang Tangguh & Transparan',
    englishTitle: 'Peace, Justice & Strong Institutions',
    focusGroup: 'education_governance',
    accentHex: '#0f766e',
    badgeClass: 'text-teal-700 dark:text-teal-400',
    barClass: 'bg-teal-600',
    summary:
      'Mewujudkan tata kelola koperasi akuntabel lewat musyawarah voting RAT real-time, integritas kriptografis SHA-256, biometrik FIDO2, dan arsip digital.',
    baseAchievementPct: 95,
    targetBeneficiaries: 360,
    baseBeneficiaries: 342,
    baseFundIdr: 48000000,
    kpiUnitLabel: 'Suara Sah & Audit',
    primaryMetricName: 'Keputusan strategis & dana sosial disahkan melalui jejak audit tak terbantahkan',
    programs: [
      {
        programName: 'Musyawarah Voting RAT Real-Time & Arsip Berita Acara PDF',
        akadOrMechanism: '1 Anggota = 1 Suara + Hash Bukti Sah',
        moduleTab: 'masjid',
        moduleLabel: 'Koperasi Masjid & Ummat',
        beneficiaries: 342,
        fundAllocatedIdr: 28000000,
        verifiedIndicator: '95% kuorum partisipasi RAT terpenuhi dengan audit kriptografis',
      },
      {
        programName: 'Audit Buku Besar SHA-256 & Verifikasi Biometrik E2EE',
        akadOrMechanism: 'AES-256 + SHA-256 Ledger Chain',
        moduleTab: 'security',
        moduleLabel: 'Keamanan & Biometrik',
        beneficiaries: 342,
        fundAllocatedIdr: 20000000,
        verifiedIndicator: '0 insiden manipulasi data dengan jejak audit 100% terverifikasi',
      },
    ],
    quarterlyTrend: [
      { period: 'Q1 25', realisasi: 72, target: 75 },
      { period: 'Q2 25', realisasi: 79, target: 80 },
      { period: 'Q3 25', realisasi: 84, target: 85 },
      { period: 'Q4 25', realisasi: 89, target: 90 },
      { period: 'Q1 26', realisasi: 92, target: 92 },
      { period: 'Q2 26', realisasi: 95, target: 95 },
    ],
  },
];

const SdgChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="p-3 bg-slate-900 dark:bg-slate-950 text-white rounded-lg border border-slate-700 text-xs space-y-1 shadow-lg">
      <div className="font-semibold text-slate-200 border-b border-slate-800 pb-1">
        Periode {label}
      </div>
      {payload.map((entry: any) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 font-mono tabular-nums">
          <span className="text-slate-400">
            {entry.dataKey === 'realisasi' ? 'Realisasi Capaian:' : 'Target Kuartal:'}
          </span>
          <span className="font-bold text-emerald-400">{entry.value}%</span>
        </div>
      ))}
    </div>
  );
};

const getSdgIcon = (sdgNumber: number) => {
  switch (sdgNumber) {
    case 1:
      return <Users className="w-4 h-4" />;
    case 2:
      return <Sprout className="w-4 h-4" />;
    case 8:
      return <Briefcase className="w-4 h-4" />;
    case 4:
      return <GraduationCap className="w-4 h-4" />;
    case 10:
      return <Scale className="w-4 h-4" />;
    default:
      return <Landmark className="w-4 h-4" />;
  }
};

export const SdgsImpactPanel: React.FC<SdgsImpactPanelProps> = ({
  member,
  transactions,
  pembiayaanList = [],
  ziswafList = [],
  orders = [],
  onNavigateTab,
}) => {
  const [focusGroup, setFocusGroup] = useState<SdgFocusGroup>('all');
  const [periodFilter, setPeriodFilter] = useState<ReportPeriod>('2026_ytd');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSdgId, setSelectedSdgId] = useState<string>('sdg-1');
  const [simulatedBoostMillion, setSimulatedBoostMillion] = useState<number>(0);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);

  // Live transactional metrics computed from active SuperApp session
  const liveSessionContribution = useMemo(() => {
    const ziswafTotal =
      ziswafList.reduce((acc, z) => acc + z.amount, 0) +
      transactions.filter((t) => t.type === 'ZISWAF').reduce((acc, t) => acc + t.amount, 0);
    const salamFoodTotal =
      pembiayaanList
        .filter((p) => p.akad === 'Salam' || p.akad === 'Murabahah')
        .reduce((acc, p) => acc + p.totalPlafond, 0) +
      orders.reduce((acc, o) => acc + o.totalAmount, 0);
    const productiveTotal =
      pembiayaanList
        .filter((p) => p.akad === 'Musyarakah' || p.akad === 'Mudharabah')
        .reduce((acc, p) => acc + p.totalPlafond, 0) +
      member.investasiMudharabah;

    return {
      ziswafTotal,
      salamFoodTotal,
      productiveTotal,
      encryptedTxCount: transactions.filter((t) => t.isEncrypted).length,
    };
  }, [transactions, pembiayaanList, ziswafList, orders, member.investasiMudharabah]);

  // Period multiplier for responsive interactive analytics
  const periodFactor = periodFilter === '2026_q1_q2' ? 0.94 : periodFilter === '2027_target' ? 1.08 : 1;

  const enrichedGoals = useMemo(() => {
    return SDG_GOALS_DATA.map((goal) => {
      let liveAddIdr = 0;
      if (goal.sdgNumber === 1) liveAddIdr = liveSessionContribution.ziswafTotal;
      if (goal.sdgNumber === 2) liveAddIdr = liveSessionContribution.salamFoodTotal;
      if (goal.sdgNumber === 8) liveAddIdr = liveSessionContribution.productiveTotal;

      const simulatedAddIdr = simulatedBoostMillion * 1000000;
      const boostPct = goal.id === selectedSdgId ? Math.round(simulatedBoostMillion / 10) : 0;

      const computedPct = Math.min(
        100,
        Math.round(goal.baseAchievementPct * periodFactor) + boostPct
      );
      const computedBeneficiaries = Math.round(
        goal.baseBeneficiaries * periodFactor + (goal.id === selectedSdgId ? simulatedBoostMillion * 0.4 : 0)
      );
      const computedFundIdr =
        Math.round(goal.baseFundIdr * periodFactor) +
        liveAddIdr +
        (goal.id === selectedSdgId ? simulatedAddIdr : 0);

      const computedTrend = goal.quarterlyTrend.map((pt, idx) => {
        if (idx === goal.quarterlyTrend.length - 1 && goal.id === selectedSdgId && boostPct > 0) {
          return {
            ...pt,
            realisasi: Math.min(100, Math.round(pt.realisasi * periodFactor) + boostPct),
            target: Math.min(100, Math.round(pt.target * periodFactor)),
          };
        }
        return {
          ...pt,
          realisasi: Math.min(100, Math.round(pt.realisasi * periodFactor)),
          target: Math.min(100, Math.round(pt.target * periodFactor)),
        };
      });

      return {
        ...goal,
        computedPct,
        computedBeneficiaries,
        computedFundIdr,
        computedTrend,
      };
    });
  }, [liveSessionContribution, periodFactor, simulatedBoostMillion, selectedSdgId]);

  const filteredGoals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedGoals.filter((g) => {
      const matchesGroup = focusGroup === 'all' || g.focusGroup === focusGroup;
      if (!matchesGroup) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.englishTitle.toLowerCase().includes(q) ||
        `sdg ${g.sdgNumber}`.includes(q) ||
        g.unTargetCode.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.programs.some(
          (p) =>
            p.programName.toLowerCase().includes(q) ||
            p.akadOrMechanism.toLowerCase().includes(q)
        )
      );
    });
  }, [enrichedGoals, focusGroup, searchQuery]);

  const activeGoal =
    filteredGoals.find((g) => g.id === selectedSdgId) ||
    filteredGoals[0] ||
    enrichedGoals[0];

  const aggregateStats = useMemo(() => {
    const avgAchievement = Math.round(
      enrichedGoals.reduce((acc, g) => acc + g.computedPct, 0) / enrichedGoals.length
    );
    const totalFund = enrichedGoals.reduce((acc, g) => acc + g.computedFundIdr, 0);
    const totalBeneficiaries = enrichedGoals.reduce((acc, g) => acc + g.computedBeneficiaries, 0);
    const totalPrograms = enrichedGoals.reduce((acc, g) => acc + g.programs.length, 0);
    return { avgAchievement, totalFund, totalBeneficiaries, totalPrograms };
  }, [enrichedGoals]);

  const handleExportSdgsCsv = () => {
    const headers = [
      'SDG_PBB',
      'Kode_Target_PBB',
      'Judul_SDG',
      'Capaian_Persen',
      'Penerima_Manfaat',
      'Dana_Tersalurkan_IDR',
      'Program_Koperasi_Terkait',
    ];
    const rows = enrichedGoals.map((g) => [
      `SDG ${g.sdgNumber}`,
      g.unTargetCode,
      `"${g.title} (${g.englishTitle})"`,
      `${g.computedPct}%`,
      g.computedBeneficiaries,
      g.computedFundIdr,
      `"${g.programs.map((p) => `${p.programName} [${p.akadOrMechanism}]`).join('; ')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Laporan_Pemetaan_SDGs_Koperasi_Islamicity_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccessMsg('Matriks kontribusi SDGs PBB berhasil diekspor ke format CSV.');
    setTimeout(() => setExportSuccessMsg(null), 3500);
  };

  const handleExportSdgsPdf = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const periodLabel =
      periodFilter === '2026_q1_q2'
        ? 'Kuartal I - II 2026'
        : periodFilter === '2027_target'
        ? 'Proyeksi Target 2027'
        : 'Tahun Berjalan 2026 (YTD)';

    // Header
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('LAPORAN KONTRIBUSI SUSTAINABLE DEVELOPMENT GOALS (SDGs) PBB', 14, 12);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text('KOPERASI SIMPAN PINJAM & PEMBIAYAAN SYARIAH (KSPPS) ISLAMICITY', 14, 19);
    doc.setFontSize(8);
    doc.text(`Periode Pelaporan: ${periodLabel}  |  Disusun oleh: ${member.name} (${member.memberNumber})`, 14, 25);

    // Summary strip
    let y = 38;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, y, 182, 20, 2, 2, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(`Rerata Capaian Target: ${aggregateStats.avgAchievement}%`, 18, y + 8);
    doc.text(`Total Program Terpetakan: ${aggregateStats.totalPrograms} Program`, 76, y + 8);
    doc.text(`Total Dana Dampak: Rp ${Math.round(aggregateStats.totalFund / 1000000).toLocaleString('id-ID')} Juta`, 134, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Akumulasi penerima manfaat lintas target SDGs: ${aggregateStats.totalBeneficiaries.toLocaleString('id-ID')} jiwa/unit usaha.`, 18, y + 15);

    // Table header
    y = 65;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('PEMETAAN KONTRIBUSI PROGRAM KOPERASI TERHADAP TARGET SDGs PBB', 14, y);

    y += 5;
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y, 182, 8, 'F');
    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);
    doc.text('TARGET SDG', 17, y + 5.5);
    doc.text('PROGRAM & AKAD SYARIAH UTAMA', 55, y + 5.5);
    doc.text('PENERIMA', 136, y + 5.5);
    doc.text('ALOKASI DANA', 156, y + 5.5);
    doc.text('CAPAIAN', 182, y + 5.5);

    y += 8;
    enrichedGoals.forEach((goal, idx) => {
      doc.setFillColor(idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 250);
      doc.rect(14, y, 182, 18, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.line(14, y + 18, 196, y + 18);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(`SDG ${goal.sdgNumber}: ${goal.title}`, 17, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(`${goal.unTargetCode} · ${goal.englishTitle}`, 17, y + 11.5);

      doc.setTextColor(30, 41, 59);
      doc.setFontSize(7.5);
      const prog1 = goal.programs[0]?.programName || '';
      const prog2 = goal.programs[1]?.programName || '';
      doc.text(prog1.length > 44 ? `${prog1.slice(0, 42)}...` : prog1, 55, y + 6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(prog2.length > 44 ? `${prog2.slice(0, 42)}...` : prog2, 55, y + 12.5);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text(`${goal.computedBeneficiaries}`, 138, y + 9.5);
      doc.text(`Rp ${Math.round(goal.computedFundIdr / 1000000)} Jt`, 156, y + 9.5);
      doc.setTextColor(5, 150, 105);
      doc.text(`${goal.computedPct}%`, 183, y + 9.5);

      y += 18;
    });

    y += 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Dicetak otomatis oleh Koperasi Islamicity Digital SuperApp pada ${new Date().toLocaleString('id-ID')} WIB.`,
      14,
      y
    );
    doc.text(
      `Terintegrasi dengan ${liveSessionContribution.encryptedTxCount} catatan transaksi ledger terenkripsi SHA-256.`,
      14,
      y + 5
    );

    doc.save(`Laporan_SDGs_Koperasi_Islamicity_${new Date().toISOString().slice(0, 10)}.pdf`);
    setExportSuccessMsg('Laporan Pemetaan SDGs PBB (PDF) berhasil diunduh.');
    setTimeout(() => setExportSuccessMsg(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              Kerangka Maqashid Syariah & Agenda PBB 2030
            </span>
            <span aria-hidden="true">·</span>
            <span>6 Target Utama SDGs Terintegrasi</span>
            <span aria-hidden="true">·</span>
            <span>Audit Transaksi Real-Time</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Laporan Pemetaan Kontribusi Sustainable Development Goals (SDGs)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Mengukur dampak langsung program Koperasi Islamicity terhadap pengentasan kemiskinan, ketahanan pangan bebas tengkulak, penciptaan lapangan kerja layak, literasi digital, dan kelembagaan syariah yang transparan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportSdgsCsv}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Ekspor CSV Matriks</span>
          </button>

          <button
            type="button"
            onClick={handleExportSdgsPdf}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Laporan SDGs (PDF)</span>
          </button>
        </div>
      </div>

      {/* Export Feedback Banner */}
      {exportSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{exportSuccessMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportSuccessMsg(null)}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* 4 Aggregate KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">
            Rerata Capaian Target SDGs
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {aggregateStats.avgAchievement}%
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Terverifikasi
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">
            Dana Dampak Tersalurkan
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              Rp {Math.round(aggregateStats.totalFund / 1000000).toLocaleString('id-ID')} Jt
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Bebas Riba</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">
            Total Penerima Manfaat
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {aggregateStats.totalBeneficiaries.toLocaleString('id-ID')}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Jiwa & Unit Usaha</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">
            Program & Jejak Audit Aktif
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {aggregateStats.totalPrograms}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Program · {liveSessionContribution.encryptedTxCount} Tx E2EE
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Filter, Period Selector & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Focus Group Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto">
          {[
            { id: 'all', label: 'Semua Target SDGs' },
            { id: 'poverty_food', label: 'Kemiskinan & Pangan' },
            { id: 'economy_work', label: 'Ekonomi & Pekerjaan' },
            { id: 'education_governance', label: 'Edukasi & Tata Kelola' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFocusGroup(tab.id as SdgFocusGroup)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                focusGroup === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Period & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <select
            aria-label="Periode Laporan SDGs"
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value as ReportPeriod)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="2026_q1_q2">Periode: Kuartal I–II 2026</option>
            <option value="2026_ytd">Periode: Tahun Berjalan 2026 (YTD)</option>
            <option value="2027_target">Periode: Proyeksi Target 2027</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari SDG, akad, atau program..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Main Split Interactive Mapping View */}
      {filteredGoals.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <Globe className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Tidak ada target SDGs yang cocok dengan pencarian
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Coba kata kunci lain seperti "Tanpa Kemiskinan", "Salam", "Pasar", atau atur ulang filter kategori.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFocusGroup('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Tampilkan Semua Target SDGs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Selectable SDGs Matrix List */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                Daftar Target SDGs PBB ({filteredGoals.length})
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                Pilih untuk inspeksi detail
              </span>
            </div>

            {filteredGoals.map((goal) => {
              const isSelected = activeGoal.id === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => {
                    setSelectedSdgId(goal.id);
                    setSimulatedBoostMillion(0);
                  }}
                  className={`w-full text-left p-4 sm:p-5 transition-colors cursor-pointer block ${
                    isSelected
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-bold ${goal.badgeClass}`}>
                          SDG {goal.sdgNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{goal.unTargetCode}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{goal.englishTitle}</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className={goal.badgeClass}>{getSdgIcon(goal.sdgNumber)}</span>
                        <span>{goal.title}</span>
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-base font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                        {goal.computedPct}%
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {goal.computedBeneficiaries} {goal.kpiUnitLabel}
                      </span>
                    </div>
                  </div>

                  {/* Clean Progress Bar */}
                  <div className="mt-3 w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${goal.barClass}`}
                      style={{ width: `${goal.computedPct}%` }}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{goal.programs.length} program koperasi terpetakan</span>
                    <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                      Rp {Math.round(goal.computedFundIdr / 1000000).toLocaleString('id-ID')} Jt
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Detailed Inspector & Impact Chart */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
            {/* Selected SDG Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className={`font-bold ${activeGoal.badgeClass}`}>
                    UN SDG {activeGoal.sdgNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeGoal.unTargetCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeGoal.englishTitle}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className={activeGoal.badgeClass}>{getSdgIcon(activeGoal.sdgNumber)}</span>
                  <span>{activeGoal.title}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeGoal.summary}
                </p>
              </div>

              <div className="sm:text-right shrink-0">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  Capaian Terukur
                </span>
                <span className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                  {activeGoal.computedPct}%
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 block font-mono tabular-nums">
                  {activeGoal.computedBeneficiaries} / {activeGoal.targetBeneficiaries} {activeGoal.kpiUnitLabel}
                </span>
              </div>
            </div>

            {/* Interactive Impact Simulator */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Simulasi Tambahan Alokasi Dana Program (Infaq / Pembiayaan)</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    +Rp {simulatedBoostMillion} Juta
                  </span>
                  {simulatedBoostMillion > 0 && (
                    <button
                      type="button"
                      onClick={() => setSimulatedBoostMillion(0)}
                      className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={simulatedBoostMillion}
                onChange={(e) => setSimulatedBoostMillion(Number(e.target.value))}
                aria-label="Simulasi tambahan alokasi dana dalam juta rupiah"
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Kondisi Aktual (Rp 0)</span>
                <span>
                  Proyeksi dampak: +{Math.round(simulatedBoostMillion * 0.4)} {activeGoal.kpiUnitLabel} · +{Math.round(simulatedBoostMillion / 10)}% capaian target
                </span>
                <span>+Rp 100 Jt</span>
              </div>
            </div>

            {/* Recharts Historical vs Target Chart */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Tren Realisasi vs Target Kuartalan SDG {activeGoal.sdgNumber}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeGoal.primaryMetricName}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                    Realisasi (%)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600 inline-block" />
                    Target (%)
                  </span>
                </div>
              </div>

              <div className="w-full h-52 pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activeGoal.computedTrend}
                    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    barGap={4}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.2)" />
                    <XAxis
                      dataKey="period"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      tickLine={false}
                      axisLine={{ stroke: 'rgba(148, 163, 184, 0.25)' }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      unit="%"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<SdgChartTooltip />} />
                    <Bar dataKey="realisasi" fill={activeGoal.accentHex} radius={[4, 4, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="target" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Mapped Koperasi Islamicity Programs Table */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Pemetaan Program Koperasi Islamicity pada SDG {activeGoal.sdgNumber}
              </h4>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {activeGoal.programs.map((prog, idx) => (
                  <div
                    key={idx}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {prog.akadOrMechanism}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {prog.beneficiaries} penerima · Rp {Math.round(prog.fundAllocatedIdr / 1000000)} Jt
                        </span>
                      </div>
                      <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                        {prog.programName}
                      </h5>
                      <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{prog.verifiedIndicator}</span>
                      </p>
                    </div>

                    {onNavigateTab && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab(prog.moduleTab)}
                        className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        <span>Buka {prog.moduleLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
