import "dotenv/config";

export class MidtransError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getMidtransConfig() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  const clientKey = process.env.MIDTRANS_CLIENT_KEY?.trim();
  const isProduction =
    String(process.env.MIDTRANS_IS_PRODUCTION).toLowerCase() === "true";

  if (!serverKey) {
    throw new MidtransError(
      500,
      "Konfigurasi Midtrans belum lengkap: MIDTRANS_SERVER_KEY belum di-set."
    );
  }

  return {
    serverKey,
    clientKey: clientKey ?? "",
    isProduction,
    snapUrl: isProduction
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions",
    coreUrl: isProduction
      ? "https://api.midtrans.com/v2"
      : "https://api.sandbox.midtrans.com/v2",
  };
}

async function midtransFetch(url: string, serverKey: string, init: RequestInit) {
  const auth = Buffer.from(`${serverKey}:`).toString("base64");

  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`,
      },
      signal: AbortSignal.timeout(15000),
    });
    const body: any = await response.json().catch(() => null);
    return { httpStatus: response.status, body };
  } catch (error) {
    console.error("Midtrans Request Error:", error);
    throw new MidtransError(
      502,
      "Gagal terhubung ke Midtrans, coba lagi beberapa saat."
    );
  }
}

export interface CreateSnapPayload {
  orderId: string;
  grossAmount: number;
  customer: {
    firstName: string;
    email: string;
    phone?: string | null;
  };
  itemName: string;
}

export async function createMidtransSnapTransaction(
  payload: CreateSnapPayload
): Promise<{ token: string; redirect_url: string }> {
  const config = getMidtransConfig();
  const amount = Math.round(Number(payload.grossAmount));

  const { httpStatus, body } = await midtransFetch(
    config.snapUrl,
    config.serverKey,
    {
      method: "POST",
      body: JSON.stringify({
        transaction_details: {
          order_id: payload.orderId,
          gross_amount: amount,
        },
        item_details: [
          {
            id: payload.orderId,
            price: amount,
            quantity: 1,
            name: payload.itemName.slice(0, 50),
          },
        ],
        customer_details: {
          first_name: payload.customer.firstName,
          email: payload.customer.email,
          phone: payload.customer.phone ?? undefined,
        },
      }),
    }
  );

  if (httpStatus >= 400 || !body?.token || !body?.redirect_url) {
    const detail = Array.isArray(body?.error_messages)
      ? body.error_messages.join(", ")
      : JSON.stringify(body);
    throw new MidtransError(502, `Midtrans Snap error (${httpStatus}): ${detail}`);
  }

  return {
    token: body.token as string,
    redirect_url: body.redirect_url as string,
  };
}

export type MidtransStatusResponse = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
  signature_key?: string;
};

export async function getMidtransTransactionStatus(
  orderId: string
): Promise<MidtransStatusResponse | null> {
  const config = getMidtransConfig();
  const url = `${config.coreUrl}/${encodeURIComponent(orderId)}/status`;
  const { httpStatus, body } = await midtransFetch(url, config.serverKey, {
    method: "GET",
  });

  if (body?.transaction_status) return body as MidtransStatusResponse;
  if (httpStatus === 404 || String(body?.status_code) === "404") return null;

  throw new MidtransError(502, "Gagal mengambil status transaksi dari Midtrans.");
}

export function isMidtransPaid(
  transactionStatus?: string | null,
  fraudStatus?: string | null
): boolean {
  if (transactionStatus === "settlement") return true;
  if (transactionStatus === "capture") {
    return !fraudStatus || fraudStatus === "accept";
  }
  return false;
}
