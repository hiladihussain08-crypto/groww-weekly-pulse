import type { ReceiptData } from "../components/Receipt";

export const RECEIPT: ReceiptData = {
  title: "DP charges on one sell order",
  lines: [
    { label: "Groww", amount: 16.5 },
    { label: "Depository", amount: 3.5 },
    { label: "GST 18%", amount: 3.6 },
  ],
  total: 23.6,
  footnote:
    "Groww's charge is waived under ₹100. Depository charge is ₹3.25 for women. Source: groww.in/pricing",
};
