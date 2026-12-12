import Icon from "@/components/ui/Icon";
import { PAYMENT_METHODS, isMethodAvailable } from "@/lib/paymentMethods";
import { formatRupiah } from "@/lib/utils/formatRupiah";

type PaymentMethodPickerProps = {
  selected: string | null;
  total: number; // total bayar, untuk mengecek batas tiap metode
  onSelect: (methodId: string) => void;
};

// Keterangan bila total bayar di luar batas metode
function limitText(min?: number, max?: number): string {
  if (max !== undefined) return `Tidak tersedia untuk total di atas ${formatRupiah(max)}`;
  return `Tidak tersedia untuk total di bawah ${formatRupiah(min ?? 0)}`;
}

// Daftar pilihan metode pembayaran (desain Figma: .payment-list)
export default function PaymentMethodPicker({ selected, total, onSelect }: PaymentMethodPickerProps) {
  return (
    <div className="payment-list" role="radiogroup" aria-label="Metode pembayaran">
      {PAYMENT_METHODS.map((method) => {
        const available = isMethodAvailable(method.id, total);
        return (
        <button
          type="button"
          role="radio"
          aria-checked={selected === method.id}
          className={selected === method.id ? "active" : ""}
          key={method.id}
          disabled={!available}
          style={available ? undefined : { opacity: 0.5, cursor: "not-allowed" }}
          onClick={() => onSelect(method.id)}
        >
          <span className="radio" />
          <span style={{ textAlign: "left" }}>
            <strong style={{ display: "block", fontSize: 14 }}>{method.label}</strong>
            <small style={{ color: "var(--muted)" }}>
              {available ? method.description : limitText(method.minAmount, method.maxAmount)}
            </small>
          </span>
          {selected === method.id && <Icon name="check" size={18} />}
        </button>
        );
      })}
    </div>
  );
}
