export const SERVERLESS_SAFE_FILE_BYTES = 3.8 * 1024 * 1024;

export async function uploadMediaDirectToCloudinary({
  file,
  folder,
  resourceType = "video",
  apiBaseUrl = "/api",
  token,
}) {
  const signRes = await fetch(`${apiBaseUrl}/cloudinary-sign`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ folder }),
  });

  const signData = await signRes.json();
  if (!signRes.ok || !signData.success) {
    throw new Error(signData.message || "Unable to authorize direct media upload.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signData.apiKey);
  formData.append("timestamp", String(signData.timestamp));
  formData.append("signature", signData.signature);
  formData.append("folder", signData.folder);
  if (signData.type) {
    formData.append("type", signData.type);
  }
  if (signData.accessMode) {
    formData.append("access_mode", signData.accessMode);
  }

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signData.cloudName)}/${resourceType}/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const uploaded = await uploadRes.json();
  if (!uploadRes.ok || !uploaded.secure_url || !uploaded.public_id) {
    throw new Error(
      uploaded?.error?.message || "Direct Cloudinary upload failed."
    );
  }

  return {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
    originalName: file.name,
    mimeType: file.type,
    size: file.size,
  };
}
