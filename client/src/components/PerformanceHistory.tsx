import { useState } from "react";

// Tabela oficial Box Capital 2011–2026 (histórico de desempenho + comparativo/benchmark)
// Ordem das colunas: Sócio c/ sorteio | Caixinha | Ibovespa | CDI | Poupança | Inflação
const COLS = [
  { name: "Sócio c/ sorteio", color: "#C9A84C", group: "box" },
  { name: "Caixinha",         color: "#E3CB7E", group: "box" },
  { name: "Ibovespa",         color: "#60a5fa", group: "mkt" },
  { name: "CDI",              color: "#3fcf8e", group: "mkt" },
  { name: "Poupança",         color: "#a78bfa", group: "mkt" },
  { name: "Inflação",         color: "#fb7185", group: "mkt" },
] as const;

const ROWS: Record<string, number[]> = {
  "2011": [16.70, 11.50, -18.00, 11.59, 7.50, 6.50],
  "2012": [14.90, 11.00, 7.40, 8.40, 6.47, 5.84],
  "2013": [12.80, 9.00, -15.50, 8.06, 6.37, 5.91],
  "2014": [15.35, 12.80, -2.90, 10.81, 7.16, 6.41],
  "2015": [14.30, 10.30, -11.36, 13.24, 8.15, 10.67],
  "2016": [15.60, 10.20, 38.93, 14.00, 8.30, 6.29],
  "2017": [17.20, 12.50, 26.90, 9.93, 6.61, 2.95],
  "2018": [18.40, 13.80, 15.00, 6.42, 4.62, 3.75],
  "2019": [24.70, 21.30, 31.60, 5.96, 4.26, 4.31],
  "2020": [27.90, 24.48, 2.90, 2.76, 2.11, 4.52],
  "2021": [27.10, 24.48, -11.93, 4.21, 2.98, 10.06],
  "2022": [27.30, 25.00, -5.74, 13.15, 5.75, 5.78],
  "2023": [41.50, 33.20, 17.29, 11.58, 8.26, 3.75],
  "2024": [144.00, 23.00, -3.70, 11.25, 6.17, 4.76],
  "2025": [55.00, 24.00, 29.35, 15.00, 8.04, 4.68],
  "2026": [34.46, 23.03, 7.81, 13.65, 8.50, 4.63],
};

const TOTALS = [507.21, 289.59, 108.05, 160.0, 101.25, 90.81];
// Valor recebido em 2026 por 01 cota (R$ 60) reinvestida desde 2011
const RECEIVED = [166533, 66795, 20766, 28407, 19857, 1036];

const pct = (v: number) => v.toFixed(2).replace(".", ",") + "%";
const brl = (v: number) => "R$ " + v.toLocaleString("pt-BR");
const CURRENT_YEAR = "2026";

export default function PerformanceHistory() {
  const [filter, setFilter] = useState<"all" | "box" | "mkt">("all");
  const visible = COLS.map((c, i) => ({ ...c, i })).filter(
    c => filter === "all" || c.group === filter
  );
  const years = Object.keys(ROWS).sort().reverse();
  const card = { background: "#131620", border: "1px solid rgba(201,168,76,0.12)" } as const;

  return (
    <div className="space-y-5">
      {/* Hero */}
      <div className="rounded-2xl p-6" style={{ ...card, border: "1px solid rgba(201,168,76,0.25)" }}>
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold">
          Histórico de desempenho · 2011 a 2026
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4 mt-2">
          <div>
            <p className="text-4xl md:text-5xl font-bold tabular" style={{ color: "#C9A84C", fontFamily: "Georgia, 'Times New Roman', serif" }}>
              {brl(RECEIVED[0])}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              1 cota de R$ 60 reinvestida desde 2011 — valor em 2026
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tabular text-green-400">+{pct(TOTALS[0])}</p>
            <p className="text-xs text-muted-foreground">crescimento acumulado do sócio</p>
          </div>
        </div>
      </div>

      {/* Comparativo (benchmark) acumulado */}
      <div className="rounded-2xl p-5" style={card}>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <h3 className="text-sm font-bold text-white">Comparativo · benchmark acumulado</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(201,168,76,0.15)", color: "#C9A84C" }}>
            valor recebido em 2026
          </span>
        </div>
        <div className="space-y-3">
          {COLS.map((c, i) => (
            <div key={c.name} className="grid items-center gap-3" style={{ gridTemplateColumns: "112px 1fr 72px 96px" }}>
              <span className="text-xs font-semibold" style={{ color: c.color }}>{c.name}</span>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                <div className="h-full rounded-full" style={{ width: `${(TOTALS[i] / TOTALS[0]) * 100}%`, background: c.color }} />
              </div>
              <span className="text-xs text-white text-right tabular">{pct(TOTALS[i])}</span>
              <span className="text-xs text-muted-foreground text-right tabular">{brl(RECEIVED[i])}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Desempenho ano a ano */}
      <div className="rounded-2xl p-5" style={card}>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <h3 className="text-sm font-bold text-white">Desempenho ano a ano</h3>
          <div className="flex gap-1.5">
            {([["all", "Todos"], ["box", "Box Capital"], ["mkt", "Benchmark"]] as const).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className="text-[11px] px-3 py-1 rounded-full border transition-all"
                style={
                  filter === k
                    ? { background: "rgba(201,168,76,0.15)", color: "#C9A84C", borderColor: "rgba(201,168,76,0.5)" }
                    : { background: "transparent", color: "#a09d92", borderColor: "rgba(255,255,255,0.15)" }
                }
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular" style={{ borderCollapse: "collapse", minWidth: 460 }}>
            <thead>
              <tr>
                <th className="text-left py-2 pr-2 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold" style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>Ano</th>
                {visible.map(c => (
                  <th key={c.name} className="text-right py-2 px-2 text-[10px] font-semibold" style={{ color: c.color, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                    {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years.map(y => (
                <tr key={y} style={{ background: y === CURRENT_YEAR ? "rgba(201,168,76,0.08)" : undefined }}>
                  <td className="py-1.5 pr-2 font-semibold" style={{ color: y === CURRENT_YEAR ? "#C9A84C" : "#e9e6dc", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {y}
                    {y === CURRENT_YEAR && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(201,168,76,0.15)", color: "#C9A84C" }}>atual</span>
                    )}
                  </td>
                  {visible.map(c => {
                    const v = ROWS[y][c.i];
                    const w = Math.min(Math.abs(v) / 45, 1) * 70;
                    return (
                      <td key={c.name} className="relative text-right px-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", height: 28 }}>
                        <span
                          className="absolute rounded-sm"
                          style={{ right: 0, top: 4, bottom: 4, width: `${w}%`, background: v < 0 ? "rgba(239,68,68,0.35)" : c.color + "33" }}
                        />
                        <span className="relative" style={{ color: v < 0 ? "#f87171" : "#e9e6dc", fontWeight: c.i === 0 ? 600 : 400 }}>
                          {pct(v)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-muted-foreground mt-3">
          Rentabilidade média anual. Fonte: tabela oficial Box Capital.
        </p>
      </div>
    </div>
  );
}
