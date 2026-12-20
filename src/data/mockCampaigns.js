export const MOCK_CAMPAIGNS = [
  {
    id: 1,
    leader_id: 10,
    leader_name: "Dimas Wijaya",
    category_id: 1,
    category_name: "Pendidikan",
    title: "Pojok Baca Anak Pesisir",
    beneficiary_name: "SD Negeri 04 Muara Angke",
    location: "Jakarta Utara, DKI Jakarta",
    description:
      "Membangun pojok baca ramah anak dengan 600 buku cerita bergambar, rak kayu tahan lembap, dan sesi mendongeng mingguan bersama relawan pemuda setempat.",
    target_amount: 20000000,
    collected_amount: 14800000,
    leader_contact: "+62 812-3456-7890",
    group_link: "https://chat.whatsapp.com/AksiBacaAngke04",
    needs_mentoring: true,
    status: "active",
    image_url:
      "https://lh3.googleusercontent.com/aida/ALJJyrDYK_TuR4bnkW-t-IIPlS1aGO7pOK4Z6YNPPPxcWitdr3zECAxCvs2WJy-L9XU5ntLFWMq3Yle1xx7Jt7xc6EX_zAdxwo8ocOMDqG9Ylsmfupdz1QntbCVWHljK-g3qwrodGGor5C4F9sumCf2D5gYlAunvn9XlCxbhxqwlsZEhvqmi9_iFJ2-tWVyOpaHxfdzgf3HB_i99-mimPBOYLovSwzCWJizR1K1pc0wlF-K_w-4cm_AiaydFFhpD",
    non_monetary_summary: {
      goods: "180 Buku (Barang)",
      skill: "2 Desainer Rak (Keahlian)",
      labor: "9 Relawan (Tenaga)",
    },
    admin_review_note:
      "Dokumen izin sekolah dan RAB rak buku terverifikasi. Disarankan mengunggah foto pengiriman tahap pertama sebelum 30 Des.",
    admin_review_updated: "18 Des 2026",
  },
  {
    id: 2,
    leader_id: 11,
    leader_name: "Rina Kusuma",
    category_id: 2,
    category_name: "Lingkungan",
    title: "Sabuk Hijau Mangrove Timbulsloko",
    beneficiary_name: "Kelompok Nelayan Pesisir Demak",
    location: "Kab. Demak, Jawa Tengah",
    description:
      "Penanaman 3.500 bibit mangrove untuk menahan abrasi pesisir dan memulihkan ekosistem tambak warga.",
    target_amount: 20000000,
    collected_amount: 11600000,
    leader_contact: "+62 813-9000-1122",
    group_link: "https://chat.whatsapp.com/MangroveDemak",
    needs_mentoring: false,
    status: "active",
    image_url:
      "https://lh3.googleusercontent.com/aida/ALJJyrA9juXFAOU-dhDlD9pKxLCiJu6SMi6gBrpef9XDQjjMDx-5C7oyhULwCHe9CldzxCUlMlkb1e9mAveOHVjVxDOVxUmOoPHSH6f4zRbGo54rShjCE8WfJubCGV92rEcexXfAjpeIWpOZ3aMIXUyVb5Aa7oosr05Lto4iXVAiYbp2augvnmQfu6cZkb0rnutr290cqAUVpMqGzP3QXNF2L675mOI-NRwIj_As6-wVfBnXg2Vhv3prv9UQx-Hp",
    non_monetary_summary: {
      goods: "1.200 Bibit (Barang)",
      skill: "1 Ahli Konservasi (Keahlian)",
      labor: "14 Relawan (Tenaga)",
    },
    admin_review_note: "Rencana penanaman dan koordinasi desa telah disetujui.",
    admin_review_updated: "16 Des 2026",
  },
  {
    id: 3,
    leader_id: 12,
    leader_name: "Fajar Nugroho",
    category_id: 3,
    category_name: "Air Bersih",
    title: "Filter Air Bersih Dusun Krajan",
    beneficiary_name: "85 KK Dusun Krajan",
    location: "Gunungkidul, DI Yogyakarta",
    description:
      "Pemasangan unit filtrasi air komunal untuk memenuhi kebutuhan air layak konsumsi selama musim kemarau.",
    target_amount: 25000000,
    collected_amount: 21250000,
    leader_contact: "+62 856-7788-9900",
    group_link: "https://chat.whatsapp.com/AirKrajan",
    needs_mentoring: true,
    status: "active",
    image_url:
      "https://lh3.googleusercontent.com/aida/ALJJyrB7oD5aVfq6gbjITRuUfjn9vLQ0Xsd9NeUwYJa5KLZWDZmD-dKb_IKC4TFr3vjrhv4Tqu4vhq_dm2xj6aUhU8eD3PbPQra0NzknHAHyHSJUsfv0-gQG92i0te0eWbmaClhA-V_3jzF75Odn6pYyzXT-vG0XTQ1eirV9uerGGSw-s00bMY6NgXWaBes_XpiB4bKSqMh4KrYMuXCeNzm-ehJfU2lfYBF43VVUfoNGYddDmSQRv1VsDdKeGq3jBRHomA",
    non_monetary_summary: {
      goods: "4 Unit Filter (Barang)",
      skill: "2 Teknisi Sanitasi (Keahlian)",
      labor: "6 Relawan (Tenaga)",
    },
    admin_review_note: "Menunggu foto uji kualitas air tahap akhir.",
    admin_review_updated: "17 Des 2026",
  },
];

export const MOCK_CONTRIBUTIONS = [
  {
    id: 1,
    donor_name: "Nadia Kusuma",
    type: "money",
    amount: 750000,
    description: "Midtrans Snap (Lunas)",
    status: "verified",
    payment_status: "settlement",
  },
  {
    id: 2,
    donor_name: "Raka Pratama",
    type: "goods",
    amount: 45,
    description: "45 Buku Cerita Anak Bergambar",
    status: "verified",
  },
  {
    id: 3,
    donor_name: "Sinta Maharani",
    type: "labor",
    amount: 1,
    description: "Pendampingan Sesi Membaca (Sabtu)",
    status: "verified",
  },
];

export const MOCK_PROOFS = [
  {
    id: 1,
    image_url:
      "https://lh3.googleusercontent.com/aida/ALJJyrD5tJ8avB38IhkVAM3O4HDJHe-RZZWEdluiD5j3k5b47k2Jd34Z7V97BkkQTgCciI7CiKX2nwrgYk1toE8D3L594M1we_I-FXF5ScDLeIqyGp0NTmtTqOtxumffxlKxHGoYbXIez3SLrusHJWSn2L1i9wDM-dFqwvlLVVJjJy3tDHN7vnCFXg5kDM5T_pmw2XPGfUjfghS_-wBqPIMakQbiPJW2zZD8XVRiRa-zhPD8etJsfdlcVtfbJTn3kPk",
    caption: "Serah terima 120 buku tahap awal di ruang kelas SDN 04.",
    verified_by_leader: true,
  },
  {
    id: 2,
    image_url:
      "https://lh3.googleusercontent.com/aida/ALJJyrDmAIqiJxGTUqg5QvoHjlVWGtfBTKC9M5CHAxvXLZA3eE_6-P1AV-EWWuMo8a-D0hLkqSd71vw80IqFrMDbDoO-POrUAVPk0SMRQ2jmRboqtRALhYJgx5-GazmbbOAcUEjmTvm6uQ1MgJ9DFdzxX-_r0D_vjsLBsjz9TSg8xL-B9nlAO4kc_c9b5iaJvAK6N58pX6VdM3pyoP3qZmpQbpS6264r8JHDYqjoyFljfP5WssqTqEjoxhPCYtOPZg",
    caption: "Proses penyortiran dan pelabelan buku kloter kedua.",
    verified_by_leader: false,
  },
];

export const MOCK_MEMBER_REQUESTS = [
  {
    id: 101,
    full_name: "Bagus Setiawan",
    donation_plan: "Membantu distribusi logistik buku ke Muara Angke setiap Sabtu pagi.",
    status: "requested",
  },
  {
    id: 102,
    full_name: "Tari Wulandari",
    donation_plan: "Dokumentasi foto penyaluran dan katalogisasi buku anak.",
    status: "requested",
  },
];
