const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "/api"
).replace(/\/+$/, "");

const BACKEND_URL = API_URL.replace(/\/api\/?$/, "");

export const getImageUrl = (image) => {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `${BACKEND_URL}/${image.replace(/^\/+/, "")}`;
};