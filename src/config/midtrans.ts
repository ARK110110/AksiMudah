const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

export const midtransConfig = {
  serverKey,
  clientKey: process.env.MIDTRANS_CLIENT_KEY || "",
  isProduction,
  snapUrl: isProduction
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions",
  authHeader: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
};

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
  const res = await fetch(midtransConfig.snapUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: midtransConfig.authHeader,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: payload.orderId,
        gross_amount: payload.grossAmount,
      },
      item_details: [
        {
          id: payload.orderId,
          price: payload.grossAmount,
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
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Midtrans Snap error (${res.status}): ${errText}`);
  }

  return (await res.json()) as { token: string; redirect_url: string };
}
