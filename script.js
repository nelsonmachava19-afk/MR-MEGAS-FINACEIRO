"use strict";
// Fórmulas aprovadas: 1 GB = 1024 MB; 17,20 MT/GB; 0,80 MT por unidade de crédito.
const CUSTO_GB = 17.20;
const MB_POR_GB = 1024;
const CUSTO_CREDITO = 0.80;
const campos = ["mpesa1", "mpesa2", "mmola", "megas", "credito"];
const formato = new Intl.NumberFormat("pt-PT", {minimumFractionDigits:2,maximumFractionDigits:2});
const moeda = valor => `${formato.format(valor)} MT`;
let resultadoActual = null;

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
  resultadoActual = null;
  document.getElementById("exportPng").disabled = true;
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
  resultadoActual = {caixa, stock, credito, total, data: new Date()};
  document.getElementById("exportPng").disabled = false;
  document.getElementById("exportError").textContent = "";
});

// Exportação 100% local: desenha unicamente o relatório de resultados num PNG.
// Não faz captura do formulário ou do site e não usa bibliotecas externas.
function criarRelatorioPng(dados) {
  const largura = 900, altura = 1020, escala = 2;
  const canvas = document.createElement("canvas");
  canvas.width = largura * escala;
  canvas.height = altura * escala;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("O navegador não suporta exportação de imagens.");
  ctx.scale(escala, escala);
  const rect = (x,y,w,h,r,cor) => {
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fill();
  };
  const texto = (valor,x,y,tamanho=24,cor="#f0f5f2",peso=500,alinhar="left") => {
    ctx.fillStyle=cor;
    ctx.font=`${peso} ${tamanho}px Arial, sans-serif`;
    ctx.textAlign=alinhar;
    ctx.fillText(valor,x,y);
  };
  rect(0,0,largura,altura,0,"#101715");
  rect(42,39,72,72,18,"#193d30");
  texto("M",78,90,44,"#69d7a3",800,"center");
  texto("MR MEGAS",137,72,29,"#f0f5f2",800);
  texto("CONTROLO PATRIMONIAL",137,98,15,"#a8bbaf",700);
  rect(42,137,816,1,0,"#304037");
  texto("RESULTADO FINANCEIRO",48,192,21,"#f0f5f2",800);
  texto("Composição do activo operacional",48,224,16,"#98ada1");
  rect(42,252,816,198,18,"#243b2e");
  texto("ACTIVO OPERACIONAL TOTAL",72,307,16,"#b1cfb9",800);
  const totalTexto = moeda(dados.total);
  let size = 52;
  ctx.font=`800 ${size}px Arial, sans-serif`;
  while(ctx.measureText(totalTexto).width>750 && size>28){size-=2;ctx.font=`800 ${size}px Arial, sans-serif`;}
  texto(totalTexto,72,381,size,"#f0f5f2",800);
  rect(72,408,756,1,0,"#43604b");
  texto("●  Cálculo concluído",72,432,15,"#b8d2c0",600);
  const items=[
    {label:"Caixa electrónico",v:dados.caixa,color:"#4acb95"},
    {label:"Stock de megas",v:dados.stock,color:"#94aa9e"},
    {label:"Saldo / Crédito",v:dados.credito,color:"#597b68"}
  ];
  items.forEach((item,i)=>{
    const y=472+i*139;
    rect(42,y,816,121,15,"#1c2922");
    texto(item.label,66,y+37,18,"#98ada1",600);
    texto(moeda(item.v),66,y+76,27,"#f0f5f2",800);
    const pct=dados.total>0 ? item.v/dados.total*100:0;
    texto(`${formato.format(pct)}%`,830,y+60,19,"#a9bcb0",600,"right");
    rect(66,y+99,764,7,4,"#35463a");
    if(pct>0)rect(66,y+99,764*pct/100,7,4,item.color);
  });
  rect(42,902,816,1,0,"#304238");
  const stamp = new Intl.DateTimeFormat("pt-MZ",{dateStyle:"short",timeStyle:"short",timeZone:"Africa/Maputo"}).format(dados.data);
  texto(`Registo: ${stamp} (Maputo)`,48,939,16,"#b8d2c0",600);
  texto("Valores ao custo de aquisição · Não representa lucro líquido",48,971,14,"#98ada1");
  return canvas;
}

document.getElementById("exportPng").addEventListener("click",()=>{
  if(!resultadoActual)return;
  const aviso=document.getElementById("exportError");
  aviso.textContent="";
  try {
    const canvas=criarRelatorioPng(resultadoActual);
    canvas.toBlob(blob=>{
      if(!blob){aviso.textContent="Não foi possível criar o PNG neste navegador.";return;}
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");
      const d=resultadoActual.data;
      const dataArquivo=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      a.href=url;
      a.download=`mr-megas-resultado-${dataArquivo}.png`;
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),15000);
    },"image/png");
  }catch(e){aviso.textContent="Não foi possível exportar o PNG. Experimenta outro navegador.";}
});
