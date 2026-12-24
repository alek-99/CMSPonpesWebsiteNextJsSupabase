
type FonnteResult = {
  status?: boolean;
  detail?: string;
  reason?: string;
  message?: string;
};

export async function kirimWhatsAppAdmin(
  pesan: string
): Promise<void> {
  const token = process.env.FONNTE_TOKEN;
  const admin = process.env.FONNTE_ADMIN_PHONE;
  const baseUrl =
    process.env.FONNTE_API_URL || "https://api.fonnte.com";

  if (!token || !admin) {
    throw new Error(
      "Konfigurasi Fonnte belum lengkap."
    );
  }

  const target = admin.replace(/\D/g, "");

  if (!/^62\d{8,15}$/.test(target)) {
    throw new Error(
      "Nomor WhatsApp admin tidak valid."
    );
  }

  const body = new URLSearchParams({
    target,
    message: pesan,
  });

  const response = await fetch(
    `${baseUrl.replace(/\/+$/, "")}/send`,
    {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Fonnte HTTP error: ${response.status}`
    );
  }

  const result =
    (await response.json()) as FonnteResult;

  if (!result.status) {
    throw new Error(
      result.reason ||
        result.detail ||
        "WhatsApp gagal dikirim melalui Fonnte."
    );
  }
}
