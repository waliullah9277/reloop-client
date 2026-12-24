import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { getAuthToken } from "@/lib/api/auth-token";

export interface SellerNidDocumentResult {
  blob: Blob;
  contentType: string;
  fileName: string;
}

export async function getSellerNidDocument(
  userId: string,
): Promise<SellerNidDocumentResult> {
  const token = await getAuthToken();

  const response = await fetch(
    API_ENDPOINTS.ADMIN.SELLER_APPLICATION_DOCUMENT(userId),
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const result = await response.json().catch(() => null);

    throw new Error(result?.message || "Unable to retrieve NID document.");
  }

  const blob = await response.blob();

  const contentType = response.headers.get("Content-Type") || blob.type;

  const disposition = response.headers.get("Content-Disposition") || "";

  const fileNameMatch = disposition.match(/filename="?([^";]+)"?/i);

  return {
    blob,
    contentType,
    fileName: fileNameMatch?.[1] || "seller-nid-document",
  };
}
