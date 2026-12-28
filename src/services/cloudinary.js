async function uploadImage(file, publicId) {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) {
    throw new Error("Upload gambar belum dikonfigurasi.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", preset);
  formData.append("public_id", publicId);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || "Gagal mengunggah gambar.");
  }
  return data.secure_url;
}

function uniqueSuffix() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function uploadCampaignCover(file, userId) {
  return uploadImage(file, `aksimudah/covers/cover_${userId}_${uniqueSuffix()}`);
}

export function uploadAvatar(file, userId) {
  return uploadImage(file, `aksimudah/avatars/user_${userId}_${uniqueSuffix()}`);
}
