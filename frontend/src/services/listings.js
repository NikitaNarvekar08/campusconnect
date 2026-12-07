import api from "./api";

export function uploadListingPhoto(id, file) {
  const body = new FormData();
  body.append("image", file);
  return api.post(`/listings/${id}/image/`, body, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function removeListingPhoto(id) {
  return api.delete(`/listings/${id}/image/`);
}