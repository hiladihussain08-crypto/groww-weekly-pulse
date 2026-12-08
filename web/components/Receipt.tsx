export interface ReceiptLine {
  label: string;
  amount: number;
}

export interface ReceiptData {
  title: string;
  lines: ReceiptLine[];
  total: number;
  footnote: string;
}

export default function Receipt({ data }: { data: ReceiptData }) {
  const total = Number(data.total);

  return (
    <div className="receipt">
      <p className="receipt-title">{data.title}</p>
      <div style={{ height: 22 }} />
      {data.lines.map((line) => (
        <div className="receipt-row" key={line.label}>
          <span className="receipt-label">{line.label}</span>
          <span className="receipt-amount">₹{line.amount.toFixed(2)}</span>
        </div>
      ))}
      <div className="receipt-row receipt-total">
        <span className="receipt-label">Total</span>
        <span className="receipt-amount">₹{total.toFixed(2)}</span>
      </div>
      <p className="receipt-note">{data.footnote}</p>
    </div>
  );
}
