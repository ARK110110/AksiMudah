"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import SidebarDrawer from "../components/SidebarDrawer";
import Footer from "../components/Footer";
import CampaignDetailDrawer from "../components/CampaignDetailDrawer";
import CreateCampaignModal from "../components/CreateCampaignModal";
import FastDonateWizard from "../components/FastDonateWizard";
import Toast from "../components/Toast";
import {
  authApi,
  campaignsApi,
  categoriesApi,
  contributionsApi,
  membershipsApi,
  proofsApi,
  qualificationsApi,
  reviewsApi,
  uploadsApi,
} from "../services/aksimudahApi";
import { uploadCampaignCover } from "../services/cloudinary";
import { getStoredToken, setStoredToken } from "../services/apiClient";
import {
  normalizeCampaign,
  normalizeContribution,
  normalizeProof,
  normalizeQualification,
  normalizeReview,
  normalizeUserProfile,
} from "/src/utils/adapters.js";

export const GUEST_VIEWER = {
  id: null,
  userId: null,
  role: "guest",
  full_name: "Tamu Publik",
  initials: "TP",
  email: null,
  phone: null,
  birth_date: null,
  age: null,
  age_tier: null,
  label: "Tamu Publik",
};

const ALL_CAMPAIGN_STATUSES = [
  "active",
  "pending_approval",
  "needs_revision",
  "completed",
  "rejected",
  "inactive",
];

function mergeById(existing, incoming) {
  const map = new Map();
  for (const item of existing) map.set(item.id, item);
  for (const item of incoming) map.set(item.id, item);
  return Array.from(map.values());
}

const AksiMudahContext = createContext(null);

export function useAksiMudah() {
  const ctx = useContext(AksiMudahContext);
  if (!ctx) {
    throw new Error("useAksiMudah must be used inside AksiMudahProvider");
  }
  return ctx;
}

export default function AksiMudahProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [token, setToken] = useState(null);
  const [viewer, setViewer] = useState(GUEST_VIEWER);
  const [categories, setCategories] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [proofs, setProofs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [qualifications, setQualifications] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [fastDonateOpen, setFastDonateOpen] = useState(false);
  const [fastDonateCampaign, setFastDonateCampaign] = useState(null);
  const [fastDonateKey, setFastDonateKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [totalCampaignCount, setTotalCampaignCount] = useState(0);

  const notify = useCallback((msg) => {
    setNotice({ id: Date.now(), message: msg });
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const refreshPublicData = useCallback(async (authToken = null) => {
    campaignsApi
      .stats()
      .then((res) => setTotalCampaignCount(res?.data?.total ?? 0))
      .catch(() => {});

    const [catRes, ...campaignResults] = await Promise.allSettled([
      categoriesApi.list(),
      ...ALL_CAMPAIGN_STATUSES.map((status) => campaignsApi.list({ status }, authToken)),
    ]);

    if (catRes.status === "fulfilled") {
      const list = Array.isArray(catRes.value?.data) ? catRes.value.data : [];
      setCategories([...list].sort((a, b) => a.name.localeCompare(b.name, "id")));
    }

    const mergedCampaigns = [];
    for (const res of campaignResults) {
      if (res.status === "fulfilled" && Array.isArray(res.value?.data)) {
        for (const item of res.value.data) {
          mergedCampaigns.push(normalizeCampaign(item));
        }
      }
    }
    const deduped = mergeById([], mergedCampaigns).sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
    setCampaigns(deduped);

    const activeSample = deduped.filter((c) => c.status === "active").slice(0, 4);
    if (activeSample.length > 0) {
      const proofResults = await Promise.allSettled(
        activeSample.map((c) => proofsApi.list(c.id, authToken))
      );
      const collectedProofs = [];
      for (const pRes of proofResults) {
        if (pRes.status === "fulfilled" && Array.isArray(pRes.value?.data)) {
          for (const p of pRes.value.data) {
            collectedProofs.push(normalizeProof(p));
          }
        }
      }
      if (collectedProofs.length > 0) {
        setProofs((prev) => mergeById(prev, collectedProofs));
      }
    }
  }, []);

  const refreshPrivateData = useCallback(async (userProfile, authToken) => {
    if (!authToken || !userProfile || userProfile.role === "guest") return;

    const [memRes, qualRes] = await Promise.allSettled([
      membershipsApi.myMemberships(authToken),
      userProfile.role === "admin"
        ? qualificationsApi.list(undefined, authToken)
        : qualificationsApi.me(authToken),
    ]);

    if (memRes.status === "fulfilled" && Array.isArray(memRes.value?.data)) {
      const myRows = memRes.value.data.map((m) => ({
        ...m,
        user_id: userProfile.userId,
        applicant_name: userProfile.full_name,
        email: userProfile.email,
        phone: userProfile.phone,
      }));
      setMemberships((prev) => {
        const others = prev.filter((m) => m.user_id !== userProfile.userId);
        return mergeById(others, myRows);
      });
    }

    if (qualRes.status === "fulfilled" && Array.isArray(qualRes.value?.data)) {
      setQualifications(qualRes.value.data.map(normalizeQualification));
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      setLoadingAuth(true);
      setLoadingData(true);
      try {
        const stored = getStoredToken();
        let currentUser = GUEST_VIEWER;
        let activeToken = null;

        if (stored) {
          try {
            const meRes = await authApi.me(stored);
            const normalized = normalizeUserProfile(meRes?.data || meRes);
            if (normalized) {
              currentUser = normalized;
              activeToken = stored;
            }
          } catch {
            setStoredToken(null);
          }
        }

        if (!active) return;
        setToken(activeToken);
        setViewer(currentUser);
        setLoadingAuth(false);

        await refreshPublicData(activeToken);
        if (activeToken && currentUser.role !== "guest") {
          await refreshPrivateData(currentUser, activeToken);
        }
      } catch (err) {
        if (active) {
          notify(
            err?.message || "Tidak dapat terhubung ke server backend. Pastikan API berjalan."
          );
        }
      } finally {
        if (active) {
          setLoadingAuth(false);
          setLoadingData(false);
        }
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [refreshPublicData, refreshPrivateData, notify]);

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === selectedCampaignId) || null,
    [campaigns, selectedCampaignId]
  );
  const selectedLeaderId = selectedCampaign?.leader_id ?? null;

  useEffect(() => {
    if (!selectedCampaignId) return;
    let active = true;

    async function loadDetails() {
      const isOwnerOrAdmin =
        viewer?.role === "admin" ||
        (viewer?.userId && selectedLeaderId && Number(viewer.userId) === Number(selectedLeaderId));

      const requests = [
        campaignsApi.getById(selectedCampaignId, token),
        contributionsApi.list(selectedCampaignId, token),
        proofsApi.list(selectedCampaignId, token),
      ];
      if (token && isOwnerOrAdmin) {
        requests.push(membershipsApi.listByCampaign(selectedCampaignId, token));
        requests.push(reviewsApi.list(selectedCampaignId, token));
      }

      const [campRes, contribRes, proofRes, memRes, revRes] = await Promise.allSettled(requests);

      if (!active) return;

      if (campRes.status === "fulfilled" && campRes.value?.data) {
        const freshCamp = normalizeCampaign(campRes.value.data);
        setCampaigns((prev) =>
          prev.some((c) => c.id === freshCamp.id)
            ? prev.map((c) => (c.id === freshCamp.id ? { ...c, ...freshCamp } : c))
            : [freshCamp, ...prev]
        );
      }

      if (contribRes.status === "fulfilled" && Array.isArray(contribRes.value?.data)) {
        const incoming = contribRes.value.data.map(normalizeContribution);
        setContributions((prev) => [
          ...incoming,
          ...prev.filter((c) => c.campaign_id !== selectedCampaignId),
        ]);
      }

      if (proofRes.status === "fulfilled" && Array.isArray(proofRes.value?.data)) {
        const incoming = proofRes.value.data.map(normalizeProof);
        setProofs((prev) => [
          ...incoming,
          ...prev.filter((p) => p.campaign_id !== selectedCampaignId),
        ]);
      }

      if (memRes?.status === "fulfilled" && Array.isArray(memRes.value?.data)) {
        const incoming = memRes.value.data.map((m) => ({
          ...m,
          applicant_name: m.applicant_name || m.full_name || `User #${m.user_id}`,
        }));
        setMemberships((prev) => [
          ...incoming,
          ...prev.filter((m) => m.campaign_id !== selectedCampaignId),
        ]);
      }

      if (revRes?.status === "fulfilled" && Array.isArray(revRes.value?.data)) {
        const incoming = revRes.value.data.map(normalizeReview);
        setReviews((prev) => [
          ...incoming,
          ...prev.filter((r) => r.campaign_id !== selectedCampaignId),
        ]);
      }
    }

    loadDetails();
    return () => {
      active = false;
    };
  }, [selectedCampaignId, selectedLeaderId, token, viewer?.role, viewer?.userId]);

  const totalVerifiedFunds = useMemo(
    () =>
      campaigns.reduce(
        (sum, c) => sum + Number(c.live_collected_amount ?? c.collected_amount ?? 0),
        0
      ),
    [campaigns]
  );
  const totalMembersCount = useMemo(
    () => campaigns.reduce((sum, c) => sum + Number(c.members_count || 0), 0),
    [campaigns]
  );
  const pendingModerationCount = useMemo(
    () =>
      campaigns.filter(
        (c) =>
          c.status === "pending_approval" &&
          (viewer?.role === "admin" || Number(c.leader_id) === Number(viewer?.userId))
      ).length +
      (viewer?.role === "admin"
        ? qualifications.filter((q) => q.status === "pending").length
        : 0),
    [campaigns, qualifications, viewer]
  );

  function openFastDonate(campaign = null) {
    setFastDonateCampaign(campaign);
    setFastDonateKey((k) => k + 1);
    setFastDonateOpen(true);
  }

  function handleCreateAction() {
    if (viewer?.role === "team_leader") {
      setCreateOpen(true);
      return;
    }
    if (viewer?.role === "admin") {
      notify("Pembuatan kampanye hanya tersedia untuk akun team_leader.");
      return;
    }
    router.push("/qualification");
    notify("Ajukan diri sebagai Leader terlebih dahulu untuk membuat kampanye.");
  }

  async function handleAuthSuccess({ token: newToken, user }) {
    const normalized = normalizeUserProfile(user);
    if (newToken) setStoredToken(newToken);
    setToken(newToken || null);
    setViewer(normalized || GUEST_VIEWER);
    if (newToken && normalized) {
      await Promise.all([
        refreshPublicData(newToken),
        refreshPrivateData(normalized, newToken),
      ]);
    }
    notify(`Selamat datang, ${normalized?.full_name || "Pengguna"}!`);
    router.push("/campaigns");
  }

  function handleLogout() {
    setStoredToken(null);
    setToken(null);
    setViewer(GUEST_VIEWER);
    setMemberships([]);
    setQualifications([]);
    notify("Anda telah keluar dari akun.");
    router.push("/");
  }

  async function handleUpdateProfile({ full_name, phone, avatar_url, birth_date }) {
    if (!token) throw new Error("Silakan masuk terlebih dahulu.");
    setSavingProfile(true);
    try {
      const payload = { full_name, phone };
      if (avatar_url !== undefined) payload.avatar_url = avatar_url;
      if (birth_date !== undefined) payload.birth_date = birth_date;
      const res = await saveWithUpload(avatar_url, () => authApi.updateMe(payload, token));
      const rawUpdated = res?.data?.user || res?.user || res?.data || res;
      const updated = normalizeUserProfile(rawUpdated);
      if (updated) {
        setViewer({
          ...updated,
          avatar_url: updated.avatar_url ?? (avatar_url || null),
        });
      }
      notify("Profil berhasil diperbarui.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(payload) {
    if (!token) throw new Error("Silakan masuk terlebih dahulu.");
    await authApi.changePassword(payload, token);
    notify("Password berhasil diubah.");
  }

  async function handleDeactivateCampaign(campaignId) {
    if (!token) throw new Error("Silakan masuk sebagai admin.");
    const res = await campaignsApi.deactivate(campaignId, token);
    const updated = normalizeCampaign(res?.data);
    setCampaigns((prev) =>
      prev.map((c) => (c.id === campaignId ? { ...c, ...updated } : c))
    );
    notify("Kampanye dinonaktifkan.");
  }

  // Buang gambar yang sudah terunggah bila penyimpanan gagal; error asli tetap diteruskan.
  async function saveWithUpload(url, save) {
    try {
      return await save();
    } catch (err) {
      if (url) await uploadsApi.discard(url, token).catch(() => {});
      throw err;
    }
  }

  async function handleCreateCampaign(payload) {
    if (!token) throw new Error("Silakan masuk terlebih dahulu.");
    const coverUrl = payload.cover_image_file
      ? await uploadCampaignCover(payload.cover_image_file, viewer.userId)
      : null;
    const res = await saveWithUpload(coverUrl, () => campaignsApi.create(
      {
        category_id: payload.category_id,
        title: payload.title,
        cover_image: coverUrl,
        beneficiary_name: payload.beneficiary_name,
        location: payload.location,
        description: payload.description,
        target_amount: payload.target_amount,
        leader_contact: payload.leader_contact,
        group_link: payload.group_link || null,
        allowed_goods_categories: payload.allowed_goods_categories,
        needs_mentoring: payload.needs_mentoring,
      },
      token
    ));
    setTotalCampaignCount((n) => n + 1);
    const created = normalizeCampaign({
      ...res?.data,
      leader_name: viewer.full_name,
      leader_initials: viewer.initials,
    });
    setCampaigns((prev) => [created, ...prev]);
    notify(`Kampanye "${created.title}" berhasil diajukan.`);
    router.push("/campaigns");
  }

  async function handleUpdateCampaign(campaignId, { cover_image_file, ...patch }) {
    if (!token) throw new Error("Silakan masuk terlebih dahulu.");
    if (cover_image_file) {
      patch.cover_image = await uploadCampaignCover(cover_image_file, viewer.userId);
    }
    const res = await saveWithUpload(cover_image_file ? patch.cover_image : null, () =>
      campaignsApi.update(campaignId, patch, token)
    );
    const updated = normalizeCampaign(res?.data);
    setCampaigns((prev) =>
      prev.map((c) => (c.id === campaignId ? { ...c, ...updated } : c))
    );
    notify("Perubahan kampanye berhasil disimpan.");
  }

  async function handleResubmitCampaign(campaignId) {
    const res = await campaignsApi.resubmit(campaignId, token);
    const updated = normalizeCampaign(res?.data);
    setCampaigns((prev) =>
      prev.map((c) => (c.id === campaignId ? { ...c, ...updated } : c))
    );
    notify("Kampanye diajukan ulang.");
  }

  async function handleCompleteCampaign(campaignId) {
    if (!token) return;
    try {
      const res = await campaignsApi.complete(campaignId, token);
      const updated = normalizeCampaign(res?.data);
      setCampaigns((prev) =>
        prev.map((c) => (c.id === campaignId ? { ...c, ...updated } : c))
      );
      notify("Kampanye ditandai selesai.");
    } catch (err) {
      notify(err?.message || "Gagal menyelesaikan kampanye.");
    }
  }

  async function handleReviewCampaign(campaignId, decision, note) {
    if (!token) return;
    try {
      const res = await reviewsApi.create(
        campaignId,
        { status: decision, note: note?.trim() || null },
        token
      );
      const reviewRow = normalizeReview({
        ...res?.data,
        reviewer_name: `${viewer.full_name} (Admin)`,
      });
      setReviews((prev) => [reviewRow, ...prev]);

      const campRes = await campaignsApi.getById(campaignId, token);
      if (campRes?.data) {
        const fresh = normalizeCampaign(campRes.data);
        setCampaigns((prev) =>
          prev.map((c) => (c.id === campaignId ? { ...c, ...fresh } : c))
        );
      }
      notify(`Moderasi kampanye diperbarui (${decision}).`);
    } catch (err) {
      notify(err?.message || "Gagal memproses review kampanye.");
    }
  }

  async function handleJoinCampaign(campaignId, donationPlan) {
    if (!token) {
      router.push("/login");
      throw new Error("Masuk terlebih dahulu untuk bergabung ke tim kampanye.");
    }
    const res = await membershipsApi.requestJoin(campaignId, donationPlan, token);
    const created = {
      ...res?.data,
      user_id: viewer.userId,
      applicant_name: viewer.full_name,
      email: viewer.email,
      phone: viewer.phone,
    };
    setMemberships((prev) => [created, ...prev.filter((m) => m.id !== created.id)]);
    notify("Pengajuan bergabung berhasil dikirim.");
  }

  async function handleReviewMember(memberId, nextStatus) {
    if (!token || !selectedCampaignId) return;
    try {
      const res = await membershipsApi.updateStatus(
        selectedCampaignId,
        memberId,
        nextStatus,
        token
      );
      const updated = res?.data;
      setMemberships((prev) =>
        prev.map((m) =>
          m.id === memberId
            ? { ...m, status: updated?.status || nextStatus, approved_at: updated?.approved_at || m.approved_at }
            : m
        )
      );
      notify(`Status anggota diperbarui menjadi ${nextStatus}.`);
    } catch (err) {
      notify(err?.message || "Gagal memperbarui status anggota.");
    }
  }

  async function handleContributionSubmit(payload) {
    if (payload.mode !== "money" && !token) {
      router.push("/login");
      throw new Error("Silakan masuk terlebih dahulu untuk donasi barang, keahlian, atau tenaga.");
    }
    const res = await contributionsApi.create(
      payload.campaignId,
      {
        type: payload.mode === "money" ? "money" : payload.type,
        amount: Math.max(1, Math.round(Number(payload.amount || 1))),
        description: payload.notes || null,
        donor_name: payload.donorName || undefined,
        donor_email: payload.donorEmail || undefined,
        donor_phone: payload.donorPhone || undefined,
        is_anonymous: Boolean(payload.isAnonymous),
        file: payload.file || undefined,
        goods_category: payload.goodsCategory,
      },
      token
    );
    const created = normalizeContribution({
      ...res?.data?.contribution,
      donor_name: payload.isAnonymous ? "Anonim" : payload.donorName || viewer.full_name,
    });
    setContributions((prev) => [created, ...prev]);
    return res?.data;
  }

  async function handleSyncPayment(contribId, campaignId) {
    const list = await contributionsApi.list(campaignId, token);
    let row = list?.data?.find((c) => Number(c.id) === Number(contribId));

    if (row?.status !== "verified" && token) {
      const res = await contributionsApi.syncMidtrans(contribId, token);
      row = res?.data;
    }
    if (!row) return null;
    const fresh = normalizeContribution(row);

    setContributions((prev) =>
      prev.map((c) =>
        c.id === contribId ? { ...c, ...fresh, donor_name: c.donor_name } : c
      )
    );
    if (fresh.status === "verified") {
      const campRes = await campaignsApi.getById(campaignId, token);
      if (campRes?.data) {
        const freshCamp = normalizeCampaign(campRes.data);
        setCampaigns((prev) =>
          prev.map((c) => (c.id === freshCamp.id ? { ...c, ...freshCamp } : c))
        );
      }
    }
    return fresh;
  }

  async function handleVerifyContribution(contributionId) {
    if (!token) return;
    const target = contributions.find((c) => c.id === contributionId);
    const campaignId = target?.campaign_id || selectedCampaignId;
    if (!campaignId) return;

    try {
      const res = await contributionsApi.verify(campaignId, contributionId, token);
      const updated = normalizeContribution(res?.data);
      setContributions((prev) =>
        prev.map((c) => (c.id === contributionId ? { ...c, ...updated } : c))
      );
      const campRes = await campaignsApi.getById(campaignId, token);
      if (campRes?.data) {
        const freshCamp = normalizeCampaign(campRes.data);
        setCampaigns((prev) =>
          prev.map((c) => (c.id === campaignId ? { ...c, ...freshCamp } : c))
        );
      }
      notify("Kontribusi berhasil diverifikasi.");
    } catch (err) {
      notify(err?.message || "Gagal memverifikasi kontribusi.");
    }
  }

  async function handleDeleteContribution(contributionId) {
    if (!token || !selectedCampaignId) return;
    try {
      await contributionsApi.remove(selectedCampaignId, contributionId, token);
      setContributions((prev) => prev.filter((c) => c.id !== contributionId));
      notify("Donasi barang dihapus.");
    } catch (err) {
      notify(err?.message || "Gagal menghapus donasi barang.");
    }
  }

  async function handleUploadProof(payload) {
    if (!token) throw new Error("Silakan masuk terlebih dahulu.");
    const res = await proofsApi.create(
      payload.campaign_id,
      { caption: payload.caption, file: payload.file },
      token
    );
    const created = normalizeProof({
      ...res?.data,
      uploader_name: viewer.full_name,
    });
    setProofs((prev) => [created, ...prev]);
    notify("Bukti penyaluran berhasil diunggah.");
  }

  async function handleVerifyProof(proofId) {
    if (!token) return;
    const target = proofs.find((p) => p.id === proofId);
    const campaignId = target?.campaign_id || selectedCampaignId;
    if (!campaignId) return;

    try {
      const res = await proofsApi.verify(campaignId, proofId, token);
      const updated = normalizeProof(res?.data);
      setProofs((prev) =>
        prev.map((p) => (p.id === proofId ? { ...p, ...updated } : p))
      );
      notify("Bukti penyaluran telah diverifikasi.");
    } catch (err) {
      notify(err?.message || "Gagal memverifikasi bukti penyaluran.");
    }
  }

  async function handleDeleteProof(proofId) {
    if (!token) return;
    const target = proofs.find((p) => p.id === proofId);
    const campaignId = target?.campaign_id || selectedCampaignId;
    if (!campaignId) return;

    try {
      await proofsApi.remove(campaignId, proofId, token);
      setProofs((prev) => prev.filter((p) => p.id !== proofId));
      notify("Bukti penyaluran dihapus.");
    } catch (err) {
      notify(err?.message || "Gagal menghapus bukti penyaluran.");
    }
  }

  async function handleSubmitQualification(payload) {
    if (!token) throw new Error("Silakan masuk terlebih dahulu.");
    const res = await qualificationsApi.create(payload, token);
    const created = normalizeQualification({
      ...res?.data,
      full_name: viewer.full_name,
      email: viewer.email,
      age_tier: viewer.age_tier,
    });
    setQualifications((prev) => [created, ...prev]);
    notify("Pengajuan menjadi Leader berhasil dikirim.");
  }

  async function handleReviewQualification(qualId, nextStatus, extraPayload = {}) {
    if (!token) return;
    try {
      const res = await qualificationsApi.review(
        qualId,
        { status: nextStatus, ...extraPayload },
        token
      );
      const updated = normalizeQualification(res?.data);
      setQualifications((prev) =>
        prev.map((q) => (q.id === qualId ? { ...q, ...updated } : q))
      );
      notify(`Status pengajuan diperbarui menjadi ${nextStatus}.`);
    } catch (err) {
      notify(err?.message || "Gagal memproses review kualifikasi.");
    }
  }

  // Muat ulang agar jadwal wawancara terbaru dari admin tampil di halaman Jadi Leader.
  const refreshMyQualifications = useCallback(async () => {
    if (!token || viewer?.role === "admin") return;
    try {
      const res = await qualificationsApi.me(token);
      if (Array.isArray(res?.data)) setQualifications(res.data.map(normalizeQualification));
    } catch {
      // Data lama tetap ditampilkan.
    }
  }, [token, viewer?.role]);

  async function handleAddCategory(name) {
    if (!token) throw new Error("Silakan masuk sebagai admin.");
    const res = await categoriesApi.create(name, token);
    const created = res?.data;
    setCategories((prev) =>
      [...prev, created].sort((a, b) => a.name.localeCompare(b.name, "id"))
    );
    notify(`Kategori "${created.name}" ditambahkan.`);
  }

  async function handleDeleteCategory(catId) {
    if (!token) throw new Error("Silakan masuk sebagai admin.");
    await categoriesApi.remove(catId, token);
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    notify("Kategori berhasil dihapus.");
  }

  function navigateTab(tabId) {
    const map = {
      landing: "/",
      catalog: "/campaigns",
      memberships: "/memberships",
      qualification: "/qualification",
      dashboard: "/dashboard",
      profile: viewer?.role === "guest" ? "/login" : "/profile",
    };
    router.push(map[tabId] || "/");
  }

  const activeTab = useMemo(() => {
    if (pathname?.startsWith("/campaigns")) return "catalog";
    if (pathname?.startsWith("/memberships")) return "memberships";
    if (pathname?.startsWith("/qualification")) return "qualification";
    if (pathname?.startsWith("/dashboard")) return "dashboard";
    if (
      pathname?.startsWith("/profile") ||
      pathname?.startsWith("/login") ||
      pathname?.startsWith("/register")
    ) {
      return "profile";
    }
    return "landing";
  }, [pathname]);

  const value = {
    refreshMyQualifications,
    token,
    viewer,
    categories,
    campaigns,
    memberships,
    contributions,
    proofs,
    reviews,
    qualifications,
    loadingData,
    loadingAuth,
    savingProfile,
    totalVerifiedFunds,
    totalCampaignCount,
    totalMembersCount,
    pendingModerationCount,
    notify,
    openFastDonate,
    openCampaignDetail: (c) => setSelectedCampaignId(c?.id ?? c),
    handleCreateAction,
    handleAuthSuccess,
    handleLogout,
    handleUpdateProfile,
    handleChangePassword,
    handleDeactivateCampaign,
    handleCompleteCampaign,
    handleReviewCampaign,
    handleSubmitQualification,
    handleReviewQualification,
    handleAddCategory,
    handleDeleteCategory,
  };

  const isAuthPage = pathname?.startsWith("/login") || pathname?.startsWith("/register");

  return (
    <AksiMudahContext.Provider value={value}>
      <div className="flex min-h-screen flex-col bg-canvas text-carbon">
        {!isAuthPage && (
          <Navbar
            user={viewer}
            activeTab={activeTab}
            onSelectTab={navigateTab}
            onOpenDrawer={() => setDrawerOpen(true)}
            onFastDonate={() => openFastDonate(null)}
            onOpenAuth={() =>
              router.push(viewer?.role === "guest" ? "/register" : "/profile")
            }
            pendingBadgeCount={pendingModerationCount}
          />
        )}

        {!isAuthPage && (
          <SidebarDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            user={viewer}
            activeTab={activeTab}
            onSelectTab={navigateTab}
            onFastDonate={() => openFastDonate(null)}
            badges={{
              dashboard: pendingModerationCount,
              memberships: memberships.filter(
                (m) => m.user_id === viewer?.userId && m.status === "approved"
              ).length,
            }}
          />
        )}

        <main className={`w-full flex-1 ${isAuthPage ? "" : "min-h-[calc(100dvh-4rem)] space-y-10 pb-12"}`}>
          {notice && (
            <Toast key={notice.id} message={notice.message} onDone={clearNotice} />
          )}

          {children}
        </main>

        {!isAuthPage && (
          <Footer role={viewer?.role} onSelectTab={navigateTab} onFastDonate={() => openFastDonate(null)} />
        )}

        <CampaignDetailDrawer
          campaign={selectedCampaign}
          viewer={viewer}
          memberships={memberships}
          contributions={contributions}
          proofs={proofs}
          reviews={reviews}
          onClose={() => setSelectedCampaignId(null)}
          onDonate={(c) => openFastDonate(c)}
          onUpdateCampaign={handleUpdateCampaign}
          onResubmitCampaign={handleResubmitCampaign}
          onCompleteCampaign={handleCompleteCampaign}
          onJoinCampaign={handleJoinCampaign}
          onReviewMember={handleReviewMember}
          onVerifyContribution={handleVerifyContribution}
          onDeleteContribution={handleDeleteContribution}
          onUploadProof={handleUploadProof}
          onVerifyProof={handleVerifyProof}
          onDeleteProof={handleDeleteProof}
        />

        <CreateCampaignModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          viewer={viewer}
          categories={categories}
          onCreateCampaign={handleCreateCampaign}
        />

        <FastDonateWizard
          key={fastDonateKey}
          open={fastDonateOpen}
          campaigns={campaigns}
          initialCampaign={fastDonateCampaign}
          viewer={viewer}
          onClose={() => setFastDonateOpen(false)}
          onSubmitContribution={handleContributionSubmit}
          onSyncPayment={handleSyncPayment}
        />
      </div>
    </AksiMudahContext.Provider>
  );
}
