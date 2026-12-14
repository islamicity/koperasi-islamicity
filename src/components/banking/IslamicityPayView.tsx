/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  QrCode,
  Coins,
  ShieldCheck,
  Gift,
  Store,
  Calculator,
  CheckCircle2,
  ZoomIn,
  X,
  ArrowUpRight,
  FileCheck2,
  Landmark,
  Clock,
  ArrowLeftRight
} from 'lucide-react';
import { MemberProfile, Transaction } from '../../types/koperasi';
import { ActiveTab } from '../Sidebar';

interface IslamicityPayViewProps {
  member: MemberProfile;
  transactions: Transaction[];
  onExecutePayTransaction: (payload: {
    title: string;
    description: string;
    amount: number;
    recipient: string;
    type: Transaction['type'];
    akad: Transaction['akad'];
  }) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

type PayRoleTab = 'payment_rail' | 'barter_muqayadhah' | 'amanah_gadai' | 'voucher_ecosystem' | 'ibo_network';
type ApplicantType = 'pegawai' | 'mikro';

const BROCHURE_IMG_SRC =
  '/assets/aistudio/IslamicityPay_photo_2026-12-06_09-05-59_4cf350cb.jpg';

const TENOR_OPTIONS = [12, 18, 24, 36, 48, 60] as const;

const BARTER_OFFER_ASSETS = [
  { id: 'beras', label: 'Beras Pandan Wangi Organik (Petani Cianjur)', unit: 'Kg', pricePerUnit: 14500 },
  { id: 'jagung', label: 'Jagung Hibrida Pipil Kering (Lumbung Tani)', unit: 'Kg', pricePerUnit: 7200 },
  { id: 'madu', label: 'Madu Hutan Murni Nusantara (UMKM Jamaah)', unit: 'Botol', pricePerUnit: 120000 },
  { id: 'jasa', label: 'Jasa Kemasan & Logistik Armada Berpendingin', unit: 'Paket', pricePerUnit: 250000 },
] as const;

const BARTER_TARGET_ITEMS = [
  { id: 'sembako_ibo', label: 'Paket Sembako Halal Mart IBO (Setara 200rb/paket)', unitPrice: 200000, partner: 'Halal Mart IBO Network' },
  { id: 'voucher_haji', label: 'Voucher Perdana Haji / Properti VH. 500.000', unitPrice: 500000, partner: 'global.voucher.islamicity.tv' },
  { id: 'pupuk_benih', label: 'Paket Pupuk Organik & Benih Unggul Lumbung', unitPrice: 350000, partner: 'Lumbung Pangan Desa Mandiri' },
  { id: 'simpanan_wajib', label: 'Kredit Pelunasan Simpanan Wajib & Mu’nah Amanah', unitPrice: 100000, partner: 'Kas BMT KSPPS Islamicity' },
] as const;

export const IslamicityPayView: React.FC<IslamicityPayViewProps> = ({
  member,
  transactions,
  onExecutePayTransaction,
  onNavigateTab,
}) => {
  const [activeTab, setActiveTab] = useState<PayRoleTab>('payment_rail');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Pegadaian Amanah Calculator State
  const [plafondMillion, setPlafondMillion] = useState<number>(50); // 5 Juta - 450 Juta
  const [tenorMonths, setTenorMonths] = useState<number>(24);
  const [applicantType, setApplicantType] = useState<ApplicantType>('pegawai');
  const [amanahSubmittedMsg, setAmanahSubmittedMsg] = useState<string | null>(null);

  // Quick IslamicityPay QRIS / Voucher Action State
  const [quickMerchant, setQuickMerchant] = useState('Halal Mart IBO · Sembako Berdaya');
  const [quickAmount, setQuickAmount] = useState('250000');
  const [claimedVoucher, setClaimedVoucher] = useState(false);
  const [paySuccessMsg, setPaySuccessMsg] = useState<string | null>(null);

  // Barter Muqayadhah Simulator State
  const [barterOfferId, setBarterOfferId] = useState<string>('beras');
  const [barterOfferQty, setBarterOfferQty] = useState<number>(35);
  const [barterTargetId, setBarterTargetId] = useState<string>('voucher_haji');
  const [barterSuccessMsg, setBarterSuccessMsg] = useState<string | null>(null);

  const barterCalc = useMemo(() => {
    const offerAsset =
      BARTER_OFFER_ASSETS.find((a) => a.id === barterOfferId) || BARTER_OFFER_ASSETS[0];
    const targetItem =
      BARTER_TARGET_ITEMS.find((t) => t.id === barterTargetId) || BARTER_TARGET_ITEMS[0];

    const offerValueIdr = Math.max(1, barterOfferQty) * offerAsset.pricePerUnit;
    const offerDirham = (offerValueIdr / 75000).toFixed(2);
    const targetUnits = Math.max(1, Math.floor(offerValueIdr / targetItem.unitPrice));
    const targetTotalIdr = targetUnits * targetItem.unitPrice;
    const balanceSurplusIdr = offerValueIdr - targetTotalIdr;

    return {
      offerAsset,
      targetItem,
      offerValueIdr,
      offerDirham,
      targetUnits,
      targetTotalIdr,
      balanceSurplusIdr,
    };
  }, [barterOfferId, barterOfferQty, barterTargetId]);

  const handleExecuteBarter = () => {
    onExecutePayTransaction({
      title: `Barter Muqayadhah: ${barterOfferQty} ${barterCalc.offerAsset.unit} ${barterCalc.offerAsset.label.split(' (')[0]}`,
      description: `Ditukar dengan ${barterCalc.targetUnits}x ${barterCalc.targetItem.label} (Selisih Rp ${barterCalc.balanceSurplusIdr.toLocaleString('id-ID')} masuk Wadiah)`,
      amount: barterCalc.offerValueIdr,
      recipient: barterCalc.targetItem.partner,
      type: 'BELANJA_PASAR',
      akad: 'Murabahah',
    });

    setBarterSuccessMsg(
      `Transaksi Barter Muqayadhah senilai Rp ${barterCalc.offerValueIdr.toLocaleString('id-ID')} (${barterCalc.offerDirham} Dirham) berhasil dicocokkan dan dicatat ke ledger koperasi.`
    );
    setTimeout(() => setBarterSuccessMsg(null), 5000);
  };

  // Pegadaian Amanah calculations (Fatwa DSN-MUI No. 68/DSN-MUI/III/2008, Mu'nah 0.8% x taksiran, DP 20%)
  const amanahCalc = useMemo(() => {
    const pinjamanIdr = plafondMillion * 1000000;
    const taksiranIdr = Math.round(pinjamanIdr / 0.8); // Pinjaman max 80% dengan uang muka mulai 20%
    const uangMukaMinIdr = Math.round(taksiranIdr * 0.2);
    const munahMonthlyIdr = Math.round(taksiranIdr * 0.008); // 0.8% x taksiran
    const pokokMonthlyIdr = Math.round(pinjamanIdr / tenorMonths);
    const totalMonthlyIdr = pokokMonthlyIdr + munahMonthlyIdr;

    return {
      pinjamanIdr,
      taksiranIdr,
      uangMukaMinIdr,
      munahMonthlyIdr,
      pokokMonthlyIdr,
      totalMonthlyIdr,
    };
  }, [plafondMillion, tenorMonths]);

  // Checklist Requirements matching Islamicity Pegadaian Syariah brochure
  const eligibilityList =
    applicantType === 'pegawai'
      ? [
          'Karyawan tetap dengan masa kerja minimal 2 tahun',
          'Usia minimal 21 tahun dan sisa masa kerja min. 1 tahun sebelum pensiun',
          'Usia saat jatuh tempo pembiayaan maksimal 70 tahun',
          'Kendaraan / agunan digunakan di wilayah domisili pemohon',
        ]
      : [
          'Memiliki usaha produktif yang sah dan berjalan minimal 1 tahun',
          'Usia saat jatuh tempo pembiayaan maksimal 70 tahun',
          'Kendaraan / agunan digunakan di wilayah usaha pemohon',
          'Memiliki tempat tinggal tetap yang dapat diverifikasi',
        ];

  const requiredDocs =
    applicantType === 'pegawai'
      ? [
          'Copy KTP & Kartu Keluarga (KK)',
          'Copy Name Tag Pegawai & SK Pengangkatan Tetap (Legalisir)',
          'Asli Slip Gaji + Legalisir 2 bulan terakhir',
          'Copy NPWP (khusus UP di atas Rp 50 Juta) & Rekening Listrik/PBB',
        ]
      : [
          'Copy KTP & Kartu Keluarga (KK)',
          'Copy Surat Keterangan Usaha (SKU / NIB UMKM)',
          'Copy NPWP (khusus UP di atas Rp 50 Juta)',
          'Copy Rekening Tagihan Telepon / Listrik / PBB terakhir',
        ];

  // Recent IslamicityPay transactions count
  const islamicityPayTxCount = transactions.filter(
    (t) => t.title.includes('IslamicityPay') || t.title.includes('Voucher') || t.title.includes('Amanah')
  ).length;

  const handleQuickPay = (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = parseInt(quickAmount.replace(/\D/g, ''), 10);
    if (!numericVal || numericVal <= 0) return;

    onExecutePayTransaction({
      title: `IslamicityPay QRIS: ${quickMerchant}`,
      description: 'Pembayaran digital syariah bebas riba via dompet Wadiah koperasi',
      amount: numericVal,
      recipient: quickMerchant,
      type: 'BELANJA_PASAR',
      akad: 'Murabahah',
    });

    setPaySuccessMsg(
      `Pembayaran IslamicityPay sebesar Rp ${numericVal.toLocaleString('id-ID')} ke ${quickMerchant} berhasil dicatat dengan enkripsi SHA-256.`
    );
    setTimeout(() => setPaySuccessMsg(null), 4000);
  };

  const handleClaimVoucherPerdana = () => {
    setClaimedVoucher(true);
    onExecutePayTransaction({
      title: 'Aktivasi Voucher Perdana VH. 500.000 (IslamicityPay)',
      description: 'Klaim Voucher Perdana Haji / Properti global.voucher.islamicity.tv',
      amount: 500000,
      recipient: 'Network.Islamicity.TV · Voucher Hub',
      type: 'BAGI_HASIL_SHU',
      akad: 'Qardh_Hasan',
    });
  };

  const handleSubmitAmanahSimulation = () => {
    onExecutePayTransaction({
      title: `Pengajuan Pembiayaan Amanah Syariah (Rp ${plafondMillion} Juta)`,
      description: `Tenor ${tenorMonths} bulan · Pemohon ${applicantType === 'pegawai' ? 'Pegawai Tetap' : 'Pengusaha Mikro'} · Fatwa DSN-MUI 68`,
      amount: amanahCalc.pinjamanIdr,
      recipient: 'Islamicity Pegadaian Syariah · Unit Amanah',
      type: 'PEMBIAYAAN_SALAM',
      akad: 'Murabahah',
    });

    setAmanahSubmittedMsg(
      `Pengajuan simulasi Pembiayaan Amanah Rp ${plafondMillion} Juta (${tenorMonths} bulan) dikirim ke tahap Analisis Verifikasi Dokumen (estimasi pencairan 3 hari kerja).`
    );
    setTimeout(() => setAmanahSubmittedMsg(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" />
              Rel Pembayaran & Pembiayaan Syariah Terpadu
            </span>
            <span aria-hidden="true">·</span>
            <span>Fatwa DSN-MUI No. 68/DSN-MUI/III/2008</span>
            <span aria-hidden="true">·</span>
            <span>Standar Nilai 10 Dirham = 29,75 gr</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Peranan IslamicityPay dalam Koperasi Islamicity Digital SuperApp
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            IslamicityPay menjadi tulang punggung transaksi cerdas bebas riba yang menyatukan dompet anggota koperasi, gerbang QRIS jaringan distributor halal (IBO), sistem Voucher Perdana Haji & Properti (<span className="font-mono text-xs">global.voucher.islamicity.tv</span>), serta layanan Pembiayaan Amanah Syariah (Rp 5 Juta – 450 Juta).
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shrink-0 min-w-[230px]">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">
            Saldo Aktif Dompet Wadiah
          </span>
          <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums block mt-0.5">
            Rp {member.simpananSukarelaWadiah.toLocaleString('id-ID')}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-mono tabular-nums">
            Setara {Math.floor(member.simpananSukarelaWadiah / 75000)} Dirham · {islamicityPayTxCount} Tx Pay
          </span>
        </div>
      </div>

      {/* 5 Strategic Roles of IslamicityPay Switcher */}
      <div className="p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5">
          {[
            {
              id: 'payment_rail' as const,
              title: '1. Rel QRIS & Dirham',
              desc: 'Transaksi cepat bebas riba',
              icon: <QrCode className="w-4 h-4" />,
            },
            {
              id: 'barter_muqayadhah' as const,
              title: '2. Sistem Barter Cerdas',
              desc: 'Muqayadhah komoditas & jasa',
              icon: <ArrowLeftRight className="w-4 h-4" />,
            },
            {
              id: 'amanah_gadai' as const,
              title: '3. Pegadaian Amanah',
              desc: 'Pembiayaan 5 Jt – 450 Jt',
              icon: <Calculator className="w-4 h-4" />,
            },
            {
              id: 'voucher_ecosystem' as const,
              title: '4. Voucher Haji/Prop',
              desc: 'VH 500rb – 200 Jt terpadu',
              icon: <Gift className="w-4 h-4" />,
            },
            {
              id: 'ibo_network' as const,
              title: '5. Jaringan Agen IBO',
              desc: 'Halal Mart bebas tengkulak',
              icon: <Store className="w-4 h-4" />,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`p-3 rounded-xl text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`mt-0.5 shrink-0 ${isActive ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {tab.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{tab.title}</div>
                  <div className={`text-[11px] truncate ${isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {tab.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace: Left Brochure Visual + Right Interactive Role Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Brochure Attachment & Ecosystem Directory */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Cetak Biru Ekosistem IslamicityPay
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Referensi resmi IBO, Voucher & Pegadaian Amanah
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
            className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-zoom-in group"
          >
            {!imgError ? (
              <img
                src={BROCHURE_IMG_SRC}
                alt="Ekosistem IslamicityPay: IBO Network, Voucher Haji/Properti, 10 Dirham, dan Model Bisnis Pegadaian Amanah Syariah"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
            ) : (
              <div className="p-8 text-center space-y-2">
                <Landmark className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Ekosistem IslamicityPay & Pegadaian Amanah
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  duit.islamicity.tv · global.voucher.islamicity.tv
                </p>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Portal Layanan Pembiayaan:</span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                duit.islamicity.tv
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Portal Voucher Global:</span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                global.voucher.islamicity.tv
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Jaringan Layanan:</span>
              <span className="font-mono tabular-nums font-semibold">4.600+ Outlet Rekanan</span>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Workspace Based on Active Role Tab */}
        <div className="lg:col-span-8 space-y-6">
          {activeTab === 'payment_rail' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
              <div className="space-y-1.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Peran 01 · Gerbang Pembayaran Inti SuperApp
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Wadiah + QRIS Syariah + Referensi Dirham</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Pembayaran Cerdas Bebas Riba & Perputaran Kas Internal Koperasi
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  IslamicityPay menghubungkan simpanan Wadiah anggota secara instan ke merchant Halal Mart, petani mitra Pasar Tani, dan setoran simpanan wajib—sehingga perputaran uang tetap berada di dalam ekosistem umat dan memperbesar SHU anggota.
                </p>
              </div>

              {/* 3 Key Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>0% Riba & Biaya Tersembunyi</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Pembayaran berlandaskan akad Murabahah & Wadiah yang diaudit SHA-256 dan E2EE.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Standar Nilai 10 Dirham</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Referensi lindung nilai syariah berbasis 10 Dirham perak murni (29,75 gram) untuk menjaga daya beli anggota.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Pendorong Poin & SHU</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Setiap transaksi belanja via IslamicityPay otomatis menambah porsi Jasa Usaha SHU tahunan anggota.
                  </p>
                </div>
              </div>

              {/* Interactive Quick IslamicityPay Simulation */}
              <form
                onSubmit={handleQuickPay}
                className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Simulasi Transaksi QRIS IslamicityPay Real-Time
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Uji coba pembayaran ke merchant mitra Halal Mart / Lumbung Pangan langsung ke buku kas koperasi
                    </p>
                  </div>
                  <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                    Otorisasi E2EE Aktif
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                      Merchant / Tujuan Pembayaran
                    </label>
                    <select
                      value={quickMerchant}
                      onChange={(e) => setQuickMerchant(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="Halal Mart IBO · Sembako Berdaya">Halal Mart IBO · Sembako Berdaya</option>
                      <option value="Lumbung Beras Pandan Wangi Cipanas">Lumbung Beras Pandan Wangi Cipanas</option>
                      <option value="Islamicity Leadership Center · Paket Pelatihan">Islamicity Leadership Center · Pelatihan</option>
                      <option value="Baitul Maal · Cicilan Pembiayaan Amanah">Baitul Maal · Cicilan Pembiayaan Amanah</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                      Nominal Pembayaran (Rp)
                    </label>
                    <input
                      type="number"
                      min={10000}
                      step={10000}
                      value={quickAmount}
                      onChange={(e) => setQuickAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {paySuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{paySuccessMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Potensi penambahan Poin Berdaya: <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-200">+{Math.floor((parseInt(quickAmount || '0', 10) || 0) / 10000)} poin</strong>
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Bayar via IslamicityPay</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'amanah_gadai' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
              <div className="space-y-1.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Peran 02 · Model Bisnis Pegadaian Amanah Syariah
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Plafond Rp 5 Juta – 450 Juta</span>
                  <span aria-hidden="true">·</span>
                  <span>Estimasi Pencairan 3 Hari</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Simulasi Pembiayaan Amanah & Persyaratan Pegawai / Pengusaha Mikro
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Memberikan akses modal usaha dan kepemilikan kendaraan/aset syariah dengan uang muka mulai 20%, biaya pengelolaan (Mu’nah) transparan 0,8% × taksiran, dan tenor fleksibel hingga 60 bulan.
                </p>
              </div>

              {/* 4-Step Amanah Process Flow */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                {[
                  { step: '01', title: 'Pengajuan Amanah', desc: 'Nasabah memilih plafond & tenor' },
                  { step: '02', title: 'Analisis Lapangan', desc: 'Verifikasi dokumen, domisili & usaha' },
                  { step: '03', title: 'Persetujuan Deputi', desc: 'Approval komite bisnis syariah' },
                  { step: '04', title: 'Pencairan Dana', desc: 'Cair di outlet rekanan (±3 hari)' },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80"
                  >
                    <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      Tahap {s.step}
                    </span>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{s.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{s.desc}</div>
                  </div>
                ))}
              </div>

              {/* Interactive Amanah Calculator */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <span className="text-slate-700 dark:text-slate-200">Plafond Pembiayaan:</span>
                        <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-bold">
                          Rp {plafondMillion} Juta
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={450}
                        step={5}
                        value={plafondMillion}
                        onChange={(e) => setPlafondMillion(Number(e.target.value))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                      <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                        <span>Rp 5 Jt</span>
                        <span>Rp 200 Jt (VH)</span>
                        <span>Rp 450 Jt</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block mb-1.5">
                        Pilih Tenor Angsuran (Bulan):
                      </span>
                      <div className="grid grid-cols-6 gap-1.5">
                        {TENOR_OPTIONS.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTenorMonths(t)}
                            className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                              tenorMonths === t
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Calculation Result Box */}
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Estimasi Nilai Taksiran Agunan:</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        Rp {amanahCalc.taksiranIdr.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Uang Muka Minimal (20%):</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        Rp {amanahCalc.uangMukaMinIdr.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Mu’nah Pengelolaan (0,8% × Taksiran):</span>
                      <span className="font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                        Rp {amanahCalc.munahMonthlyIdr.toLocaleString('id-ID')} / bln
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-baseline">
                      <span className="font-bold text-slate-800 dark:text-slate-100">Total Angsuran / Bulan:</span>
                      <span className="text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        Rp {amanahCalc.totalMonthlyIdr.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Applicant Type & Requirements */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Persyaratan & Dokumen Sesuai Profil Pemohon
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs">
                      <button
                        type="button"
                        onClick={() => setApplicantType('pegawai')}
                        className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                          applicantType === 'pegawai'
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Pegawai Tetap
                      </button>
                      <button
                        type="button"
                        onClick={() => setApplicantType('mikro')}
                        className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                          applicantType === 'mikro'
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Pengusaha Mikro
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <span className="font-bold text-slate-700 dark:text-slate-200 block">
                        Kriteria Persyaratan:
                      </span>
                      {eligibilityList.map((req, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{req}</span>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <span className="font-bold text-slate-700 dark:text-slate-200 block">
                        Kelengkapan Dokumen:
                      </span>
                      {requiredDocs.map((doc, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{doc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {amanahSubmittedMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{amanahSubmittedMsg}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSubmitAmanahSimulation}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Ajukan Simulasi Pembiayaan Amanah
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'voucher_ecosystem' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="space-y-1.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Peran 03 · Ekosistem Voucher Haji, Umroh & Properti Syariah
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">global.voucher.islamicity.tv</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Integrasi Voucher Perdana VH. 500.000 hingga Pinjaman Voucher Haji 200 Juta
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  IslamicityPay mengelola penerbitan, validasi, dan pencairan voucher anggota koperasi—mulai dari Voucher Perdana Rp 500.000 bagi pendaftar koperasi baru hingga program Pinjaman Voucher Haji (VH 50 Juta – 200 Juta) dan subsidi properti syariah.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      VH. 500.000 · Voucher Perdana Anggota
                    </span>
                    <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                      {claimedVoucher ? 'Sudah Aktif' : 'Siap Diklaim'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Diberikan kepada anggota aktif dan donatur infaq koperasi sebagai subsidi potongan biaya manasik haji/umroh atau kavling properti syariah rekanan Islamicity.
                  </p>
                  <button
                    type="button"
                    disabled={claimedVoucher}
                    onClick={handleClaimVoucherPerdana}
                    className="w-full py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {claimedVoucher ? 'Voucher VH. 500.000 Terverifikasi di Ledger' : 'Aktifkan Voucher Perdana VH. 500.000'}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Program Halal Delivery · Pinjaman Voucher Haji
                    </span>
                    <span className="font-mono text-amber-600 dark:text-amber-400 font-semibold">
                      VH 50 Jt – 200 Jt
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Skema pembiayaan syariah khusus untuk mempermudah jamaah anggota koperasi melunasi porsi haji/umroh maupun proyek properti melalui mekanisme agunan amanah dan angsuran tanpa bunga.
                  </p>
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('masjid')}
                      className="w-full py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Lihat Infaq & Voucher di Koperasi Masjid</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ibo_network' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="space-y-1.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Peran 04 · Jaringan Agen Distributor Halal (IBO & Halal Mart)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Global 313 Leadership Network</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Pemberdayaan Anggota sebagai Agen Distributor Produk Halal & Pangan Mandiri
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Melalui IBO (Islamicity Franchise Business Opportunity), anggota koperasi dapat berpartisipasi menjadi agen distributor pedagang halal terpadu. IslamicityPay mengotomatiskan pembayaran grosir antar-anggota, pelacakan stok, serta pembagian komisi syariah tanpa sistem rente.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Sinergi Pasar Bebas Tengkulak & Halal Mart
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Hasil panen petani anggota langsung disalurkan ke gerai Halal Mart anggota di perkotaan melalui pembiayaan Salam dan pembayaran instan IslamicityPay.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Kaderisasi Pengusaha & Pemimpin Global 313
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Anggota mendapat pembinaan di Islamicity Leadership Center dan berhak memperluas jaringan kemitraan usaha halal di tingkat masjid dan daerah.
                  </p>
                </div>
              </div>

              {onNavigateTab && (
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('marketplace')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Buka Pasar Bebas Tengkulak</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('mentoring')}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Konsultasi Mentor Bisnis IBO</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'barter_muqayadhah' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
              <div className="space-y-1.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Peran 02 · Sistem Barter Syariah (Akad Ba’i Al-Muqayadhah)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Valuasi Adil Standar 10 Dirham = 29,75 gr Perak</span>
                  <span aria-hidden="true">·</span>
                  <span>Likuiditas Tanpa Utang Riba</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Peranan Sistem Barter Cerdas IslamicityPay dalam Pemberdayaan Koperasi
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Sistem barter digital IslamicityPay (<em>Muqayadhah</em>) memungkinkan petani, produsen UMKM, dan agen Halal Mart menukar hasil panen atau jasa riil dengan barang kebutuhan, sarana produksi, hingga Voucher Haji/Properti tanpa harus menunggu uang tunai cair—menghindarkan anggota dari jeratan rentenir maupun spekulasi harga.
                </p>
              </div>

              {/* 3 Strategic Barter Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Anti-Riba Fadhl & Gharar
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Pertukaran aset berbeda jenis ditaksir transparan menggunakan harga pasar adil koperasi dan acuan Dirham perak sehingga bebas ketidakpastian.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Penjaga Likuiditas Desa & UMKM
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Saat uang tunai terbatas, petani tetap bisa menukar gabah/hasil bumi dengan pupuk, sembako IBO, atau jasa logistik armada koperasi.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Konversi Surplus ke Voucher & SHU
                  </span>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Selisih lebih nilai barter otomatis dikreditkan ke dompet Wadiah atau dikonversi menjadi Voucher Perdana Haji & Properti (`VH. 500.000`).
                  </p>
                </div>
              </div>

              {/* Interactive Barter Muqayadhah Valuation & Settlement Engine */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Simulasi Pencocokan & Valuasi Barter Muqayadhah
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Hitung nilai tukar adil komoditas anggota terhadap barang/voucher di ekosistem Islamicity
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    1 Dirham = Rp 75.000
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                      Komoditas / Jasa Ditawarkan
                    </label>
                    <select
                      value={barterOfferId}
                      onChange={(e) => setBarterOfferId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    >
                      {BARTER_OFFER_ASSETS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                      Kuantitas ({barterCalc.offerAsset.unit})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={barterOfferQty}
                      onChange={(e) => setBarterOfferQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block mb-1">
                      Target Penukaran Ekosistem
                    </label>
                    <select
                      value={barterTargetId}
                      onChange={(e) => setBarterTargetId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    >
                      {BARTER_TARGET_ITEMS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live Barter Valuation Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Nilai Taksiran Aset Anda</span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      Rp {barterCalc.offerValueIdr.toLocaleString('id-ID')}
                    </span>
                    <span className="block text-[11px] font-mono text-amber-600 dark:text-amber-400">
                      ≈ {barterCalc.offerDirham} Dirham
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Hak Penukaran Diterima</span>
                    <span className="text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      {barterCalc.targetUnits}× Paket/Unit
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {barterCalc.targetItem.partner}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">Selisih Masuk Dompet Wadiah</span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      Rp {Math.max(0, barterCalc.balanceSurplusIdr).toLocaleString('id-ID')}
                    </span>
                    <span className="block text-[11px] text-emerald-600 dark:text-emerald-400">
                      {barterCalc.balanceSurplusIdr >= 0
                        ? 'Lunas tanpa utang'
                        : 'Top-up otomatis dari Wadiah'}
                    </span>
                  </div>
                </div>

                {/* Quick Pre-matched Cooperative Barter Presets */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Contoh Barter Cepat:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setBarterOfferId('beras');
                      setBarterOfferQty(35);
                      setBarterTargetId('voucher_haji');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    35 Kg Beras → Voucher Haji VH.500k
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBarterOfferId('madu');
                      setBarterOfferQty(4);
                      setBarterTargetId('sembako_ibo');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    4 Botol Madu → Paket Sembako IBO
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBarterOfferId('jagung');
                      setBarterOfferQty(50);
                      setBarterTargetId('pupuk_benih');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    50 Kg Jagung → Pupuk & Benih
                  </button>
                </div>

                {barterSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{barterSuccessMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Status Syariah: <strong className="text-emerald-700 dark:text-emerald-400">Akad Muqayadhah Sah · Bebas Riba Fadhl</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleExecuteBarter}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    <span>Eksekusi Barter Muqayadhah</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal for Full Brochure Inspection */}
      {isLightboxOpen && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col"
          >
            <div className="flex items-center justify-between pb-2.5 px-1">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                Ekosistem IslamicityPay · IBO Network, Voucher & Pegadaian Amanah Syariah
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
                src={BROCHURE_IMG_SRC}
                alt="Ekosistem IslamicityPay Lengkap"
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
