import React, { useState, useRef } from "react";
import { Wallet, ArrowUpRight, ArrowDownLeft, Plus, Send, X, Check, ChevronRight } from "lucide-react";

const PALETTE = {
  paper: "#EAF0E4",
  paperLine: "#D3DEC8",
  ink: "#1B2B22",
  inkSoft: "#2A3D30",
  brass: "#B8863B",
  brassLight: "#E7C583",
  green: "#2F6B4F",
  greenBg: "#DEEBE1",
  rust: "#A23B2C",
  rustBg: "#F3DDD7",
  muted: "#5B6B5E",
  card: "#F5F8F1",
};

const FONT_DISPLAY = "'Fraunces', Georgia, serif";
const FONT_MONO = "'IBM Plex Mono', 'Courier New', monospace";
const FONT_SANS = "'Inter', system-ui, sans-serif";

const CONTACTS = [
  { id: "c1", name: "Rina Wulandari", initials: "RW" },
  { id: "c2", name: "Budi Santoso", initials: "BS" },
  { id: "c3", name: "Toko Kopi Senja", initials: "TK" },
  { id: "c4", name: "Andra Pratama", initials: "AP" },
];

const SEED_TX = [
  { id: "t1", date: "2026-07-14", desc: "Top up via BCA Virtual Account", type: "in", amount: 1000000, category: "Top up" },
  { id: "t2", date: "2026-07-15", desc: "Bayar - Toko Kopi Senja", type: "out", amount: 45000, category: "Belanja" },
  { id: "t3", date: "2026-07-16", desc: "Terima dari Andra Pratama", type: "in", amount: 250000, category: "Terima" },
  { id: "t4", date: "2026-07-17", desc: "Kirim ke Rina Wulandari", type: "out", amount: 150000, category: "Kirim" },
  { id: "t5", date: "2026-07-18", desc: "Bayar tagihan listrik", type: "out", amount: 205000, category: "Tagihan" },
];

function rupiah(n) {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

export default function EWalletApp() {
  const initialBalance = 1350000;
  const [transactions, setTransactions] = useState(() => {
    // compute running balances forward, oldest first
    let bal = initialBalance - SEED_TX.reduce((s, t) => s + (t.type === "in" ? t.amount : -t.amount), 0);
    return SEED_TX.map((t) => {
      bal += t.type === "in" ? t.amount : -t.amount;
      return { ...t, balanceAfter: bal };
    });
  });
  const [balance, setBalance] = useState(initialBalance);
  const [modal, setModal] = useState(null); // 'topup' | 'send' | null
  const [toast, setToast] = useState(null);
  const idCounter = useRef(100);

  function addTransaction(entry) {
    setTransactions((prev) => {
      const newBalance = entry.type === "in" ? balance + entry.amount : balance - entry.amount;
      setBalance(newBalance);
      const tx = { ...entry, id: "t" + idCounter.current++, balanceAfter: newBalance };
      return [...prev, tx];
    });
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  function handleTopUp(amount, method) {
    addTransaction({
      date: new Date().toISOString().slice(0, 10),
      desc: `Top up via ${method}`,
      type: "in",
      amount,
      category: "Top up",
    });
    setModal(null);
    showToast(`Saldo bertambah ${rupiah(amount)}`);
  }

  function handleSend(contactName, amount, note) {
    addTransaction({
      date: new Date().toISOString().slice(0, 10),
      desc: note ? `Kirim ke ${contactName} - ${note}` : `Kirim ke ${contactName}`,
      type: "out",
      amount,
      category: "Kirim",
    });
    setModal(null);
    showToast(`Terkirim ${rupiah(amount)} ke ${contactName}`);
  }

  const sortedTx = [...transactions].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div
      style={{
        minHeight: "100vh",
        background: PALETTE.paper,
        backgroundImage: `repeating-linear-gradient(${PALETTE.paper}, ${PALETTE.paper} 27px, ${PALETTE.paperLine} 28px)`,
        fontFamily: FONT_SANS,
        color: PALETTE.ink,
        padding: "32px 16px 64px",
      }}
    >
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: PALETTE.ink,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Wallet size={18} color={PALETTE.brassLight} />
          </div>
          <div>
            <p style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, letterSpacing: 0.2 }}>
              Dompet
            </p>
            <p style={{ margin: 0, fontSize: 11, color: PALETTE.muted, letterSpacing: 1, textTransform: "uppercase" }}>
              Buku tabungan digital
            </p>
          </div>
        </div>

        {/* Passbook balance card */}
        <div
          style={{
            background: PALETTE.ink,
            borderRadius: 18,
            padding: "26px 24px",
            position: "relative",
            overflow: "hidden",
            marginBottom: 4,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: `linear-gradient(90deg, ${PALETTE.brass}, ${PALETTE.brassLight}, ${PALETTE.brass})`,
            }}
          />
          <p style={{ margin: 0, fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: PALETTE.brassLight, opacity: 0.85 }}>
            Saldo anda
          </p>
          <p
            style={{
              margin: "8px 0 4px",
              fontFamily: FONT_MONO,
              fontSize: 38,
              fontWeight: 600,
              color: "#F5F1E6",
              letterSpacing: 0.5,
            }}
          >
            {rupiah(balance)}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 22 }}>
            <div>
              <p style={{ margin: 0, fontFamily: FONT_MONO, fontSize: 13, color: "#B9C4B7", letterSpacing: 2 }}>
                •••• •••• 4821
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#8A9A8D" }}>Siti Nur Aisyah</p>
            </div>
            <p style={{ margin: 0, fontSize: 11, color: "#8A9A8D", fontFamily: FONT_MONO }}>NO. REK. 8821-4409</p>
          </div>
          {/* perforation notches */}
          <div style={{ position: "absolute", bottom: -10, left: 0, right: 0, display: "flex", justifyContent: "space-evenly" }}>
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: PALETTE.paper }} />
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display: "flex", gap: 10, margin: "26px 0 22px" }}>
          <button
            onClick={() => setModal("topup")}
            style={actionBtnStyle(PALETTE.ink, "#F5F1E6")}
          >
            <Plus size={16} /> Top up
          </button>
          <button
            onClick={() => setModal("send")}
            style={actionBtnStyle("transparent", PALETTE.ink, `1.5px solid ${PALETTE.ink}`)}
          >
            <Send size={16} /> Kirim
          </button>
        </div>

        {/* Ledger */}
        <div style={{ marginBottom: 12, display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <p style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 600 }}>Riwayat transaksi</p>
          <p style={{ margin: 0, fontSize: 11, color: PALETTE.muted, fontFamily: FONT_MONO }}>{sortedTx.length} entri</p>
        </div>

        <div style={{ background: PALETTE.card, borderRadius: 14, overflow: "hidden", border: `1px solid ${PALETTE.paperLine}` }}>
          {sortedTx.length === 0 && (
            <div style={{ padding: "40px 20px", textAlign: "center" }}>
              <p style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: 15 }}>Belum ada transaksi</p>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: PALETTE.muted }}>
                Mulai isi saldo untuk melihat catatan di sini.
              </p>
            </div>
          )}
          {sortedTx.map((t, i) => (
            <div
              key={t.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "13px 16px",
                background: i % 2 === 1 ? "#EFF3E9" : "transparent",
                borderTop: i === 0 ? "none" : `1px solid ${PALETTE.paperLine}`,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: t.type === "in" ? PALETTE.greenBg : PALETTE.rustBg,
                }}
              >
                {t.type === "in" ? (
                  <ArrowDownLeft size={15} color={PALETTE.green} />
                ) : (
                  <ArrowUpRight size={15} color={PALETTE.rust} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {t.desc}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 11, color: PALETTE.muted, fontFamily: FONT_MONO }}>
                  {formatTanggal(t.date)} · {t.category}
                </p>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <p
                  style={{
                    margin: 0,
                    fontFamily: FONT_MONO,
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: t.type === "in" ? PALETTE.green : PALETTE.rust,
                  }}
                >
                  {t.type === "in" ? "+" : "-"}
                  {rupiah(t.amount)}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 10.5, color: PALETTE.muted, fontFamily: FONT_MONO }}>
                  saldo {rupiah(t.balanceAfter)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modal === "topup" && <TopUpModal onClose={() => setModal(null)} onSubmit={handleTopUp} />}
      {modal === "send" && <SendModal onClose={() => setModal(null)} onSubmit={handleSend} />}

      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            background: PALETTE.ink,
            color: "#F5F1E6",
            padding: "11px 20px",
            borderRadius: 10,
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          }}
        >
          <Check size={15} color={PALETTE.brassLight} /> {toast}
        </div>
      )}
    </div>
  );
}

function actionBtnStyle(bg, color, border) {
  return {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "12px 0",
    borderRadius: 12,
    background: bg,
    color,
    border: border || "none",
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
  };
}

function formatTanggal(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
}

function ModalShell({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(27,43,34,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: PALETTE.card,
          borderRadius: 16,
          padding: 22,
          width: "100%",
          maxWidth: 380,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <p style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 600 }}>{title}</p>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: PALETTE.muted }}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function TopUpModal({ onClose, onSubmit }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("BCA Virtual Account");
  const presets = [50000, 100000, 250000, 500000];

  return (
    <ModalShell title="Top up saldo" onClose={onClose}>
      <label style={labelStyle}>Nominal</label>
      <input
        type="number"
        placeholder="0"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={inputStyle}
      />
      <div style={{ display: "flex", gap: 8, margin: "10px 0 16px", flexWrap: "wrap" }}>
        {presets.map((p) => (
          <button key={p} onClick={() => setAmount(String(p))} style={presetChip}>
            {rupiah(p)}
          </button>
        ))}
      </div>
      <label style={labelStyle}>Metode</label>
      <select value={method} onChange={(e) => setMethod(e.target.value)} style={inputStyle}>
        <option>BCA Virtual Account</option>
        <option>GoPay</option>
        <option>Kartu Debit</option>
        <option>Indomaret</option>
      </select>
      <button
        disabled={!amount || Number(amount) <= 0}
        onClick={() => onSubmit(Number(amount), method)}
        style={{
          ...primaryBtn,
          opacity: !amount || Number(amount) <= 0 ? 0.5 : 1,
          cursor: !amount || Number(amount) <= 0 ? "not-allowed" : "pointer",
        }}
      >
        Isi saldo <ChevronRight size={15} />
      </button>
    </ModalShell>
  );
}

function SendModal({ onClose, onSubmit }) {
  const [contact, setContact] = useState(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  if (!contact) {
    return (
      <ModalShell title="Kirim ke" onClose={onClose}>
        {CONTACTS.map((c) => (
          <button
            key={c.id}
            onClick={() => setContact(c)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              width: "100%",
              padding: "10px 8px",
              background: "none",
              border: "none",
              borderBottom: `1px solid ${PALETTE.paperLine}`,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: PALETTE.ink,
                color: PALETTE.brassLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {c.initials}
            </div>
            <p style={{ margin: 0, fontSize: 13.5 }}>{c.name}</p>
          </button>
        ))}
      </ModalShell>
    );
  }

  return (
    <ModalShell title={`Kirim ke ${contact.name}`} onClose={onClose}>
      <label style={labelStyle}>Nominal</label>
      <input
        type="number"
        placeholder="0"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={inputStyle}
      />
      <label style={labelStyle}>Catatan (opsional)</label>
      <input
        type="text"
        placeholder="Untuk apa kiriman ini?"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        style={{ ...inputStyle, marginBottom: 16 }}
      />
      <button
        disabled={!amount || Number(amount) <= 0}
        onClick={() => onSubmit(contact.name, Number(amount), note)}
        style={{
          ...primaryBtn,
          opacity: !amount || Number(amount) <= 0 ? 0.5 : 1,
          cursor: !amount || Number(amount) <= 0 ? "not-allowed" : "pointer",
        }}
      >
        Kirim sekarang <ChevronRight size={15} />
      </button>
    </ModalShell>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 11.5,
  letterSpacing: 0.5,
  textTransform: "uppercase",
  color: "#5B6B5E",
  marginBottom: 6,
  marginTop: 12,
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #D3DEC8",
  fontSize: 14,
  fontFamily: "'Inter', system-ui, sans-serif",
  background: "#fff",
  boxSizing: "border-box",
};

const presetChip = {
  padding: "6px 12px",
  borderRadius: 999,
  border: "1px solid #D3DEC8",
  background: "#fff",
  fontSize: 12,
  fontFamily: FONT_MONO,
  cursor: "pointer",
};

const primaryBtn = {
  width: "100%",
  marginTop: 4,
  padding: "12px 0",
  borderRadius: 12,
  background: "#1B2B22",
  color: "#F5F1E6",
  border: "none",
  fontSize: 13.5,
  fontWeight: 600,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
};