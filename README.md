# MR MEGAS — Controlo Patrimonial V1.1

Painel financeiro estático, responsivo, em dark mode com tons verde-esmeralda. Usa um ícone M minimalista que não depende de imagens externas.

## Fórmulas

- **Caixa electrónico:** M-Pesa 1 + M-Pesa 2 + eMola
- **Stock:** (MB disponíveis ÷ 1024) × 17,20 MT
- **Saldo / Crédito:** saldo nominal disponível em MT × 0,80
- **Activo operacional total:** Caixa + Stock + Crédito

Os valores são calculados ao custo de aquisição. Não representam lucro líquido nem descontam dívidas. Os custos são constantes no ficheiro `script.js`.

## Uso

Abrir `index.html` no navegador, preencher os cinco campos e clicar em **CALCULAR ACTIVO TOTAL**. Campos vazios contam como zero. Aceita vírgula ou ponto decimal.

**Privacidade:** os dados não são guardados no navegador nem enviados para base de dados. Ao actualizar ou sair da página os valores desaparecem. O tipo de letra é solicitado ao Google Fonts; se falhar a rede, o sistema usa uma fonte local automaticamente.

## Publicação no GitHub

1. Criar um repositório (por exemplo `mr-megas-controlo-patrimonial`).
2. Seleccionar **Add file → Upload files**.
3. Enviar `index.html`, `styles.css`, `script.js` e `README.md`.
4. Fazer **Commit changes**.

## Deploy na Vercel

1. Na Vercel, clicar em **Add New → Project**.
2. Importar o repositório do GitHub.
3. Escolher **Framework Preset: Other**. Como é um site estático, não precisa de instalação nem comando de build.
4. Confirmar que os ficheiros estão na raiz do repositório e clicar **Deploy**.

**Nota:** o plano gratuito Hobby da Vercel tem restrições de utilização comercial. Como o painel serve um negócio, confirma que o teu uso cumpre as condições de serviço ou escolhe uma hospedagem estática que permita esse uso.

## Estrutura

```
mr-megas-controlo-patrimonial-v1/
├── index.html
├── styles.css
├── script.js
├── README.md
(sem pasta de imagens necessária)
```

Não requer Node.js, Supabase ou pagamentos recorrentes para funcionar localmente.

## Actualização V1.1

- M-Pesa 1 e M-Pesa 2 lado a lado; eMola na linha seguinte; Stock de megas e Saldo / Crédito lado a lado.
- Ícone M minimalista integrado no próprio HTML (sem imagem externa).
- Botão **EXPORTAR RESULTADO EM PNG**: depois de calcular, guarda apenas o relatório do activo total, parcelas, percentagens e barras com data/hora de Maputo.
- A imagem PNG é criada localmente no navegador usando Canvas, sem servidores, bibliotecas externas ou armazenamento automático.
- Para actualizar um repositório existente, substituir os quatro ficheiros da raiz pelos quatro ficheiros desta versão. Ficheiros antigos na pasta `assets` deixam de ser necessários.
