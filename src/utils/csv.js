import fs from "node:fs";

export function carregarCSV(caminho) {
  const txt = fs.readFileSync(caminho, "utf8").trim();
  const [head, ...rows] = txt.split("\n");
  const cols = head.split(",");
  return rows.map((r) => {
    const vals = r.split(",");
    const o = {};
    cols.forEach((c, i) => (o[c] = vals[i]));
    return o;
  });
}

export function agregacaoMensal(dados) {
  const by = new Map();
  for (const r of dados) {
    const mes = r.date.slice(0, 7);
    const acc = by.get(mes) ?? {
      mes,
      dias: 0,
      new_customers_total: 0,
      cars_rented_total: 0,
    };
    acc.dias += 1;
    acc.new_customers_total += Number(r.new_customers || 0);
    acc.cars_rented_total += Number(r.cars_rented || 0);
    by.set(mes, acc);
  }
  return Array.from(by.values()).sort((a, b) => a.mes.localeCompare(b.mes));
}

export function proximos6Meses(ultimoMesYYYYMM) {
  const [y0, m0] = ultimoMesYYYYMM.split("-").map(Number);
  const out = [];
  let y = y0,
    m = m0;
  for (let i = 0; i < 6; i++) {
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    out.push(
      `${y.toString().padStart(4, "0")}-${m.toString().padStart(2, "0")}`
    );
  }
  return out;
}
