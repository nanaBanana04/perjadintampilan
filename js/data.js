// =============================================
// APP DATA - Mock data for SPK Perjalanan Dinas
// =============================================

window.ROLES = {
  ADMIN: 'Admin',
  PEGAWAI: 'Pegawai',
  SEKRETARIS: 'Sekretaris Dinas',
  KADIS: 'Kepala Dinas',
  BENDAHARA: 'Bendahara'
};

window.STATUS_COLORS = {
  'Draft': '#94A3B8',
  'Divalidasi': '#3B82F6',
  'Diproses': '#F59E0B',
  'Disetujui': '#10B981',
  'Ditolak': '#EF4444',
  'Selesai': '#8B5CF6'
};

window.C2_JABATAN = {
  'Kepala Dinas': 5,
  'Sekretaris Dinas': 4,
  'Kepala Bidang': 4,
  'Kepala Sub Bagian': 3,
  'Kepala Seksi': 3,
  'Analis': 3,
  'Staf Pelaksana': 2,
  'Pengadministrasi': 2,
  'Caraka': 1,
};

window.JABATAN_LIST = Object.keys(window.C2_JABATAN);

window.SAW_WEIGHTS = { C1: 0.30, C2: 0.25, C3: 0.15, C4: 0.15, C5: 0.15 };

window.getC4Scale = (km) => {
  if (km <= 25) return 1;
  if (km <= 100) return 2;
  if (km <= 300) return 3;
  if (km <= 500) return 4;
  return 5;
};

window.getC5Scale = (hari) => {
  if (hari >= 5) return 5;
  return Math.min(5, Math.max(1, hari));
};

// ---- Pegawai ----
window.AppPegawai = [
  { id: 1, nama: 'Drs. Ahmad Fauzi, M.Si', jabatan: 'Kepala Bidang', bidang: 'Perizinan Usaha', nip: '197603121998031005', c2: 4 },
  { id: 2, nama: 'Hj. Siti Rahmawati, S.E.', jabatan: 'Kepala Seksi', bidang: 'Pelayanan Terpadu', nip: '198205202006042012', c2: 3 },
  { id: 3, nama: 'Rudi Hartono, S.T.', jabatan: 'Analis', bidang: 'Teknis Perizinan', nip: '199001152015031003', c2: 3 },
  { id: 4, nama: 'Dewi Lestari, A.Md.', jabatan: 'Staf Pelaksana', bidang: 'Administrasi', nip: '199208102017042001', c2: 2 },
  { id: 5, nama: 'Bambang Sutrisno, S.H.', jabatan: 'Kepala Sub Bagian', bidang: 'Hukum & Pengaduan', nip: '198512282010011010', c2: 3 },
  { id: 6, nama: 'Nur Aini, S.Sos.', jabatan: 'Staf Pelaksana', bidang: 'Informasi & Data', nip: '199403252018042003', c2: 2 },
  { id: 7, nama: 'Hendri Saputra, S.IP.', jabatan: 'Analis', bidang: 'Non Perizinan', nip: '198907112014031007', c2: 3 },
  { id: 8, nama: 'Sri Wahyuni, S.E.', jabatan: 'Kepala Seksi', bidang: 'Penanaman Modal', nip: '197811202003122008', c2: 3 },
];

// ---- Pengajuan ----
window.AppPengajuan = [
  {
    id: 'PD-2025-001', pegawaiId: 1, namaPegawai: 'Drs. Ahmad Fauzi, M.Si & 1 lainnya', jabatan: 'Kepala Bidang',
    pegawaiList: [
      { id: 1, nama: 'Drs. Ahmad Fauzi, M.Si', jabatan: 'Kepala Bidang', c2: 4 },
      { id: 3, nama: 'Rudi Hartono, S.T.', jabatan: 'Analis', c2: 3 },
    ],
    tujuan: 'Jakarta', kegiatan: 'Rapat Koordinasi Nasional Pelayanan Perizinan Berusaha',
    tanggalBerangkat: '2025-05-12', tanggalKembali: '2025-05-14',
    jarak: 450, lama: 3, jumlahPeserta: 2, urgensi: 5,
    c1: 5, c2: 4, c3: 2, c4: 4, c5: 3,
    status: 'Disetujui', tanggalAjuan: '2025-04-20',
    dokumen: ['undangan_rakornas.pdf'], catatan: '',
    sawScore: null, rank: null
  },
  {
    id: 'PD-2025-002', pegawaiId: 2, namaPegawai: 'Hj. Siti Rahmawati, S.E. & 2 lainnya', jabatan: 'Kepala Seksi',
    pegawaiList: [
      { id: 2, nama: 'Hj. Siti Rahmawati, S.E.', jabatan: 'Kepala Seksi', c2: 3 },
      { id: 4, nama: 'Dewi Lestari, A.Md.', jabatan: 'Staf Pelaksana', c2: 2 },
      { id: 6, nama: 'Nur Aini, S.Sos.', jabatan: 'Staf Pelaksana', c2: 2 },
    ],
    tujuan: 'Palembang', kegiatan: 'Bimtek Sistem OSS-RBA',
    tanggalBerangkat: '2025-05-15', tanggalKembali: '2025-05-16',
    jarak: 78, lama: 2, jumlahPeserta: 3, urgensi: 4,
    c1: 4, c2: 3, c3: 3, c4: 2, c5: 2,
    status: 'Disetujui', tanggalAjuan: '2025-04-22',
    dokumen: ['undangan_bimtek_oss.pdf'], catatan: '',
    sawScore: null, rank: null
  },
  {
    id: 'PD-2025-003', pegawaiId: 3, namaPegawai: 'Rudi Hartono, S.T. & 1 lainnya', jabatan: 'Analis',
    pegawaiList: [
      { id: 3, nama: 'Rudi Hartono, S.T.', jabatan: 'Analis', c2: 3 },
      { id: 7, nama: 'Hendri Saputra, S.IP.', jabatan: 'Analis', c2: 3 },
    ],
    tujuan: 'Yogyakarta', kegiatan: 'Workshop Transformasi Digital Perizinan',
    tanggalBerangkat: '2025-05-20', tanggalKembali: '2025-05-23',
    jarak: 650, lama: 4, jumlahPeserta: 2, urgensi: 3,
    c1: 3, c2: 3, c3: 2, c4: 5, c5: 4,
    status: 'Diproses', tanggalAjuan: '2025-04-25',
    dokumen: ['undangan_workshop_digital.pdf'], catatan: '',
    sawScore: null, rank: null
  },
  {
    id: 'PD-2025-004', pegawaiId: 5, namaPegawai: 'Bambang Sutrisno, S.H.', jabatan: 'Kepala Sub Bagian',
    pegawaiList: [
      { id: 5, nama: 'Bambang Sutrisno, S.H.', jabatan: 'Kepala Sub Bagian', c2: 3 },
    ],
    tujuan: 'Palembang', kegiatan: 'Konsultasi Penyusunan Produk Hukum Daerah',
    tanggalBerangkat: '2025-05-18', tanggalKembali: '2025-05-18',
    jarak: 78, lama: 1, jumlahPeserta: 1, urgensi: 4,
    c1: 4, c2: 3, c3: 1, c4: 2, c5: 1,
    status: 'Divalidasi', tanggalAjuan: '2025-04-28',
    dokumen: ['surat_konsultasi.pdf'], catatan: '',
    sawScore: null, rank: null
  },
  {
    id: 'PD-2025-005', pegawaiId: 4, namaPegawai: 'Dewi Lestari, A.Md. & 3 lainnya', jabatan: 'Staf Pelaksana',
    pegawaiList: [
      { id: 4, nama: 'Dewi Lestari, A.Md.', jabatan: 'Staf Pelaksana', c2: 2 },
      { id: 6, nama: 'Nur Aini, S.Sos.', jabatan: 'Staf Pelaksana', c2: 2 },
      { id: 7, nama: 'Hendri Saputra, S.IP.', jabatan: 'Analis', c2: 3 },
      { id: 3, nama: 'Rudi Hartono, S.T.', jabatan: 'Analis', c2: 3 },
    ],
    tujuan: 'Palembang', kegiatan: 'Pelatihan Kearsipan Elektronik',
    tanggalBerangkat: '2025-05-22', tanggalKembali: '2025-05-23',
    jarak: 78, lama: 2, jumlahPeserta: 4, urgensi: 2,
    c1: 2, c2: 2, c3: 4, c4: 2, c5: 2,
    status: 'Draft', tanggalAjuan: '2025-04-30',
    dokumen: [], catatan: '',
    sawScore: null, rank: null
  },
  {
    id: 'PD-2025-006', pegawaiId: 7, namaPegawai: 'Hendri Saputra, S.IP. & 1 lainnya', jabatan: 'Analis',
    pegawaiList: [
      { id: 7, nama: 'Hendri Saputra, S.IP.', jabatan: 'Analis', c2: 3 },
      { id: 8, nama: 'Sri Wahyuni, S.E.', jabatan: 'Kepala Seksi', c2: 3 },
    ],
    tujuan: 'Bandung', kegiatan: 'Studi Banding Pengelolaan Data Investasi',
    tanggalBerangkat: '2025-05-25', tanggalKembali: '2025-05-27',
    jarak: 520, lama: 3, jumlahPeserta: 2, urgensi: 3,
    c1: 3, c2: 3, c3: 2, c4: 5, c5: 3,
    status: 'Divalidasi', tanggalAjuan: '2025-05-01',
    dokumen: ['surat_studibanding.pdf'], catatan: '',
    sawScore: null, rank: null
  },
  {
    id: 'PD-2025-007', pegawaiId: 8, namaPegawai: 'Sri Wahyuni, S.E. & 1 lainnya', jabatan: 'Kepala Seksi',
    pegawaiList: [
      { id: 8, nama: 'Sri Wahyuni, S.E.', jabatan: 'Kepala Seksi', c2: 3 },
      { id: 2, nama: 'Hj. Siti Rahmawati, S.E.', jabatan: 'Kepala Seksi', c2: 3 },
    ],
    tujuan: 'Jakarta', kegiatan: 'Koordinasi Program Pengembangan Iklim Investasi',
    tanggalBerangkat: '2025-06-02', tanggalKembali: '2025-06-04',
    jarak: 450, lama: 3, jumlahPeserta: 2, urgensi: 4,
    c1: 4, c2: 3, c3: 2, c4: 4, c5: 3,
    status: 'Draft', tanggalAjuan: '2025-05-02',
    dokumen: ['undangan_koordinasi.pdf'], catatan: '',
    sawScore: null, rank: null
  },
];

// ---- Laporan ----
window.AppLaporan = [
  {
    id: 'LPD-2025-001', pengajuanId: 'PD-2025-001',
    pegawaiId: 1, namaPegawai: 'Drs. Ahmad Fauzi, M.Si',
    kegiatan: 'Rapat Koordinasi Nasional Pelayanan Perizinan Berusaha',
    tanggalRealisasi: '2025-05-14',
    kegiatanDilakukan: 'Menghadiri rapat koordinasi nasional, diskusi panel perizinan berusaha, sesi tanya jawab dengan Kemenko Perekonomian.',
    hasilKegiatan: 'Diperoleh pemahaman baru terkait simplifikasi perizinan OSS-RBA. Akan disusun rekomendasi kebijakan untuk diterapkan di DPMPTSP Banyuasin.',
    dokumentasi: ['foto_rakornas_1.jpg', 'foto_rakornas_2.jpg'],
    status: 'Selesai'
  },
  {
    id: 'LPD-2025-002', pengajuanId: 'PD-2025-002',
    pegawaiId: 2, namaPegawai: 'Hj. Siti Rahmawati, S.E.',
    kegiatan: 'Bimtek Sistem OSS-RBA',
    tanggalRealisasi: '2025-05-16',
    kegiatanDilakukan: 'Mengikuti bimbingan teknis pengelolaan sistem OSS-RBA, praktik langsung modul perizinan.',
    hasilKegiatan: 'Peningkatan kompetensi teknis dalam pengoperasian sistem OSS-RBA. Siap untuk memberikan pelatihan kepada staf di bawah.',
    dokumentasi: ['sertifikat_bimtek.pdf'],
    status: 'Selesai'
  }
];

// ---- Notifikasi ----
window.AppNotif = [
  { id: 1, pesan: 'PD-2025-004 telah divalidasi oleh Sekretaris', waktu: '1 jam lalu', read: false },
  { id: 2, pesan: 'PD-2025-003 menunggu persetujuan Kepala Dinas', waktu: '3 jam lalu', read: false },
  { id: 3, pesan: 'LPD-2025-001 telah disubmit oleh Ahmad Fauzi', waktu: '1 hari lalu', read: true },
];

// ---- SAW Calculation ----
window.calculateSAW = function(pengajuanList) {
  const valid = pengajuanList.filter(p => ['Divalidasi','Diproses','Disetujui'].includes(p.status));
  if (valid.length === 0) return [];

  const maxC1 = Math.max(...valid.map(p => p.c1));
  const maxC2 = Math.max(...valid.map(p => p.c2));
  const maxC3 = Math.max(...valid.map(p => p.c3));
  const maxC4 = Math.max(...valid.map(p => p.c4));
  const maxC5 = Math.max(...valid.map(p => p.c5));

  const W = window.SAW_WEIGHTS;

  const results = valid.map(p => {
    const r1 = p.c1 / maxC1;
    const r2 = p.c2 / maxC2;
    const r3 = p.c3 / maxC3;
    const r4 = p.c4 / maxC4;
    const r5 = p.c5 / maxC5;
    const score = W.C1*r1 + W.C2*r2 + W.C3*r3 + W.C4*r4 + W.C5*r5;
    return {
      ...p,
      r1: r1.toFixed(4), r2: r2.toFixed(4), r3: r3.toFixed(4),
      r4: r4.toFixed(4), r5: r5.toFixed(4),
      sawScore: score.toFixed(4)
    };
  });

  results.sort((a, b) => parseFloat(b.sawScore) - parseFloat(a.sawScore));
  return results.map((r, i) => ({ ...r, rank: i + 1 }));
};
