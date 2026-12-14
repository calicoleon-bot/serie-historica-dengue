# 🛡️ Vigilância Epidemiológica de Itatiaia · Série Histórica Dengue
### Painel Oficial de Monitoramento Epidemiológico em Tempo Real
**Projetado para Deploy Direto na Vercel (Drag & Drop ou Vercel CLI) com Arquitetura de Segurança de Software Sênior**

---

## 📋 Sumário Executivo

Este dashboard foi desenvolvido para consolidar e apresentar publicamente a **Série Histórica de Dengue do Município de Itatiaia/RJ**, conectado diretamente à base de dados oficial no Google Sheets:
- **Base de Dados Oficial (CSV)**: `https://docs.google.com/spreadsheets/d/e/2PACX-1vSwf5od1TRPLHfphAJIe37jw9P7Um4M9R6euXXUxlnLRgVtFGpKLiPe0jKZyOfssQ/pub?output=csv`
- **Padrão Visual**: 100% alinhado com o design system municipal e layout do [Boletim Epidemiológico Geral de Itatiaia](https://boletimepidemio2026restaurado3107.vercel.app/).
- **Sincronização Automática**: Atualização contínua a cada **30 segundos** sempre que a planilha Google for alterada, sem intervenção manual.
- **Estrutura com Diretório `public`**: Configurado com `"outputDirectory": "public"` no `vercel.json` e pasta física `public/` para garantir deploy imediato sem erros na Vercel.

---

## 🚀 Como Fazer o Deploy na Vercel (Arrastando a Pasta)

1. Acesse **[vercel.com](https://vercel.com/)** e faça login na sua conta.
2. Na tela inicial do painel Vercel, clique no botão **"Add New..."** e selecione **"Project"** (ou acesse `vercel.com/new`).
3. Localize a área indicada com o texto **"Deploy a third-party Git repository or Drag and Drop"**.
4. **Arraste a pasta inteira deste projeto** (`SÉRIE HISTÓRICA DENGUE`) diretamente para a área do navegador.
5. A Vercel detectará o arquivo `vercel.json` com o `"outputDirectory": "public"` e a pasta `public/` já pronta. Basta clicar em **"Deploy"**.
6. Em cerca de **5 segundos**, seu dashboard estará publicado com HTTPS ativo e CDN global na Edge.

---

## 🔒 Arquitetura de Defesa e Segurança de Dados (Senior Security Architecture)

1. **Cabeçalhos HTTP de Proteção de Borda (`vercel.json`)**:
   - `Content-Security-Policy (CSP)` estrita
   - `HSTS (max-age=63072000; includeSubDomains; preload)`
   - `X-Frame-Options: DENY` (anti-Clickjacking)
   - `X-Content-Type-Options: nosniff` (anti-MIME sniffing)
   - `Permissions-Policy` restritiva
   - `Referrer-Policy: strict-origin-when-cross-origin`
2. **Defesa contra Formula Injection / CSV Injection (CWE-1236)**:
   - Neutralização de caracteres executáveis (`=`, `+`, `-`, `@`, `\t`, `\r`) via `sanitizeCellValue()`.
3. **Higienização contra XSS (CWE-79)**:
   - Escape de entidades HTML com `escapeHtml()` e nós de texto seguros.
4. **Conformidade com a LGPD**:
   - Expurgo proativo de nomes, endereços e telefones; identificadores anônimos (`#DEN-0001`).
5. **Rate Limiting e Page Visibility**:
   - Cooldown de 5s no botão manual, debounce de 200ms e pausa de sincronização em abas inativas.
6. **Resiliência de Rede Multinível**:
   - Nível 1: Fetch com timestamp no-cache;
   - Nível 2: PapaParse streaming;
   - Nível 3: Proxy CORS de alta disponibilidade;
   - Nível 4: Fail-Safe Defaults com dados mantidos na memória caso haja perda de conexão.

---

## 📁 Estrutura de Arquivos

```text
SÉRIE HISTÓRICA DENGUE/
├── api/
│   └── dados.js            # Vercel Serverless Function Edge (Proxy e roteador seguro por ano/GID)
├── public/                 # Pasta de saída configurada no vercel.json
│   ├── index.html          # HTML5 com CSP, layout alinhado e Seção de Série Histórica
│   ├── styles.css          # Estilização oficial municipal com grid responsivo
│   ├── app.js              # Lógica com multi-seleção de anos, comparativos e gráficos Chart.js
│   └── logo_itatiaia.png   # Logotipo oficial em alta resolução
├── index.html              # Espelho do arquivo em public/
├── styles.css              # Espelho do arquivo em public/
├── app.js                  # Espelho do arquivo em public/
├── logo_itatiaia.png       # Espelho do arquivo em public/
├── vercel.json             # outputDirectory: "public" e cabeçalhos de segurança
├── package.json            # Configuração e metadados do projeto
└── README.md
```

---

## 📊 Recursos da Série Histórica e Diagrama de Controle

1. **Seção 01 - Diagrama de Controle da Dengue (Série Histórica Decenal 2016 a 2026)**:
   - **Metodologia Padrão SUS / Ministério da Saúde (Bortman)**: Monitoramento das 52 Semanas Epidemiológicas (SE 01 a SE 52).
   - **Limiar Epidêmico (Limite Superior)**: $\text{Média Decenal} + 1,96 \times \text{Desvio Padrão}$ (IC 95%).
   - **Canal Endêmico Central**: Média/Mediana histórica esperada para o período sazonal.
   - **Limite Inferior (Zona de Sucesso)**: $\text{Média Decenal} - 1,96 \times \text{Desvio Padrão}$ (piso zero).
   - **As 4 Zonas Epidemiológicas**:
     - 🔴 **Zona de Epidemia**: Valores acima do Limite Superior.
     - 🟡 **Zona de Alerta**: Valores entre a Média e o Limite Superior.
     - 🟢 **Zona de Segurança**: Valores entre o Limite Inferior e a Média.
     - 🔵 **Zona de Sucesso**: Valores abaixo do Limite Inferior.
   - **Curva de Casos Observados**: Linha contínua do ano selecionado (com seletor interativo para comparar qualquer ano da década: 2026, 2025, 2024, etc.).
   - **Diagnóstico em Tempo Real**: Card lateral com status epidemiológico dinâmico da última semana monitorada, limiar de pico e período crítico de sazonalidade.
2. **Quadro Comparativo Consolidado por Ano (Série Histórica Oficial)**:
   - Posicionado abaixo dos Registros Epidemiológicos Anonimizados, com histórico completo de 2016 a 2026 e botão *"Explorar este ano"*.
3. **Filtro Multi-Ano com Comparação Simultânea**:
   - Pílulas de seleção interativa para cada ano (2016 a 2026) e botão *"Todos os Anos"*.
   - Ao selecionar múltiplos anos, os cards de KPI exibem a repartição individual por ano com tags coloridas exclusivas.
4. **Alinhamento Geométrico do Painel "Explore os Dados"**:
   - Grade uniforme com todos os filtros alinhados lado a lado, respeitando as margens do dashboard.
