"use strict";
// Fórmulas aprovadas: 1 GB = 1024 MB; 17,20 MT/GB; 0,80 MT por unidade de crédito.
const CUSTO_GB = 17.20;
const MB_POR_GB = 1024;
const CUSTO_CREDITO = 0.80;
const campos = ["mpesa1", "mpesa2", "mmola", "megas", "credito"];
const formato = new Intl.NumberFormat("pt-PT", {minimumFractionDigits:2,maximumFractionDigits:2});
const moeda = valor => `${formato.format(valor)} MT`;

// Aceita 1234,56; 1234.56; 1.234,56; e 1,234.56.
function lerNumero(texto) {
  let s = texto.trim().replace(/[\s\u00a0]/g, "");
  if (s === "") return 0;
  if (!/^[0-9.,]+$/.test(s)) return NaN;
  const virgula = s.lastIndexOf(",");
  const ponto = s.lastIndexOf(".");
  if (virgula !== -1 && ponto !== -1) {
    const separadorDecimal = virgula > ponto ? "," : ".";
    const separadorMilhar = separadorDecimal === "," ? "." : ",";
    s = s.split(separadorMilhar).join("").replace(separadorDecimal, ".");
  } else if (virgula !== -1) {
    if (s.split(",").length !== 2) return NaN;
    s = s.replace(",", ".");
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return NaN;
  return Number(s);
}

function renderizarParcela(chave, valor, total) {
  const percentual = total > 0 ? valor / total * 100 : 0;
  document.getElementById(chave).textContent = moeda(valor);
  document.getElementById(chave + "Pct").textContent = `${formato.format(percentual)}%`;
  document.getElementById(chave + "Bar").style.width = `${percentual}%`;
}
function limparResultado() {
  document.getElementById("total").innerHTML = `0,00 <small>MT</small>`;
  document.getElementById("status").innerHTML = `<span class="status-dot"></span> À espera dos valores`;
  ["cash", "stock", "credit"].forEach(chave => renderizarParcela(chave, 0, 0));
}
campos.forEach(campo => document.getElementById(campo).addEventListener("input", () => {
  document.getElementById("error").textContent = "";
  limparResultado();
}));

document.getElementById("form").addEventListener("submit", evento => {
  evento.preventDefault();
  const numeros = campos.map(campo => lerNumero(document.getElementById(campo).value));
  if (numeros.some(n => !Number.isFinite(n) || n < 0 || n > 1e12)) {
    document.getElementById("error").textContent = "Introduz apenas números válidos, sem valores negativos.";
    limparResultado();
    return;
  }
  const caixa = numeros[0] + numeros[1] + numeros[2];
  const stock = numeros[3] / MB_POR_GB * CUSTO_GB;
  const credito = numeros[4] * CUSTO_CREDITO;
  const total = caixa + stock + credito;
  document.getElementById("total").innerHTML = `${formato.format(total)} <small>MT</small>`;
  document.getElementById("status").innerHTML = `<span class="status-dot"></span> Cálculo concluído`;
  renderizarParcela("cash", caixa, total);
  renderizarParcela("stock", stock, total);
  renderizarParcela("credit", credito, total);
});
