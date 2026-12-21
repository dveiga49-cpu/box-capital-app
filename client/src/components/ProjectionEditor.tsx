import { useState } from "react";

interface Proj { month: string; value: number }

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function toInput(v: number | null | undefined) {
  return v == null ? "" : String(v);
}
function parseNum(s: string) {
  // "1.234,56" (pt-BR) ou "1234.56" — vírgula presente => ponto é separador de milhar
  let t = s.trim().replace(/R\$\s?/, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  return t === "" ? NaN : Number(t);
}

// Permite que o próprio cliente edite a sua expectativa de 2026 (12 meses).
// Salva em PUT /api/client/projection (somente o portfólio do usuário logado).
export default function ProjectionEditor({
  year,
  projections,
  initialValue,
  baseValue,
  defaultRate,
  onClose,
  onSaved,
}: {
  year: string;
  projections: Proj[];
  initialValue: number | null;
  baseValue: number;
  defaultRate: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const monthKey = (i: number) => `${year}-${String(i + 1).padStart(2, "0")}`;
  const [start, setStart] = useState(toInput(initialValue ?? (baseValue > 0 ? baseValue : null)));
  const [rate, setRate] = useState(String(defaultRate).replace(".", ","));
  const [vals, setVals] = useState<string[]>(() => {
    const existing = MONTHS.map((_, i) => toInput(projections.find(p => p.month === monthKey(i))?.value));
    if (existing.some(x => x !== "")) return existing;
    // sem projeção lançada: já mostra a prévia automática (só grava ao salvar)
    return compute(toInput(initialValue ?? (baseValue > 0 ? baseValue : null)), String(defaultRate).replace(".", ",")) ?? existing;
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  // Preenchimento automático: calcula os 12 meses (juros compostos) a partir do
  // saldo inicial e da % mensal. Roda sozinho sempre que um dos dois muda.
  function compute(startStr: string, rateStr: string): string[] | null {
    const r = parseNum(rateStr);
    const base = parseNum(startStr);
    if (isNaN(r) || isNaN(base) || base <= 0) return null;
    let cur = base;
    return MONTHS.map(() => { cur = cur * (1 + r / 100); return cur.toFixed(2); });
  }
  function onStartChange(v: string) {
    setStart(v);
    const f = compute(v, rate);
    if (f) { setVals(f); setErr(""); }
  }
  function onRateChange(v: string) {
    setRate(v);
    const f = compute(start, v);
    if (f) { setVals(f); setErr(""); }
  }

  async function save(clear = false) {
    setErr("");
    const rows = MONTHS.map((_, i) => ({ month: monthKey(i), value: clear ? "" : vals[i].trim() === "" ? "" : parseNum(vals[i]) }));
    if (!clear && rows.some(r => r.value !== "" && (isNaN(r.value as number) || (r.value as number) < 0))) {
      setErr("Há valores inválidos. Use apenas números positivos.");
      return;
    }
    const s = clear ? "" : start.trim();
    const iv = s === "" ? null : parseNum(s);
    if (iv !== null && (isNaN(iv) || iv < 0)) { setErr("Saldo inicial inválido."); return; }
    setSaving(true);
    try {
      const r = await fetch("/api/client/projection", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initialValue: iv, rows }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error ?? "Não foi possível salvar."); setSaving(false); return; }
      onSaved();
      onClose();
    } catch {
      setErr("Falha de conexão. Tente novamente.");
      setSaving(false);
    }
  }

  const input = "w-full rounded-lg px-3 py-2 text-sm text-white tabular outline-none focus:ring-1 focus:ring-blue-400";
  const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" } as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }} onClick={onClose}>
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-6"
        style={{ background: "#131620", border: "1px solid rgba(96,165,250,0.25)" }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-base font-bold text-white">Editar minha projeção {year}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-white text-lg leading-none" aria-label="Fechar">×</button>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Defina quanto você espera ter no fim de cada mês. É uma expectativa sua, não um dado real.
        </p>

        <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Saldo inicial (R$)</label>
        <input className={input + " mt-1 mb-3"} style={inputStyle} inputMode="decimal" value={start} onChange={e => onStartChange(e.target.value)} placeholder="Ex.: 57644" />

        <div className="flex items-end gap-2 mb-4 p-3 rounded-xl" style={{ background: "rgba(96,165,250,0.07)", border: "1px solid rgba(96,165,250,0.15)" }}>
          <div className="flex-1">
            <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">Rentabilidade mensal (%) — preenche os meses sozinho</label>
            <input className={input + " mt-1"} style={inputStyle} inputMode="decimal" value={rate} onChange={e => onRateChange(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {MONTHS.map((m, i) => (
            <div key={m}>
              <label className="text-[11px] text-muted-foreground font-semibold">{m}/{year.slice(2)}</label>
              <input
                className={input + " mt-1"}
                style={inputStyle}
                inputMode="decimal"
                value={vals[i]}
                onChange={e => setVals(v => v.map((x, j) => (j === i ? e.target.value : x)))}
                placeholder="R$"
              />
            </div>
          ))}
        </div>

        {err && <p className="text-xs text-red-400 mt-3">{err}</p>}

        <div className="flex flex-wrap items-center justify-between gap-2 mt-5">
          <button onClick={() => save(true)} disabled={saving} className="text-xs text-muted-foreground hover:text-white underline">
            Restaurar projeção automática
          </button>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-xs font-semibold text-muted-foreground border border-white/10 hover:text-white">Cancelar</button>
            <button onClick={() => save(false)} disabled={saving} className="px-4 py-2 rounded-lg text-xs font-bold" style={{ background: "#60a5fa", color: "#0d0f14" }}>
              {saving ? "Salvando…" : "Salvar projeção"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
