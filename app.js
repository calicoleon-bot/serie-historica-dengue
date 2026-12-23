/**
 * ==============================================================================
 * Vigilância Epidemiológica de Itatiaia · Série Histórica Dengue
 * Painel Oficial de Monitoramento Epidemiológico em Tempo Real
 * 
 * Engenharia de Software & Segurança de Aplicação:
 * - Série Histórica Completa (2016 em diante, preparado para 2027) com dados oficiais
 * - Suporte nativo a Vercel Serverless Function (/api/dados?ano=YYYY)
 * - Content Security Policy (CSP) Compliance
 * - Modo Comparativo Interanual Avançado (Filtro e Comparação de Múltiplos Anos)
 * - Proteção contra Formula / CSV Injection (CWE-1236)
 * - Sanitização e Defesa contra Cross-Site Scripting (XSS / CWE-79)
 * - Anonimização e Expurgo LGPD (Lei nº 13.709/2018)
 * - Rate Limiting & Cooldown no Cliente (Prevenção contra DoS / Abuso)
 * - Page Visibility API (Pausa inteligente de polling em abas inativas)
 * - Sincronização Automática a cada 30 segundos
 * ==============================================================================
 */

// Série Histórica Oficial de Itatiaia (atualizada automaticamente via sync_dengue_dbf.ps1)
const ALL_YEARS = ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'];
const FIRST_YEAR = ALL_YEARS[0] || '2016';
const LATEST_YEAR = ALL_YEARS[ALL_YEARS.length - 1] || '2026';

// População Oficial Anual de Itatiaia (IBGE / DATASUS / Censo 2022)
const MUNICIPAL_POPULATION = {
    '2016': 30498, '2017': 30740, '2018': 31545, '2019': 31827,
    '2020': 32126, '2021': 32353, '2022': 32380, '2023': 32380,
    '2024': 32380, '2025': 32380, '2026': 32380, '2027': 32380
};

const DIAGRAMA_CONTROLE_BASELINE = [{"se":1,"mediana":0,"q1":0,"limInf":0,"q3":9.26,"limSup":9.26,"years":{"2016":29.51,"2017":3.25,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":9.26,"2024":562.08,"2025":0,"2026":3.09}},{"se":2,"mediana":0,"q1":0,"limInf":0,"q3":0,"limSup":0,"years":{"2016":19.67,"2017":6.51,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":0,"2024":574.43,"2025":0,"2026":0}},{"se":3,"mediana":3.09,"q1":0,"limInf":0,"q3":3.11,"limSup":3.11,"years":{"2016":39.35,"2017":6.51,"2018":0,"2019":0,"2020":3.11,"2021":0,"2022":3.09,"2023":3.09,"2024":741.2,"2025":0,"2026":3.09}},{"se":4,"mediana":0,"q1":0,"limInf":0,"q3":6.23,"limSup":6.23,"years":{"2016":36.07,"2017":9.76,"2018":0,"2019":0,"2020":6.23,"2021":0,"2022":0,"2023":0,"2024":846.2,"2025":0,"2026":0}},{"se":5,"mediana":3.09,"q1":0,"limInf":0,"q3":15.56,"limSup":15.56,"years":{"2016":72.14,"2017":6.51,"2018":0,"2019":0,"2020":15.56,"2021":0,"2022":0,"2023":6.18,"2024":611.49,"2025":3.09,"2026":0}},{"se":6,"mediana":0,"q1":0,"limInf":0,"q3":9.26,"limSup":9.26,"years":{"2016":114.76,"2017":6.51,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":3.09,"2024":565.16,"2025":9.26,"2026":3.09}},{"se":7,"mediana":3.09,"q1":0,"limInf":0,"q3":3.14,"limSup":3.14,"years":{"2016":81.97,"2017":6.51,"2018":0,"2019":3.14,"2020":0,"2021":0,"2022":3.09,"2023":3.09,"2024":648.55,"2025":0,"2026":0}},{"se":8,"mediana":3.09,"q1":0,"limInf":0,"q3":15.44,"limSup":15.44,"years":{"2016":104.92,"2017":6.51,"2018":3.17,"2019":0,"2020":3.11,"2021":0,"2022":3.09,"2023":15.44,"2024":713.4,"2025":0,"2026":0}},{"se":9,"mediana":3.09,"q1":0,"limInf":0,"q3":9.26,"limSup":9.26,"years":{"2016":81.97,"2017":0,"2018":0,"2019":0,"2020":0,"2021":0,"2022":3.09,"2023":9.26,"2024":716.49,"2025":3.09,"2026":0}},{"se":10,"mediana":0,"q1":0,"limInf":0,"q3":6.23,"limSup":6.23,"years":{"2016":114.76,"2017":13.01,"2018":0,"2019":3.14,"2020":6.23,"2021":0,"2022":0,"2023":0,"2024":497.22,"2025":0,"2026":6.18}},{"se":11,"mediana":3.11,"q1":0,"limInf":0,"q3":6.18,"limSup":6.18,"years":{"2016":108.2,"2017":9.76,"2018":0,"2019":0,"2020":3.11,"2021":0,"2022":0,"2023":6.18,"2024":432.37,"2025":6.18,"2026":0}},{"se":12,"mediana":3.11,"q1":0,"limInf":0,"q3":30.88,"limSup":30.88,"years":{"2016":65.58,"2017":6.51,"2018":0,"2019":6.28,"2020":3.11,"2021":0,"2022":0,"2023":30.88,"2024":370.6,"2025":3.09,"2026":0}},{"se":13,"mediana":3.09,"q1":0,"limInf":0,"q3":33.97,"limSup":33.97,"years":{"2016":134.44,"2017":0,"2018":0,"2019":6.28,"2020":0,"2021":0,"2022":3.09,"2023":33.97,"2024":240.89,"2025":0,"2026":0}},{"se":14,"mediana":3.11,"q1":3.09,"limInf":3.09,"q3":37.06,"limSup":37.06,"years":{"2016":65.58,"2017":0,"2018":0,"2019":3.14,"2020":3.11,"2021":3.09,"2022":0,"2023":37.06,"2024":250.15,"2025":3.09,"2026":0}},{"se":15,"mediana":9.26,"q1":3.09,"limInf":3.09,"q3":21.62,"limSup":21.62,"years":{"2016":59.02,"2017":3.25,"2018":0,"2019":3.14,"2020":0,"2021":3.09,"2022":9.26,"2023":21.62,"2024":228.54,"2025":9.26,"2026":0}},{"se":16,"mediana":0,"q1":0,"limInf":0,"q3":61.77,"limSup":61.77,"years":{"2016":26.23,"2017":0,"2018":0,"2019":0,"2020":0,"2021":0,"2022":3.09,"2023":61.77,"2024":234.71,"2025":0,"2026":0}},{"se":17,"mediana":6.28,"q1":3.11,"limInf":3.11,"q3":89.56,"limSup":89.56,"years":{"2016":22.95,"2017":3.25,"2018":0,"2019":6.28,"2020":3.11,"2021":9.27,"2022":6.18,"2023":89.56,"2024":142.06,"2025":3.09,"2026":0}},{"se":18,"mediana":6.18,"q1":0,"limInf":0,"q3":64.85,"limSup":64.85,"years":{"2016":22.95,"2017":3.25,"2018":0,"2019":18.85,"2020":0,"2021":0,"2022":6.18,"2023":64.85,"2024":145.15,"2025":3.09,"2026":0}},{"se":19,"mediana":18.53,"q1":0,"limInf":0,"q3":49.41,"limSup":49.41,"years":{"2016":16.39,"2017":0,"2018":0,"2019":21.99,"2020":0,"2021":0,"2022":9.26,"2023":49.41,"2024":151.33,"2025":18.53,"2026":3.09}},{"se":20,"mediana":12.35,"q1":3.09,"limInf":3.09,"q3":37.06,"limSup":37.06,"years":{"2016":6.56,"2017":0,"2018":0,"2019":6.28,"2020":0,"2021":3.09,"2022":12.35,"2023":37.06,"2024":92.65,"2025":12.35,"2026":0}},{"se":21,"mediana":12.35,"q1":3.11,"limInf":3.11,"q3":52.5,"limSup":52.5,"years":{"2016":16.39,"2017":0,"2018":0,"2019":21.99,"2020":3.11,"2021":0,"2022":12.35,"2023":52.5,"2024":117.36,"2025":12.35,"2026":0}},{"se":22,"mediana":15.71,"q1":3.09,"limInf":3.09,"q3":21.62,"limSup":21.62,"years":{"2016":6.56,"2017":0,"2018":0,"2019":15.71,"2020":0,"2021":3.09,"2022":6.18,"2023":18.53,"2024":83.38,"2025":21.62,"2026":0}},{"se":23,"mediana":9.26,"q1":3.14,"limInf":3.14,"q3":27.79,"limSup":27.79,"years":{"2016":9.84,"2017":0,"2018":0,"2019":3.14,"2020":0,"2021":9.27,"2022":6.18,"2023":27.79,"2024":64.85,"2025":9.26,"2026":3.09}},{"se":24,"mediana":6.18,"q1":0,"limInf":0,"q3":24.71,"limSup":24.71,"years":{"2016":0,"2017":6.51,"2018":0,"2019":6.28,"2020":0,"2021":3.09,"2022":6.18,"2023":55.59,"2024":24.71,"2025":0,"2026":0}},{"se":25,"mediana":6.28,"q1":0,"limInf":0,"q3":15.44,"limSup":15.44,"years":{"2016":0,"2017":0,"2018":0,"2019":6.28,"2020":0,"2021":12.36,"2022":3.09,"2023":27.79,"2024":15.44,"2025":0,"2026":0}},{"se":26,"mediana":3.09,"q1":0,"limInf":0,"q3":15.44,"limSup":15.44,"years":{"2016":0,"2017":0,"2018":0,"2019":6.28,"2020":0,"2021":3.09,"2022":0,"2023":15.44,"2024":18.53,"2025":0,"2026":0}},{"se":27,"mediana":3.11,"q1":0,"limInf":0,"q3":12.35,"limSup":12.35,"years":{"2016":0,"2017":0,"2018":0,"2019":3.14,"2020":3.11,"2021":0,"2022":0,"2023":12.35,"2024":12.35,"2025":0,"2026":0}},{"se":28,"mediana":3.11,"q1":0,"limInf":0,"q3":9.26,"limSup":9.26,"years":{"2016":0,"2017":0,"2018":3.17,"2019":3.14,"2020":3.11,"2021":0,"2022":3.09,"2023":27.79,"2024":9.26,"2025":0,"2026":0}},{"se":29,"mediana":3.11,"q1":0,"limInf":0,"q3":24.71,"limSup":24.71,"years":{"2016":0,"2017":0,"2018":0,"2019":3.14,"2020":3.11,"2021":0,"2022":0,"2023":24.71,"2024":27.79,"2025":0,"2026":0}},{"se":30,"mediana":6.28,"q1":6.18,"limInf":6.18,"q3":9.34,"limSup":9.34,"years":{"2016":0,"2017":6.51,"2018":0,"2019":6.28,"2020":9.34,"2021":0,"2022":6.18,"2023":9.26,"2024":24.71,"2025":6.18,"2026":0}},{"se":31,"mediana":3.09,"q1":0,"limInf":0,"q3":18.53,"limSup":18.53,"years":{"2016":0,"2017":3.25,"2018":0,"2019":0,"2020":3.11,"2021":0,"2022":3.09,"2023":18.53,"2024":33.97,"2025":3.09,"2026":0}},{"se":32,"mediana":0,"q1":0,"limInf":0,"q3":18.53,"limSup":18.53,"years":{"2016":6.56,"2017":3.25,"2018":0,"2019":0,"2020":0,"2021":0,"2022":3.09,"2023":18.53,"2024":40.15,"2025":0,"2026":0}},{"se":33,"mediana":0,"q1":0,"limInf":0,"q3":12.35,"limSup":12.35,"years":{"2016":0,"2017":0,"2018":3.17,"2019":6.28,"2020":0,"2021":0,"2022":0,"2023":21.62,"2024":12.35,"2025":0,"2026":0}},{"se":34,"mediana":0,"q1":0,"limInf":0,"q3":9.27,"limSup":9.27,"years":{"2016":0,"2017":0,"2018":3.17,"2019":0,"2020":0,"2021":9.27,"2022":0,"2023":9.26,"2024":24.71,"2025":0,"2026":0}},{"se":35,"mediana":3.09,"q1":0,"limInf":0,"q3":12.35,"limSup":12.35,"years":{"2016":0,"2017":0,"2018":0,"2019":0,"2020":0,"2021":6.18,"2022":0,"2023":12.35,"2024":15.44,"2025":3.09,"2026":0}},{"se":36,"mediana":0,"q1":0,"limInf":0,"q3":21.62,"limSup":21.62,"years":{"2016":3.28,"2017":0,"2018":0,"2019":0,"2020":0,"2021":6.18,"2022":0,"2023":24.71,"2024":21.62,"2025":0,"2026":0}},{"se":37,"mediana":3.09,"q1":0,"limInf":0,"q3":21.62,"limSup":21.62,"years":{"2016":0,"2017":6.51,"2018":0,"2019":0,"2020":0,"2021":0,"2022":3.09,"2023":33.97,"2024":21.62,"2025":9.26,"2026":0}},{"se":38,"mediana":0,"q1":0,"limInf":0,"q3":15.44,"limSup":15.44,"years":{"2016":0,"2017":0,"2018":0,"2019":0,"2020":0,"2021":0,"2022":3.09,"2023":37.06,"2024":15.44,"2025":0,"2026":0}},{"se":39,"mediana":3.09,"q1":0,"limInf":0,"q3":9.27,"limSup":9.27,"years":{"2016":0,"2017":3.25,"2018":0,"2019":0,"2020":0,"2021":9.27,"2022":3.09,"2023":6.18,"2024":33.97,"2025":0,"2026":0}},{"se":40,"mediana":0,"q1":0,"limInf":0,"q3":6.18,"limSup":6.18,"years":{"2016":3.28,"2017":3.25,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":6.18,"2024":3.09,"2025":6.18,"2026":0}},{"se":41,"mediana":0,"q1":0,"limInf":0,"q3":3.09,"limSup":3.09,"years":{"2016":0,"2017":0,"2018":3.17,"2019":0,"2020":0,"2021":0,"2022":0,"2023":6.18,"2024":3.09,"2025":0,"2026":0}},{"se":42,"mediana":0,"q1":0,"limInf":0,"q3":3.09,"limSup":3.09,"years":{"2016":3.28,"2017":0,"2018":0,"2019":0,"2020":0,"2021":0,"2022":3.09,"2023":6.18,"2024":0,"2025":0,"2026":0}},{"se":43,"mediana":0,"q1":0,"limInf":0,"q3":6.18,"limSup":6.18,"years":{"2016":0,"2017":0,"2018":0,"2019":0,"2020":0,"2021":0,"2022":3.09,"2023":33.97,"2024":6.18,"2025":0,"2026":0}},{"se":44,"mediana":0,"q1":0,"limInf":0,"q3":6.18,"limSup":6.18,"years":{"2016":0,"2017":0,"2018":0,"2019":0,"2020":3.11,"2021":0,"2022":0,"2023":33.97,"2024":6.18,"2025":0,"2026":6.18}},{"se":45,"mediana":3.09,"q1":0,"limInf":0,"q3":9.26,"limSup":9.26,"years":{"2016":0,"2017":3.25,"2018":3.17,"2019":0,"2020":3.11,"2021":0,"2022":3.09,"2023":27.79,"2024":9.26,"2025":0,"2026":0}},{"se":46,"mediana":0,"q1":0,"limInf":0,"q3":3.09,"limSup":3.09,"years":{"2016":0,"2017":0,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":74.12,"2024":3.09,"2025":0,"2026":3.09}},{"se":47,"mediana":0,"q1":0,"limInf":0,"q3":9.26,"limSup":9.26,"years":{"2016":0,"2017":6.51,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":46.32,"2024":9.26,"2025":0,"2026":9.26}},{"se":48,"mediana":3.09,"q1":0,"limInf":0,"q3":3.14,"limSup":3.14,"years":{"2016":0,"2017":0,"2018":0,"2019":3.14,"2020":3.11,"2021":0,"2022":0,"2023":71.03,"2024":3.09,"2025":0,"2026":18.53}},{"se":49,"mediana":0,"q1":0,"limInf":0,"q3":0,"limSup":0,"years":{"2016":0,"2017":0,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":157.5,"2024":0,"2025":0,"2026":0}},{"se":50,"mediana":3.14,"q1":0,"limInf":0,"q3":6.18,"limSup":6.18,"years":{"2016":0,"2017":0,"2018":0,"2019":3.14,"2020":0,"2021":6.18,"2022":0,"2023":342.8,"2024":6.18,"2025":0,"2026":3.09}},{"se":51,"mediana":0,"q1":0,"limInf":0,"q3":3.09,"limSup":3.09,"years":{"2016":0,"2017":0,"2018":0,"2019":0,"2020":0,"2021":3.09,"2022":0,"2023":416.92,"2024":3.09,"2025":0,"2026":0}},{"se":52,"mediana":0,"q1":0,"limInf":0,"q3":6.18,"limSup":6.18,"years":{"2016":0,"2017":3.25,"2018":0,"2019":0,"2020":0,"2021":0,"2022":0,"2023":518.84,"2024":6.18,"2025":3.09,"2026":0}}];

// Série Histórica Oficial Consolidada por Ano
const HISTORICAL_SERIES_STATS = [{"ano":"2016","notif":637,"conf":153,"desc":244,"taxa":"24.0%","topBairro":"VILA FLORIDA","status":"Epidêmico","statusClass":"tag-danger"},{"ano":"2017","notif":49,"conf":1,"desc":7,"taxa":"2.0%","topBairro":"PENEDO","status":"Controle","statusClass":"tag-success"},{"ano":"2018","notif":27,"conf":2,"desc":21,"taxa":"7.4%","topBairro":"PENEDO","status":"Controle","statusClass":"tag-success"},{"ano":"2019","notif":147,"conf":53,"desc":94,"taxa":"36.1%","topBairro":"CAMPO ALEGRE","status":"Alerta","statusClass":"tag-warning"},{"ano":"2020","notif":60,"conf":25,"desc":34,"taxa":"41.7%","topBairro":"VILA MAIA","status":"Controle","statusClass":"tag-success"},{"ano":"2021","notif":54,"conf":4,"desc":25,"taxa":"7.4%","topBairro":"JARDIM ITATIAIA","status":"Controle","statusClass":"tag-success"},{"ano":"2022","notif":184,"conf":13,"desc":142,"taxa":"7.1%","topBairro":"CAMPO ALEGRE","status":"Alerta","statusClass":"tag-warning"},{"ano":"2023","notif":1570,"conf":454,"desc":759,"taxa":"28.9%","topBairro":"CAMPO ALEGRE","status":"Epidêmico","statusClass":"tag-danger"},{"ano":"2024","notif":5322,"conf":2511,"desc":2209,"taxa":"47.2%","topBairro":"PENEDO","status":"Epidêmico","statusClass":"tag-danger"},{"ano":"2025","notif":426,"conf":24,"desc":378,"taxa":"5.6%","topBairro":"PENEDO","status":"Alerta","statusClass":"tag-warning"},{"ano":"2026","notif":265,"conf":16,"desc":245,"taxa":"6.0%","topBairro":"PENEDO","status":"Alerta","statusClass":"tag-warning"}];
// Registrar plugins Chart.js
if (typeof ChartDataLabels !== "undefined") {
    Chart.register(ChartDataLabels);
}

let rawData = [];
let filteredData = [];
let chartInstances = {};
let currentPage = 1;
const rowsPerPage = 15;
let autoSyncTimer = null;
let secondsLeft = 30;
let lastManualRefresh = 0;
const MANUAL_REFRESH_COOLDOWN_MS = 4000;

// Cache local por ano para alternância instantânea sem refetch
const yearRecordsCache = {};

// Estado da Seleção de Anos (Modo Comparativo Multi-Ano)
let availableYears = [...ALL_YEARS];
let selectedYears = ["2016"]; // Padrão: 2016 carregado, com todos disponíveis para seleção e comparação

// Paleta Oficial Municipal de Itatiaia e Cores Comparativas Interanuais
const PALETTE = {
    accent: '#039147',
    accentStrong: '#0a522d',
    accentSoft: '#e8f4ec',
    warning: '#bb9d23',
    danger: '#b9424d',
    muted: '#5f7069',
    chartColors: [
        '#039147', '#2563eb', '#ea580c', '#9333ea', '#0d9488', 
        '#dc2626', '#16a34a', '#89c040', '#475569', '#0284c7'
    ],
    yearColors: {
        '2016': '#039147',
        '2017': '#2563eb',
        '2018': '#ea580c',
        '2019': '#9333ea',
        '2020': '#0d9488',
        '2021': '#bb9d23',
        '2022': '#6366f1',
        '2023': '#ec4899',
        '2024': '#dc2626',
        '2025': '#14b8a6',
        '2026': '#8b5cf6',
        '2027': '#f59e0b'
    }
};

function getYearColor(yearStr, idx) {
    if (PALETTE.yearColors[yearStr]) return PALETTE.yearColors[yearStr];
    return PALETTE.chartColors[idx % PALETTE.chartColors.length];
}

const DATALABEL_DEFAULTS = {
    color: '#203e33',
    font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 11 },
    formatter: function(value) {
        return value > 0 ? Number(value).toLocaleString('pt-BR') : '';
    }
};

// ==============================================================================
// 1. INICIALIZAÇÃO DO DASHBOARD
// ==============================================================================

document.addEventListener("DOMContentLoaded", () => {
    initDashboard();
    setupEvents();
    setupVisibilitySync();
    renderHistoricalSeriesSection();
});

function initDashboard() {
    try {
        localStorage.removeItem('geo_cache_itatiaia_v1');
    } catch (e) {}
    syncDynamicYearLabels();
    renderYearPills();
    initGeoMap();
    loadActiveYearsData();
    startAutoSyncTimer();
}

function syncDynamicYearLabels() {
    const descEl = document.getElementById('serie-range-desc');
    if (descEl) descEl.textContent = `${FIRST_YEAR} a ${LATEST_YEAR}`;
    const subEl = document.getElementById('serie-range-subtitle');
    if (subEl) subEl.textContent = `${FIRST_YEAR}-${LATEST_YEAR}`;
    const eyeEl = document.getElementById('serie-range-eyebrow');
    if (eyeEl) eyeEl.textContent = `${FIRST_YEAR} a ${LATEST_YEAR}`;
}

function startAutoSyncTimer() {
    if (autoSyncTimer) clearInterval(autoSyncTimer);
    secondsLeft = 30;
    updateSyncLabel();

    autoSyncTimer = setInterval(() => {
        if (document.hidden) return;
        secondsLeft--;
        updateSyncLabel();

        if (secondsLeft <= 0) {
            // Invalida cache do ano mais recente e dos anos selecionados para buscar novas notificações
            delete yearRecordsCache[LATEST_YEAR];
            selectedYears.forEach(y => delete yearRecordsCache[y]);
            loadActiveYearsData();
            secondsLeft = 30;
        }
    }, 1000);
}

function updateSyncLabel() {
    const label = document.getElementById("auto-sync-label");
    if (label) {
        label.textContent = `Atualização automática em ${secondsLeft}s`;
    }
}

function setupVisibilitySync() {
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && secondsLeft <= 5) {
            loadActiveYearsData();
            secondsLeft = 30;
        }
    });
}

function setupEvents() {
    const searchInput = document.getElementById("filter-search");
    if (searchInput) {
        let debounceTimeout = null;
        searchInput.addEventListener("input", () => {
            clearTimeout(debounceTimeout);
            debounceTimeout = setTimeout(() => {
                currentPage = 1;
                applyFilters();
            }, 200);
        });
    }

        const selectDiagAno = document.getElementById("select-diagrama-ano");
    if (selectDiagAno) {
        selectDiagAno.addEventListener("change", (e) => {
            const yr = e.target.value;
            if (!yearRecordsCache[yr]) {
                fetchYearData(yr).then(() => renderDiagramaControle(yr)).catch(() => renderDiagramaControle(yr));
            } else {
                renderDiagramaControle(yr);
            }
        });
    }

    const selectFilters = ["filter-mes", "filter-bairro", "filter-sexo", "filter-class"];
    selectFilters.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener("change", () => {
                currentPage = 1;
                applyFilters();
            });
        }
    });
}

// ==============================================================================
// 2. SEÇÃO DEDICADA: SÉRIE HISTÓRICA DA DENGUE (DECENAL 2016 A 2026)
// ==============================================================================

// ==============================================================================
// 2. DIAGRAMA DE CONTROLE DA DENGUE (SÉRIE HISTÓRICA DECENAL 2016 A 2026)
// Regras e Metodologia Oficial da Vigilância em Saúde (Padrão SUS / Ministério da Saúde)
// ==============================================================================


// Estado dos Filtros Clínicos em Gráficos (Modificações 04/11/2026)
let filterMesStatus = 'ambos';      // 'ambos' | 'confirmados' | 'descartados'
let filterSemanaStatus = 'ambos';   // 'ambos' | 'confirmados' | 'descartados'
let filterBairroStatus = 'ambos';   // 'ambos' | 'confirmados' | 'descartados'

function setStatusFilterMes(status) {
    filterMesStatus = status;
    document.querySelectorAll('#pills-status-mes .chart-filter-pill').forEach(btn => {
        btn.classList.toggle('is-active', btn.getAttribute('data-status') === status);
    });
    renderChartMes();
}

function setStatusFilterSemana(status) {
    filterSemanaStatus = status;
    document.querySelectorAll('#pills-status-semana .chart-filter-pill').forEach(btn => {
        btn.classList.toggle('is-active', btn.getAttribute('data-status') === status);
    });
    renderChartSemana();
}

function setStatusFilterBairro(status) {
    filterBairroStatus = status;
    document.querySelectorAll('#pills-status-bairro .chart-filter-pill').forEach(btn => {
        btn.classList.toggle('is-active', btn.getAttribute('data-status') === status);
    });
    renderChartBairro();
}

// ==============================================================================
// 2. DIAGRAMA DE CONTROLE DA DENGUE (NOTA TÉCNICA Nº 1/2023 MS)
//    Multi-ano (Linha Contínua, Sobreposto e Lado a Lado) + Zoom Nativo + Download
// ==============================================================================

let diagramSelectedYears = [LATEST_YEAR];
let diagramViewMode = 'continuo'; // 'continuo' | 'sobreposto' | 'lado-a-lado'
let sideBySideChartInstances = [];

const DIAGRAM_MULTI_COLORS = {
    '2027': '#e11d48',
    '2026': '#0f172a',
    '2025': '#0284c7',
    '2024': '#9333ea',
    '2023': '#db2777',
    '2022': '#0d9488',
    '2021': '#ca8a04',
    '2020': '#4f46e5',
    '2019': '#059669',
    '2018': '#ea580c',
    '2017': '#2563eb',
    '2016': '#475569'
};

function getDiagramYearColor(yearStr, idx) {
    if (diagramSelectedYears.length <= 1) return '#0f172a';
    return DIAGRAM_MULTI_COLORS[yearStr] || PALETTE.chartColors[idx % PALETTE.chartColors.length];
}

function renderDiagramYearPills() {
    const container = document.getElementById("diagram-year-pills");
    if (!container) return;

    container.innerHTML = "";
    const showMultiColors = diagramViewMode === 'sobreposto' && diagramSelectedYears.length > 1;

    ALL_YEARS.forEach((yr, idx) => {
        const isActive = diagramSelectedYears.includes(yr);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "diagram-year-pill" + (isActive ? " is-active" : "");
        btn.setAttribute("data-year", yr);
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");

        if (isActive) {
            const activeColor = showMultiColors ? getDiagramYearColor(yr, idx) : '#039147';
            btn.style.backgroundColor = activeColor;
            btn.style.borderColor = activeColor;
            btn.style.color = '#ffffff';
            btn.innerHTML = showMultiColors
                ? `<span class="diagram-year-dot"></span>${yr}`
                : yr;
        } else {
            btn.textContent = yr;
        }

        btn.addEventListener("click", () => toggleDiagramYear(yr));
        container.appendChild(btn);
    });
}

function toggleDiagramYear(yearStr) {
    const yr = String(yearStr);
    const exists = diagramSelectedYears.includes(yr);

    if (exists) {
        if (diagramSelectedYears.length <= 1) return; // Mantém ao menos 1 ano selecionado
        diagramSelectedYears = diagramSelectedYears.filter(y => y !== yr);
    } else {
        diagramSelectedYears = [...diagramSelectedYears, yr].sort((a, b) => Number(a) - Number(b));
    }

    renderDiagramYearPills();
    renderDiagramaControle();

    if (!exists && (!yearRecordsCache[yr] || yearRecordsCache[yr].length === 0)) {
        fetchYearData(yr).then(() => renderDiagramaControle()).catch(() => {});
    }
}

function setDiagramViewMode(mode) {
    if (!['continuo', 'sobreposto', 'lado-a-lado'].includes(mode)) return;
    diagramViewMode = mode;
    document.querySelectorAll('#pills-diagram-mode .chart-filter-pill').forEach(btn => {
        btn.classList.toggle('is-active', btn.getAttribute('data-mode') === mode);
    });
    renderDiagramYearPills();
    renderDiagramaControle();
}

function renderHistoricalSeriesSection() {
    renderDiagramYearPills();
    renderDiagramaControle();
    renderHistoricalTable();
}

function destroySideBySideDiagrams() {
    sideBySideChartInstances.forEach(item => {
        if (item && item.chart) {
            try { item.chart.destroy(); } catch (e) {}
        }
    });
    sideBySideChartInstances = [];
}

function enableDiagramWheelZoom(canvas, chart, maxIdxOverride = null) {
    if (!canvas || !chart) return;

    if (canvas._wheelZoomHandler) {
        canvas.removeEventListener('wheel', canvas._wheelZoomHandler);
    }

    const getMaxIdx = () => {
        if (typeof maxIdxOverride === 'number' && maxIdxOverride > 0) return maxIdxOverride;
        return (chart.data && chart.data.labels && chart.data.labels.length > 1)
            ? chart.data.labels.length - 1
            : 51;
    };

    canvas._wheelZoomHandler = function(e) {
        // Bloqueia rolagem vertical da página enquanto o cursor estiver dentro do gráfico
        e.preventDefault();
        if (!chart || !chart.scales || !chart.scales.x) return;

        const maxLimit = getMaxIdx();
        const currentMin = typeof chart.options.scales.x.min === 'number' ? chart.options.scales.x.min : 0;
        const currentMax = typeof chart.options.scales.x.max === 'number' ? chart.options.scales.x.max : maxLimit;
        const currentRange = currentMax - currentMin;

        // e.deltaY < 0 = scroll para cima (Zoom In / Aproxima)
        // e.deltaY > 0 = scroll para baixo (Zoom Out / Afasta)
        const zoomFactor = e.deltaY < 0 ? 0.72 : 1.38;
        let newRange = Math.round(currentRange * zoomFactor);
        newRange = Math.max(4, Math.min(maxLimit, newRange));

        // Focaliza o zoom na posição horizontal do ponteiro do mouse
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const chartArea = chart.chartArea;
        const ratio = chartArea ? Math.max(0, Math.min(1, (mouseX - chartArea.left) / (chartArea.right - chartArea.left))) : 0.5;

        let newMin = Math.round(currentMin + (currentRange - newRange) * ratio);
        let newMax = newMin + newRange;

        if (newMin < 0) {
            newMin = 0;
            newMax = Math.min(maxLimit, newRange);
        }
        if (newMax > maxLimit) {
            newMax = maxLimit;
            newMin = Math.max(0, maxLimit - newRange);
        }

        chart.options.scales.x.min = newMin;
        chart.options.scales.x.max = newMax;
        chart.update('none');
    };

    canvas.addEventListener('wheel', canvas._wheelZoomHandler, { passive: false });

    // Duplo clique sobre o canvas restaura visão integral do gráfico
    canvas.ondblclick = function() {
        const maxLimit = getMaxIdx();
        chart.options.scales.x.min = 0;
        chart.options.scales.x.max = maxLimit;
        chart.update();
    };
}

function resetDiagramZoom() {
    const mainChart = chartInstances.diagramaControle;
    if (mainChart) {
        const maxLimit = (mainChart.data && mainChart.data.labels && mainChart.data.labels.length > 1)
            ? mainChart.data.labels.length - 1
            : 51;
        mainChart.options.scales.x.min = 0;
        mainChart.options.scales.x.max = maxLimit;
        mainChart.update();
    }
    sideBySideChartInstances.forEach(item => {
        if (item && item.chart) {
            item.chart.options.scales.x.min = 0;
            item.chart.options.scales.x.max = 51;
            item.chart.update();
        }
    });
}

function resetMiniDiagramZoom(yearStr) {
    const found = sideBySideChartInstances.find(item => item.year === String(yearStr));
    if (!found || !found.chart) return;
    found.chart.options.scales.x.min = 0;
    found.chart.options.scales.x.max = 51;
    found.chart.update();
}

function getYearObservedData(yearStr) {
    const yr = String(yearStr);
    const nextYr = String(Number(yr) + 1);
    const targetPop = (typeof MUNICIPAL_POPULATION !== 'undefined' && MUNICIPAL_POPULATION[yr])
        ? MUNICIPAL_POPULATION[yr]
        : 32380;

    // Só recalcula dinamicamente em memória quando o ano está completo no cache
    // (para anos anteriores ao mais recente, também requer o ano seguinte para casos com início de sintomas em dez. notificados em jan.)
    const hasCompleteLiveSet = Boolean(
        yearRecordsCache[yr] &&
        yearRecordsCache[yr].length > 0 &&
        (yr === LATEST_YEAR || (yearRecordsCache[nextYr] && yearRecordsCache[nextYr].length > 0))
    );

    const weeklyCounts = new Array(53).fill(0);
    let hasLiveRecords = false;

    if (hasCompleteLiveSet) {
        const pools = [yearRecordsCache[yr]];
        if (yr !== LATEST_YEAR && yearRecordsCache[nextYr]) {
            pools.push(yearRecordsCache[nextYr]);
        }
        pools.forEach(pool => {
            pool.forEach(r => {
                const anoPri = String(r.ANO_PRI || r.ANO || "");
                const sePri = parseInt(r.SEMANA_PRI !== undefined ? r.SEMANA_PRI : r.SEMANA, 10);
                if (anoPri === yr && sePri >= 1 && sePri <= 52) {
                    hasLiveRecords = true;
                    // Critério oficial SINAN / NT 1/2023 MS: Casos Prováveis (exclui Descartados) residentes em Itatiaia por Primeiros Sintomas
                    const cl = String(r.CLASSIFICACAO || "").toUpperCase();
                    const mun = String(r.MUNICIPIO || "").toUpperCase();
                    if (!cl.includes("DESCART") && mun.includes("ITATIAIA")) {
                        weeklyCounts[sePri]++;
                    }
                }
            });
        });
    }

    const rates = DIAGRAMA_CONTROLE_BASELINE.map(d => {
        if (hasLiveRecords) {
            const cnt = weeklyCounts[d.se];
            return Number(((cnt / targetPop) * 100000).toFixed(2));
        }
        const yData = d.years && d.years[yr] !== undefined ? d.years[yr] : null;
        return yData !== null ? yData : 0;
    });

    const counts = DIAGRAMA_CONTROLE_BASELINE.map((d, idx) => {
        return hasLiveRecords ? weeklyCounts[d.se] : Math.round((rates[idx] * targetPop) / 100000);
    });

    return { rates, counts, hasLiveRecords, pop: targetPop };
}

function classifyDiagramZone(obs, sup, med, inf) {
    if (obs > sup) {
        return {
            text: 'ZONA DE EPIDEMIA (Acima do Limiar Epidêmico Q3)',
            short: 'Epidemia',
            color: '#dc2626',
            bg: '#fef2f2'
        };
    } else if (obs > med) {
        return {
            text: 'ZONA DE ALERTA (Acima da Mediana Histórica)',
            short: 'Alerta',
            color: '#d97706',
            bg: '#fffbeb'
        };
    } else if (obs < inf) {
        return {
            text: 'ZONA DE SUCESSO (Abaixo do Limite Inferior Q1)',
            short: 'Sucesso',
            color: '#2563eb',
            bg: '#eff6ff'
        };
    }
    return {
        text: 'ZONA DE SEGURANÇA (Dentro do Canal Endêmico)',
        short: 'Segurança',
        color: '#039147',
        bg: '#ecfdf5'
    };
}

// Plugin leve para desenhar divisórias sutis entre anos no modo "Linha Contínua"
const diagramYearDividerPlugin = {
    id: 'diagramYearDivider',
    afterDatasetsDraw(chart) {
        const years = chart.options.plugins && chart.options.plugins.diagramYearDivider
            ? chart.options.plugins.diagramYearDivider.years
            : null;
        if (!years || years.length <= 1) return;

        const { ctx, chartArea, scales } = chart;
        if (!chartArea || !scales || !scales.x) return;

        ctx.save();
        const visMin = typeof scales.x.min === 'number' ? scales.x.min : 0;
        const visMax = typeof scales.x.max === 'number' ? scales.x.max : (years.length * 52 - 1);

        years.forEach((yr, yrIdx) => {
            const startIdx = yrIdx * 52;
            const endIdx = startIdx + 51;

            // Desenha divisória vertical tracejada no início de cada ano subsequente
            if (yrIdx > 0 && startIdx >= visMin && startIdx <= visMax) {
                const xPos = scales.x.getPixelForValue(startIdx);
                if (Number.isFinite(xPos) && xPos >= chartArea.left && xPos <= chartArea.right) {
                    ctx.beginPath();
                    ctx.setLineDash([4, 4]);
                    ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
                    ctx.lineWidth = 1.4;
                    ctx.moveTo(xPos, chartArea.top);
                    ctx.lineTo(xPos, chartArea.bottom);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
            }

            // Rótulo discreto do ano no topo do segmento visível
            if (endIdx < visMin || startIdx > visMax) return;
            const clampedStart = Math.max(startIdx, visMin);
            const clampedEnd = Math.min(endIdx, visMax);
            const xStart = scales.x.getPixelForValue(clampedStart);
            const xEnd = scales.x.getPixelForValue(clampedEnd);
            if (!Number.isFinite(xStart) || !Number.isFinite(xEnd)) return;
            const visLeft = Math.max(chartArea.left, xStart);
            const visRight = Math.min(chartArea.right, xEnd);
            if (visRight - visLeft > 36) {
                const midX = (visLeft + visRight) / 2;
                ctx.font = '700 11px Montserrat, sans-serif';
                ctx.fillStyle = '#334155';
                ctx.textAlign = 'center';
                ctx.fillText(yr, midX, chartArea.top + 12);
            }
        });
        ctx.restore();
    }
};

function renderDiagramaControle(targetYear = null) {
    destroyChart("diagramaControle");
    destroySideBySideDiagrams();

    if (targetYear !== null && targetYear !== undefined) {
        diagramSelectedYears = [String(targetYear)];
        renderDiagramYearPills();
    }

    if (!diagramSelectedYears || diagramSelectedYears.length === 0) {
        diagramSelectedYears = [LATEST_YEAR];
        renderDiagramYearPills();
    }

    const yearsSorted = [...diagramSelectedYears].sort((a, b) => Number(a) - Number(b));
    const singleWrap = document.getElementById("diagram-single-container");
    const gridWrap = document.getElementById("diagram-grid-container");
    const canvas = document.getElementById("chart-diagrama-controle");

    const anoLabel = document.getElementById("diagrama-ano-label");
    if (anoLabel) anoLabel.textContent = yearsSorted.join(', ');

    const baseLimSup = DIAGRAMA_CONTROLE_BASELINE.map(d => d.q3);
    const baseMediana = DIAGRAMA_CONTROLE_BASELINE.map(d => d.mediana);
    const baseLimInf = DIAGRAMA_CONTROLE_BASELINE.map(d => d.q1);

    // Prepara os dados reais de todos os anos selecionados
    const dataByYear = {};
    yearsSorted.forEach(yr => {
        dataByYear[yr] = getYearObservedData(yr);
    });

    // Atualiza o cartão de status inferior com base na última semana válida do ano mais recente selecionado
    const latestYear = yearsSorted[yearsSorted.length - 1];
    const latestRates = dataByYear[latestYear].rates;
    let lastValidIdx = 0;
    for (let i = latestRates.length - 1; i >= 0; i--) {
        if (latestRates[i] > 0) {
            lastValidIdx = i;
            break;
        }
    }
    const picoEl = document.getElementById("diag-limiar-pico");
    if (picoEl) {
        let maxQ3Val = -1, maxQ3Se = 1;
        DIAGRAMA_CONTROLE_BASELINE.forEach(d => {
            if (d.q3 > maxQ3Val) { maxQ3Val = d.q3; maxQ3Se = d.se; }
        });
        picoEl.textContent = maxQ3Val.toFixed(1).replace('.', ',') + " por 100 mil hab. (SE " + String(maxQ3Se).padStart(2, '0') + ")";
    }

    updateDiagramStatusCard(
        latestYear,
        DIAGRAMA_CONTROLE_BASELINE[lastValidIdx].se,
        latestRates[lastValidIdx],
        baseLimSup[lastValidIdx],
        baseMediana[lastValidIdx],
        baseLimInf[lastValidIdx]
    );

    // =========================================================================
    // MODO 3: LADO A LADO (POR ANO)
    // =========================================================================
    if (diagramViewMode === 'lado-a-lado') {
        if (singleWrap) singleWrap.hidden = true;
        if (gridWrap) {
            gridWrap.hidden = false;
            gridWrap.classList.toggle('is-single', yearsSorted.length === 1);
            gridWrap.innerHTML = "";
        }

        const baseLabels = DIAGRAMA_CONTROLE_BASELINE.map(d => "SE " + String(d.se).padStart(2, '0'));

        yearsSorted.forEach(yr => {
            const yd = dataByYear[yr];
            let yrLastIdx = 0;
            for (let i = yd.rates.length - 1; i >= 0; i--) {
                if (yd.rates[i] > 0) { yrLastIdx = i; break; }
            }
            const yrLastSe = DIAGRAMA_CONTROLE_BASELINE[yrLastIdx].se;
            const zoneInfo = classifyDiagramZone(
                yd.rates[yrLastIdx],
                baseLimSup[yrLastIdx],
                baseMediana[yrLastIdx],
                baseLimInf[yrLastIdx]
            );

            const miniCard = document.createElement("div");
            miniCard.className = "diagram-mini-card";
            const miniCanvasId = "chart-diagrama-mini-" + yr;

            miniCard.innerHTML = `
                <div class="diagram-mini-header">
                    <div class="diagram-mini-title-group">
                        <span class="diagram-mini-title">Ano ${escapeHtml(yr)}</span>
                        <span class="diagram-mini-status" style="color:${zoneInfo.color}; background:${zoneInfo.bg};" title="Última SE com registro: SE ${String(yrLastSe).padStart(2, '0')}">
                            <span class="mini-status-dot" style="background:${zoneInfo.color};"></span>
                            ${zoneInfo.short} · SE ${String(yrLastSe).padStart(2, '0')}
                        </span>
                    </div>
                    <div class="diagram-mini-actions">
                        <button type="button" class="btn-mini-reset" onclick="resetMiniDiagramZoom('${escapeHtml(yr)}')" title="Resetar zoom do ano ${escapeHtml(yr)}">Resetar</button>
                        <button type="button" class="btn-chart-download btn-chart-download-sm" onclick="downloadChartImage('${miniCanvasId}', 'diagrama-controle-${escapeHtml(yr)}', 'Diagrama de Controle da Dengue · Ano ${escapeHtml(yr)}')" title="Baixar gráfico do ano ${escapeHtml(yr)} (PNG)" aria-label="Baixar gráfico do ano ${escapeHtml(yr)} em PNG">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        </button>
                    </div>
                </div>
                <div class="diagram-mini-canvas-wrap">
                    <canvas id="${miniCanvasId}" role="img" aria-label="Diagrama de controle da dengue - Ano ${escapeHtml(yr)}"></canvas>
                </div>
            `;

            gridWrap.appendChild(miniCard);
            const miniCanvas = document.getElementById(miniCanvasId);
            if (!miniCanvas) return;

            const miniChart = new Chart(miniCanvas, {
                type: 'line',
                data: {
                    labels: baseLabels,
                    datasets: [
                        {
                            label: 'Limiar Epidêmico (Q3)',
                            data: baseLimSup,
                            borderColor: '#dc2626',
                            borderWidth: 1.8,
                            borderDash: [4, 3],
                            pointRadius: 0,
                            pointHoverRadius: 4,
                            pointHitRadius: 10,
                            fill: '+1',
                            backgroundColor: 'rgba(234, 88, 12, 0.15)',
                            tension: 0.25,
                            order: 3
                        },
                        {
                            label: 'Canal Endêmico (Mediana)',
                            data: baseMediana,
                            borderColor: '#039147',
                            borderWidth: 1.8,
                            pointRadius: 0,
                            pointHoverRadius: 4,
                            pointHitRadius: 10,
                            fill: '+1',
                            backgroundColor: 'rgba(3, 145, 71, 0.12)',
                            tension: 0.25,
                            order: 4
                        },
                        {
                            label: 'Limite Inferior (Q1)',
                            data: baseLimInf,
                            borderColor: '#2563eb',
                            borderWidth: 1.5,
                            borderDash: [3, 3],
                            pointRadius: 0,
                            pointHoverRadius: 4,
                            pointHitRadius: 8,
                            fill: 'origin',
                            backgroundColor: 'rgba(37, 99, 235, 0.08)',
                            tension: 0.25,
                            order: 5
                        },
                        {
                            label: 'Curva Observada (' + yr + ')',
                            data: yd.rates,
                            borderColor: '#0f172a',
                            backgroundColor: '#0f172a',
                            borderWidth: 2.6,
                            pointRadius: 3,
                            pointHoverRadius: 6,
                            pointHitRadius: 22,
                            pointBackgroundColor: '#0f172a',
                            pointBorderColor: '#ffffff',
                            pointBorderWidth: 1.2,
                            tension: 0.2,
                            fill: false,
                            order: 1
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: true },
                    layout: { padding: { top: 8, bottom: 4, left: 2, right: 8 } },
                    plugins: {
                        legend: {
                            position: 'top',
                            labels: {
                                boxWidth: 11,
                                padding: 10,
                                font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 10 },
                                color: '#203e33'
                            }
                        },
                        datalabels: { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(15, 23, 42, 0.95)',
                            titleFont: { family: 'Montserrat, sans-serif', weight: 'bold', size: 12 },
                            bodyFont: { family: 'Montserrat, sans-serif', size: 11 },
                            padding: 10,
                            cornerRadius: 8,
                            callbacks: {
                                title: function(items) {
                                    return 'Semana Epidemiológica ' + items[0].label + ' (' + yr + ')';
                                },
                                label: function(ctx) {
                                    const val = ctx.raw !== null && ctx.raw !== undefined ? Number(ctx.raw).toFixed(2) : '0';
                                    return ' ' + ctx.dataset.label + ': ' + val + ' / 100 mil hab.';
                                },
                                afterBody: function(contexts) {
                                    const idx = contexts[0].dataIndex;
                                    const obs = yd.rates[idx];
                                    const casosReais = yd.counts[idx];
                                    const z = classifyDiagramZone(obs, baseLimSup[idx], baseMediana[idx], baseLimInf[idx]);
                                    return [
                                        '---------------------------------',
                                        'Casos Prováveis (' + yr + '): ' + casosReais + ' casos',
                                        'Classificação Nota Técnica 1/2023 MS: ' + z.text
                                    ];
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: {
                                font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 10 },
                                color: '#203e33',
                                maxRotation: 0,
                                autoSkip: true,
                                maxTicksLimit: 14
                            }
                        },
                        y: {
                            beginAtZero: true,
                            grid: { color: 'rgba(0, 0, 0, 0.06)' },
                            title: {
                                display: true,
                                text: 'Incidência / 100 mil',
                                font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 10 },
                                color: '#5f7069'
                            }
                        }
                    }
                }
            });

            enableDiagramWheelZoom(miniCanvas, miniChart, 51);
            sideBySideChartInstances.push({ year: yr, canvasId: miniCanvasId, chart: miniChart });
        });

        return;
    }

    // =========================================================================
    // MODOS 1 e 2: GRÁFICO ÚNICO ("LINHA CONTÍNUA" OU "SOBREPOSTO")
    // =========================================================================
    if (singleWrap) singleWrap.hidden = false;
    if (gridWrap) {
        gridWrap.hidden = true;
        gridWrap.innerHTML = "";
    }
    if (!canvas) return;

    let labels = [];
    let limSupVals = [];
    let medianaVals = [];
    let limInfVals = [];
    let datasets = [];
    let metaPerPoint = []; // Usado no modo contínuo para tooltip exato
    let chartPlugins = [];
    let extraPluginOpts = {};

    if (diagramViewMode === 'continuo' && yearsSorted.length > 1) {
        // MODO 1: LINHA CONTÍNUA SEQUENCIAL (anos em sequência na mesma linha)
        const observedConcat = [];
        yearsSorted.forEach(yr => {
            const shortYr = yr.slice(-2);
            const yd = dataByYear[yr];
            DIAGRAMA_CONTROLE_BASELINE.forEach((d, i) => {
                labels.push("SE " + String(d.se).padStart(2, '0') + "/" + shortYr);
                limSupVals.push(d.q3);
                medianaVals.push(d.mediana);
                limInfVals.push(d.q1);
                observedConcat.push(yd.rates[i]);
                metaPerPoint.push({
                    year: yr,
                    se: d.se,
                    obs: yd.rates[i],
                    casos: yd.counts[i],
                    sup: d.q3,
                    med: d.mediana,
                    inf: d.q1
                });
            });
        });

        datasets = [
            {
                label: 'Limiar Epidêmico (3º Quartil - Q3)',
                data: limSupVals,
                borderColor: '#dc2626',
                borderWidth: 2,
                borderDash: [5, 4],
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHitRadius: 10,
                fill: '+1',
                backgroundColor: 'rgba(234, 88, 12, 0.15)',
                tension: 0.25,
                order: 3
            },
            {
                label: 'Canal Endêmico (Mediana Histórica)',
                data: medianaVals,
                borderColor: '#039147',
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHitRadius: 10,
                fill: '+1',
                backgroundColor: 'rgba(3, 145, 71, 0.12)',
                tension: 0.25,
                order: 4
            },
            {
                label: 'Limite Inferior (1º Quartil - Q1)',
                data: limInfVals,
                borderColor: '#2563eb',
                borderWidth: 1.6,
                borderDash: [3, 3],
                pointRadius: 0,
                pointHoverRadius: 4,
                pointHitRadius: 8,
                fill: 'origin',
                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                tension: 0.25,
                order: 5
            },
            {
                label: 'Curva Observada Contínua (' + yearsSorted.join(', ') + ')',
                data: observedConcat,
                borderColor: '#0f172a',
                backgroundColor: '#0f172a',
                borderWidth: 2.6,
                pointRadius: yearsSorted.length >= 4 ? 1.8 : 2.8,
                pointHoverRadius: 6,
                pointHitRadius: 20,
                pointBackgroundColor: '#0f172a',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 1,
                tension: 0.2,
                fill: false,
                order: 1
            }
        ];

        chartPlugins = [diagramYearDividerPlugin];
        extraPluginOpts = { diagramYearDivider: { years: yearsSorted } };
    } else {
        // MODO 2: SOBREPOSTO (ou 1 único ano selecionado em SE 01 a 52)
        labels = DIAGRAMA_CONTROLE_BASELINE.map(d => "SE " + String(d.se).padStart(2, '0'));
        limSupVals = baseLimSup;
        medianaVals = baseMediana;
        limInfVals = baseLimInf;

        datasets = [
            {
                label: 'Limiar Epidêmico (3º Quartil - Q3)',
                data: limSupVals,
                borderColor: '#dc2626',
                borderWidth: 2.2,
                borderDash: [5, 4],
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHitRadius: 12,
                fill: '+1',
                backgroundColor: 'rgba(234, 88, 12, 0.15)',
                tension: 0.25,
                order: 10
            },
            {
                label: 'Canal Endêmico (Mediana Histórica)',
                data: medianaVals,
                borderColor: '#039147',
                borderWidth: 2.2,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHitRadius: 12,
                fill: '+1',
                backgroundColor: 'rgba(3, 145, 71, 0.12)',
                tension: 0.25,
                order: 11
            },
            {
                label: 'Limite Inferior (1º Quartil - Q1)',
                data: limInfVals,
                borderColor: '#2563eb',
                borderWidth: 1.8,
                borderDash: [3, 3],
                pointRadius: 0,
                pointHoverRadius: 4,
                pointHitRadius: 10,
                fill: 'origin',
                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                tension: 0.25,
                order: 12
            }
        ];

        yearsSorted.forEach((yr, idx) => {
            const color = getDiagramYearColor(yr, idx);
            datasets.push({
                label: 'Curva Observada (' + yr + ')',
                data: dataByYear[yr].rates,
                borderColor: color,
                backgroundColor: color,
                borderWidth: yearsSorted.length === 1 ? 3 : 2.6,
                pointRadius: yearsSorted.length === 1 ? 4 : 3.2,
                pointHoverRadius: 7,
                pointHitRadius: 25,
                pointBackgroundColor: color,
                pointBorderColor: '#ffffff',
                pointBorderWidth: 1.4,
                tension: 0.2,
                fill: false,
                order: 1 + idx
            });
        });
    }

    const isContinuousMulti = (diagramViewMode === 'continuo' && yearsSorted.length > 1);

    chartInstances.diagramaControle = new Chart(canvas, {
        type: 'line',
        data: {
            labels: labels,
            datasets: datasets
        },
        plugins: chartPlugins,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            // INTERAÇÃO PRECISA: Pop up só aparece quando o cursor passa sobre a semana/pontos!
            interaction: {
                mode: 'index',
                intersect: true
            },
            layout: {
                padding: { top: isContinuousMulti ? 22 : 15, bottom: 5, left: 5, right: 10 }
            },
            plugins: {
                ...extraPluginOpts,
                legend: {
                    position: 'top',
                    labels: {
                        boxWidth: 14,
                        padding: 14,
                        font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 11 },
                        color: '#203e33'
                    }
                },
                datalabels: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleFont: { family: 'Montserrat, sans-serif', weight: 'bold', size: 13 },
                    bodyFont: { family: 'Montserrat, sans-serif', size: 12 },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        title: function(items) {
                            if (isContinuousMulti && metaPerPoint[items[0].dataIndex]) {
                                const m = metaPerPoint[items[0].dataIndex];
                                return 'Semana Epidemiológica SE ' + String(m.se).padStart(2, '0') + ' · Ano ' + m.year;
                            }
                            return 'Semana Epidemiológica ' + items[0].label;
                        },
                        label: function(ctx) {
                            const val = ctx.raw !== null && ctx.raw !== undefined ? Number(ctx.raw).toFixed(2) : '0';
                            return ' ' + ctx.dataset.label + ': ' + val + ' / 100 mil hab.';
                        },
                        afterBody: function(contexts) {
                            const idx = contexts[0].dataIndex;

                            if (isContinuousMulti && metaPerPoint[idx]) {
                                const m = metaPerPoint[idx];
                                const z = classifyDiagramZone(m.obs, m.sup, m.med, m.inf);
                                return [
                                    '---------------------------------',
                                    'Casos Prováveis (' + m.year + '): ' + m.casos + ' casos',
                                    'Classificação Nota Técnica 1/2023 MS: ' + z.text
                                ];
                            }

                            const sup = limSupVals[idx];
                            const med = medianaVals[idx];
                            const inf = limInfVals[idx];
                            const lines = ['---------------------------------'];

                            if (yearsSorted.length === 1) {
                                const yr = yearsSorted[0];
                                const obs = dataByYear[yr].rates[idx];
                                const casos = dataByYear[yr].counts[idx];
                                const z = classifyDiagramZone(obs, sup, med, inf);
                                lines.push('Casos Prováveis (' + yr + '): ' + casos + ' casos');
                                lines.push('Classificação Nota Técnica 1/2023 MS: ' + z.text);
                            } else {
                                yearsSorted.forEach(yr => {
                                    const obs = dataByYear[yr].rates[idx];
                                    const casos = dataByYear[yr].counts[idx];
                                    const z = classifyDiagramZone(obs, sup, med, inf);
                                    lines.push(yr + ': ' + casos + ' casos · ' + z.short);
                                });
                            }
                            return lines;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 11 },
                        color: '#203e33',
                        maxRotation: 0,
                        autoSkip: true,
                        maxTicksLimit: isContinuousMulti ? 18 : 26
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0, 0, 0, 0.06)' },
                    title: {
                        display: true,
                        text: 'Taxa de Incidência (por 100 mil hab.)',
                        font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 12 },
                        color: '#5f7069'
                    }
                }
            }
        }
    });

    // Ativa o zoom nativo suave por scroll do mouse (suporta 52 ou 52*N semanas)
    enableDiagramWheelZoom(canvas, chartInstances.diagramaControle, labels.length - 1);
}

// ==============================================================================
// EXPORTAÇÃO / DOWNLOAD DE QUALQUER GRÁFICO EM PNG DE ALTA RESOLUÇÃO
// ==============================================================================

function downloadChartImage(canvasId, filenameSlug, chartTitle) {
    const srcCanvas = document.getElementById(canvasId);
    if (!srcCanvas || srcCanvas.width === 0 || srcCanvas.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const padX = Math.round(28 * dpr);
    const headerH = Math.round(62 * dpr);
    const padBottom = Math.round(24 * dpr);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = srcCanvas.width + padX * 2;
    outCanvas.height = srcCanvas.height + headerH + padBottom;

    const ctx = outCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

    // Faixa superior institucional discreta
    ctx.fillStyle = '#039147';
    ctx.fillRect(0, 0, outCanvas.width, Math.round(5 * dpr));

    ctx.fillStyle = '#0f172a';
    ctx.font = `800 ${Math.round(15 * dpr)}px Montserrat, Arial, sans-serif`;
    ctx.fillText(chartTitle || 'Gráfico · Vigilância Epidemiológica de Itatiaia', padX, Math.round(30 * dpr));

    const dateStr = new Date().toLocaleDateString('pt-BR');
    ctx.fillStyle = '#5f7069';
    ctx.font = `600 ${Math.round(10.5 * dpr)}px Montserrat, Arial, sans-serif`;
    ctx.fillText(`Vigilância Epidemiológica de Itatiaia/RJ · Série Histórica Dengue · Exportado em ${dateStr}`, padX, Math.round(48 * dpr));

    ctx.drawImage(srcCanvas, padX, headerH);

    const link = document.createElement('a');
    link.download = `${filenameSlug || canvasId}.png`;
    link.href = outCanvas.toDataURL('image/png', 1.0);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadDiagramaControle() {
    const yearsSorted = [...diagramSelectedYears].sort((a, b) => Number(a) - Number(b));
    const yearsSuffix = yearsSorted.join('-');

    if (diagramViewMode !== 'lado-a-lado') {
        const modeLabel = (diagramViewMode === 'continuo' && yearsSorted.length > 1)
            ? 'Linha Contínua'
            : (diagramViewMode === 'sobreposto' && yearsSorted.length > 1 ? 'Sobreposto' : 'Curva Observada');
        const title = `Diagrama de Controle da Dengue (${modeLabel}: ${yearsSorted.join(', ')})`;
        downloadChartImage('chart-diagrama-controle', `diagrama-controle-${diagramViewMode}-${yearsSuffix}`, title);
        return;
    }

    // Modo Lado a Lado: compõe todos os diagramas visíveis em uma única imagem PNG em grade
    const items = sideBySideChartInstances
        .map(item => ({ year: item.year, canvas: document.getElementById(item.canvasId) }))
        .filter(item => item.canvas && item.canvas.width > 0 && item.canvas.height > 0);

    if (items.length === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const cols = items.length === 1 ? 1 : 2;
    const rows = Math.ceil(items.length / cols);
    const cellW = Math.max(...items.map(i => i.canvas.width));
    const cellH = Math.max(...items.map(i => i.canvas.height));
    const cellTitleH = Math.round(28 * dpr);
    const gap = Math.round(22 * dpr);
    const padX = Math.round(28 * dpr);
    const headerH = Math.round(68 * dpr);
    const padBottom = Math.round(24 * dpr);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = padX * 2 + cols * cellW + (cols - 1) * gap;
    outCanvas.height = headerH + rows * (cellH + cellTitleH) + (rows - 1) * gap + padBottom;

    const ctx = outCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);

    ctx.fillStyle = '#039147';
    ctx.fillRect(0, 0, outCanvas.width, Math.round(5 * dpr));

    ctx.fillStyle = '#0f172a';
    ctx.font = `800 ${Math.round(16 * dpr)}px Montserrat, Arial, sans-serif`;
    ctx.fillText(`Diagrama de Controle da Dengue · Lado a Lado (${yearsSorted.join(', ')})`, padX, Math.round(32 * dpr));

    const dateStr = new Date().toLocaleDateString('pt-BR');
    ctx.fillStyle = '#5f7069';
    ctx.font = `600 ${Math.round(10.5 * dpr)}px Montserrat, Arial, sans-serif`;
    ctx.fillText(`Vigilância Epidemiológica de Itatiaia/RJ · Nota Técnica Nº 1/2023 MS · Exportado em ${dateStr}`, padX, Math.round(50 * dpr));

    items.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = padX + col * (cellW + gap);
        const y = headerH + row * (cellH + cellTitleH + gap);

        // Moldura suave do card
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = Math.max(1, Math.round(1 * dpr));
        ctx.strokeRect(x - Math.round(6 * dpr), y - Math.round(4 * dpr), cellW + Math.round(12 * dpr), cellH + cellTitleH + Math.round(10 * dpr));

        ctx.fillStyle = '#0f172a';
        ctx.font = `800 ${Math.round(13 * dpr)}px Montserrat, Arial, sans-serif`;
        ctx.fillText(`Ano ${item.year}`, x + Math.round(4 * dpr), y + Math.round(16 * dpr));

        ctx.drawImage(item.canvas, x, y + cellTitleH);
    });

    const link = document.createElement('a');
    link.download = `diagrama-controle-lado-a-lado-${yearsSuffix}.png`;
    link.href = outCanvas.toDataURL('image/png', 1.0);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function updateDiagramStatusCard(year, week, obs, sup, med, inf) {
    const badge = document.getElementById("diag-status-badge");
    const desc = document.getElementById("diag-status-desc");
    const item = document.getElementById("diag-status-item") || document.getElementById("card-status-atual");
    if (!badge || !desc) return;

    if (obs > sup) {
        badge.textContent = "🔴 Zona de Epidemia";
        badge.style.color = "#dc2626";
        if (item) item.style.borderLeftColor = "#dc2626";
        desc.textContent = "Ano " + year + " (SE " + week + "): Incidência de " + obs.toFixed(1) + " ultrapassou o limiar Q3 de " + sup.toFixed(1) + "/100 mil hab.";
    } else if (obs > med) {
        badge.textContent = "🟡 Zona de Alerta";
        badge.style.color = "#d97706";
        if (item) item.style.borderLeftColor = "#ea580c";
        desc.textContent = "Ano " + year + " (SE " + week + "): Incidência de " + obs.toFixed(1) + " acima da mediana histórica de " + med.toFixed(1) + "/100 mil hab.";
    } else if (obs < inf) {
        badge.textContent = "🔵 Zona de Sucesso";
        badge.style.color = "#2563eb";
        if (item) item.style.borderLeftColor = "#2563eb";
        desc.textContent = "Ano " + year + " (SE " + week + "): Incidência de " + obs.toFixed(1) + " abaixo do 1º quartil Q1 (" + inf.toFixed(1) + "). Baixo risco.";
    } else {
        badge.textContent = "🟢 Zona de Segurança";
        badge.style.color = "#039147";
        if (item) item.style.borderLeftColor = "#039147";
        desc.textContent = "Ano " + year + " (SE " + week + "): Incidência de " + obs.toFixed(1) + " dentro do canal endêmico habitual esperado.";
    }
}

function renderHistoricalTable() {
    const tbody = document.getElementById("sh-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";
    HISTORICAL_SERIES_STATS.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>Ano ${item.ano}</strong></td>
            <td><strong>${item.notif.toLocaleString('pt-BR')}</strong></td>
            <td><span style="color:#039147; font-weight:700;">${item.conf.toLocaleString('pt-BR')}</span></td>
            <td>${item.desc.toLocaleString('pt-BR')}</td>
            <td><strong>${item.taxa}</strong></td>
            <td>${item.topBairro}</td>
            <td><span class="tag ${item.statusClass}">${item.status}</span></td>
            <td>
                <button type="button" class="sh-btn-action" onclick="selectSpecificYear('${item.ano}')">
                    Explorar ${item.ano} &rarr;
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function selectSpecificYear(ano) {
    selectedYears = [ano];
    renderYearPills();
    loadActiveYearsData();
    renderDiagramaControle(ano);
    const filtrosSection = document.getElementById("filtros");
    if (filtrosSection) filtrosSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==============================================================================
// 3. SELETOR DE ANO E MODO COMPARATIVO MULTI-ANO (ALINHADO)
// ==============================================================================

function renderYearPills() {
    const container = document.getElementById("year-pills-list");
    if (!container) return;

    container.innerHTML = "";

    // Botão "Todos os Anos"
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `year-pill is-all ${selectedYears.length === 0 || selectedYears.length === availableYears.length ? "is-active" : ""}`;
    allBtn.innerHTML = `<span>Todos os Anos (Série Completa)</span>`;
    allBtn.addEventListener("click", () => {
        selectedYears = [...availableYears];
        renderYearPills();
        loadActiveYearsData();
    });
    container.appendChild(allBtn);

    // Botões para cada ano individual da série histórica disponível
    availableYears.forEach(year => {
        const isSelected = selectedYears.includes(year) && selectedYears.length < availableYears.length;
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `year-pill ${isSelected ? "is-active" : ""}`;

        if (isSelected && selectedYears.length > 1) {
            const idx = selectedYears.indexOf(year);
            const color = getYearColor(year, idx);
            pill.style.borderColor = color;
            pill.style.backgroundColor = color;
        } else {
            pill.style.borderColor = "";
            pill.style.backgroundColor = "";
        }

        pill.innerHTML = `<span>${year}</span>${isSelected ? ' ✓' : ''}`;
        pill.addEventListener("click", () => {
            toggleYearSelection(year);
        });
        container.appendChild(pill);
    });

    // Banner do modo comparativo
    const compBanner = document.getElementById("comparative-banner");
    const compLabel = document.getElementById("comparative-years-label");
    if (compBanner && compLabel) {
        if (selectedYears.length > 1 && selectedYears.length < availableYears.length) {
            compBanner.hidden = false;
            compLabel.textContent = selectedYears.join(", ");
        } else {
            compBanner.hidden = true;
        }
    }

    // Badge do cabeçalho
    const badge = document.getElementById("edition-badge");
    const copy = document.getElementById("edition-copy");
    if (badge && copy) {
        if (selectedYears.length === 1) {
            badge.textContent = selectedYears[0].slice(-2);
            copy.textContent = `Boletim digital referente aos registros consolidados de ${selectedYears[0]}.`;
        } else if (selectedYears.length > 1 && selectedYears.length < availableYears.length) {
            badge.textContent = "VS";
            copy.textContent = `Painel comparativo interanual entre os anos de ${selectedYears.join(" vs ")}.`;
        } else {
            badge.textContent = "SH";
            copy.textContent = `Boletim digital referente à Série Histórica completa com atualização contínua.`;
        }
    }
}

function toggleYearSelection(year) {
    if (selectedYears.length === availableYears.length) {
        // Se estavam todos selecionados, isola o ano clicado
        selectedYears = [year];
    } else if (selectedYears.includes(year)) {
        if (selectedYears.length === 1) {
            // Se era o único selecionado, volta a exibir todos
            selectedYears = [...availableYears];
        } else {
            selectedYears = selectedYears.filter(y => y !== year);
        }
    } else {
        selectedYears.push(year);
        selectedYears.sort((a, b) => Number(a) - Number(b));
    }

    currentPage = 1;
    renderYearPills();
    loadActiveYearsData();
}

// ==============================================================================
// 4. CARREGAMENTO RESILIENTE DOS DADOS DA PLANILHA GOOGLE
// ==============================================================================

function manualRefreshData() {
    const now = Date.now();
    if (now - lastManualRefresh < MANUAL_REFRESH_COOLDOWN_MS) {
        const remaining = Math.ceil((MANUAL_REFRESH_COOLDOWN_MS - (now - lastManualRefresh)) / 1000);
        setSyncStatus("live", `Aguarde ${remaining}s para atualizar.`);
        return;
    }
    lastManualRefresh = now;
    // Limpa cache dos anos selecionados e do ano mais recente para forçar leitura em tempo real
    delete yearRecordsCache[LATEST_YEAR];
    selectedYears.forEach(y => delete yearRecordsCache[y]);
    loadActiveYearsData();
}

/**
 * Carrega os registros dos anos atualmente selecionados (ou 2016 e anos em foco)
 */
async function loadActiveYearsData() {
    setSyncStatus("loading", "Sincronizando com a base oficial…");
    toggleRefreshSpinner(true);

    const isAllYears = (selectedYears.length === 0 || selectedYears.length === availableYears.length);
    const yearsForViews = isAllYears ? [...ALL_YEARS] : selectedYears;
    // Garante que o ano corrente do Diagrama esteja sempre atualizado em cache
    const yearsToFetch = isAllYears ? [...ALL_YEARS] : [...new Set([...yearsForViews, LATEST_YEAR])];

    const promises = yearsToFetch.map(year => fetchYearData(year));

    try {
        const results = await Promise.allSettled(promises);
        let allRecords = [];

        results.forEach((res, idx) => {
            const year = yearsToFetch[idx];
            if (res.status === 'fulfilled' && Array.isArray(res.value)) {
                yearRecordsCache[year] = res.value;
            }
        });

        let hasLoadedSelectedYear = false;
        // Junta os registros dos anos selecionados para os KPIs e gráficos
        yearsForViews.forEach(year => {
            if (Array.isArray(yearRecordsCache[year])) {
                hasLoadedSelectedYear = true;
                allRecords = allRecords.concat(yearRecordsCache[year]);
            }
        });

        if (allRecords.length > 0 || hasLoadedSelectedYear) {
            processCombinedDataset(allRecords);
        } else {
            handleConnectionFailure("Não foi possível carregar os registros dos anos selecionados.");
        }
    } catch (err) {
        console.error("Erro ao sincronizar dados:", err);
        handleConnectionFailure("Erro na conexão com a base de dados.");
    }
}

async function fetchYearData(year) {
    if (Array.isArray(yearRecordsCache[year])) {
        return yearRecordsCache[year];
    }

    // 1. Prioridade 1: Arquivos CSV Oficiais Sanitizados Locais / CDN Vercel (sincronizados via DBF local -> GitHub)
    const localPaths = [`dados/${year}.csv`, `/dados/${year}.csv`, `./dados/${year}.csv`];
    for (const p of localPaths) {
        try {
            const resLocal = await fetch(`${p}?_ts=${Date.now()}`, { cache: "no-store" });
            if (resLocal.ok) {
                const textLocal = await resLocal.text();
                if (textLocal && textLocal.trim().length > 20 && !textLocal.trim().startsWith("<!DOCTYPE")) {
                    const hasCsvHeader = /^\s*ID_NOTIF\s*,/i.test(textLocal) || /DATA_NOTIF/i.test(textLocal.slice(0, 250));
                    const records = parseCSVIntoRecords(textLocal, year);
                    if (records && (records.length > 0 || hasCsvHeader)) {
                        yearRecordsCache[year] = records;
                        return records;
                    }
                }
            }
        } catch (eLocal) {
            // Continua busca
        }
    }

    // 2. Prioridade 2 (Fallback): Vercel Serverless Function Edge (/api/dados?ano=YYYY)
    try {
        const apiUrl = `/api/dados?ano=${encodeURIComponent(year)}&_ts=${Date.now()}`;
        const res = await fetch(apiUrl, { cache: "no-store" });
        if (res.ok) {
            const contentType = res.headers.get("content-type") || "";
            if (contentType.includes("application/json")) {
                const json = await res.json();
                if (Array.isArray(json)) {
                    yearRecordsCache[year] = json;
                    return json;
                }
            } else {
                const text = await res.text();
                if (text && text.trim().length > 20 && !text.trim().startsWith("<!DOCTYPE")) {
                    const records = parseCSVIntoRecords(text, year);
                    if (records && records.length > 0) {
                        yearRecordsCache[year] = records;
                        return records;
                    }
                }
            }
        }
    } catch (e) {
        console.warn(`API Vercel (/api/dados) falhou para o ano ${year}:`, e);
    }

    return null;
}
function formatDisplayDate(dateStr) {
    if (!dateStr) return "-";
    const str = String(dateStr).trim();
    const parts = str.split('/');
    if (parts.length === 3) {
        const d = parts[0].padStart(2, '0');
        const m = parts[1].padStart(2, '0');
        let y = parts[2];
        if (y.length === 2) y = "20" + y;
        return `${d}/${m}/${y}`;
    }
    return str;
}

function parseCSVIntoRecords(csvText, fallbackYear) {
    const parsed = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true
    });

    if (!parsed.data || parsed.data.length === 0) return [];

    let idx = 0;
    return parsed.data
        .filter(row => Object.keys(row).length >= 2 && Object.values(row).some(v => v && String(v).trim().length > 0))
        .map(row => {
            idx++;
            const rawDataNotif = getRowField(row, "DATA_NOTIF") || getRowField(row, "DATA DA NOTIFICACAO") || getRowField(row, "NOTIFICACAO") || getRowField(row, "ENTRADA");
            const dataNotif = formatDisplayDate(rawDataNotif);
            const semanaNotif = getRowField(row, "SEMANA") || getRowField(row, "SEMANA DA NOTIFICACAO") || getRowField(row, "SEMANA EPIDEMIOLOGICA");
            const anoVal = getRowField(row, "ANO") || fallbackYear;
            const idadeVal = getRowField(row, "IDADE_NUM") || getRowField(row, "IDADE");
            const sexoVal = (getRowField(row, "SEXO") || "").toUpperCase().trim();
                        const bairroVal = cleanBairro(getRowField(row, "BAIRRO"));
            const rawRua = getRowField(row, "RUA") || getRowField(row, "LOGRADOURO");
            const ruaVal = cleanRua(rawRua);
            const classifVal = cleanClassificacao(getRowField(row, "CLASSIFICACAO") || getRowField(row, "CLASSIFICAÇÃO(DESCARTADO/CONFIRMADO)"));
            const municVal = getRowField(row, "MUNICIPIO") || getRowField(row, "MUNICIPIO DE NOTIFICACAO") || "ITATIAIA";
            const evolucaoVal = cleanEvolucao(getRowField(row, "EVOLUCAO"));
            const mesVal = getRowField(row, "MES_NUM") || getRowField(row, "MES") || getRowField(row, "NUMERO MES");

            const semanaNum = parseInt(semanaNotif, 10) || 0;
            const anoNum = parseInt(anoVal, 10) || parseInt(fallbackYear, 10) || 2016;
            const anoPriRaw = getRowField(row, "ANO_PRI");
            const semanaPriRaw = getRowField(row, "SEMANA_PRI");
            const semanaPriParsed = parseInt(semanaPriRaw, 10);
            const semanaPriNum = !isNaN(semanaPriParsed) ? semanaPriParsed : semanaNum;
            const anoPriStr = anoPriRaw ? String(anoPriRaw).trim() : String(anoNum);
            const mesNum = parseInt(mesVal, 10) || extractMonthFromDate(dataNotif);
            const idadeNum = parseAge(idadeVal);
            const faixaEtaria = getRowField(row, "FAIXA_ETARIA") || categorizeAge(idadeNum);
            const idNotif = getRowField(row, "ID_NOTIF") || `#DEN-${anoNum}-${String(idx).padStart(4, '0')}`;

            return {
                ID_NOTIF: idNotif,
                DATA_NOTIF: dataNotif,
                SEMANA: semanaNum,
                ANO: String(anoNum),
                ANO_PRI: anoPriStr,
                SEMANA_PRI: semanaPriNum,
                IDADE_NUM: idadeNum,
                FAIXA_ETARIA: faixaEtaria,
                SEXO: sexoVal === "M" || sexoVal === "F" ? sexoVal : "IGN",
                BAIRRO: bairroVal || "NÃO INFORMADO",
                RUA: ruaVal || "",
                CLASSIFICACAO: classifVal || "EM INVESTIGAÇÃO",
                MUNICIPIO: municVal,
                EVOLUCAO: evolucaoVal || "NÃO INFORMADA",
                MES_NUM: mesNum
            };
        });
}
function processCombinedDataset(records) {
    toggleRefreshSpinner(false);
    const loadingBanner = document.getElementById("loading-state");
    if (loadingBanner) loadingBanner.hidden = true;
    document.body.classList.remove("is-error");
    const errBox = document.getElementById("estado-erro");
    if (errBox) errBox.hidden = true;

    rawData = records;
    secondsLeft = 30;

    const timeStr = new Date().toLocaleTimeString('pt-BR');
    setSyncStatus("live", `Ao vivo · Sincronizado às ${timeStr}`);

    populateOtherSelects(rawData);
    applyFilters();
}

function populateOtherSelects(data) {
    const selectMes = document.getElementById("filter-mes");
    if (selectMes) {
        const curMes = selectMes.value;
        selectMes.innerHTML = '<option value="">Todos os meses</option>';
        MONTH_NAMES.forEach(m => {
            const opt = document.createElement("option");
            opt.value = String(m.num);
            opt.textContent = m.name;
            selectMes.appendChild(opt);
        });
        selectMes.value = curMes;
    }

    const bairros = [...new Set(data.map(d => d.BAIRRO).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    populateSelect("filter-bairro", bairros, "Todos os bairros");

    const classifs = [...new Set(data.map(d => d.CLASSIFICACAO).filter(Boolean))].sort();
    populateSelect("filter-class", classifs, "Todas as classificações");
}

function populateSelect(id, values, defaultLabel) {
    const el = document.getElementById(id);
    if (!el) return;
    const currentVal = el.value;
    el.innerHTML = `<option value="">${escapeHtml(defaultLabel)}</option>`;
    values.forEach(v => {
        const opt = document.createElement("option");
        opt.value = v;
        opt.textContent = v;
        el.appendChild(opt);
    });
    el.value = currentVal;
}

function resetFilters() {
    ["filter-search", "filter-mes", "filter-bairro", "filter-sexo", "filter-class"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    selectedYears = ["2016"];
    currentPage = 1;
    renderYearPills();
    loadActiveYearsData();
}

function applyFilters() {
    const search = (document.getElementById("filter-search")?.value || "").toLowerCase().trim();
    const mes = document.getElementById("filter-mes")?.value || "";
    const bairro = document.getElementById("filter-bairro")?.value || "";
    const sexo = document.getElementById("filter-sexo")?.value || "";
    const classif = document.getElementById("filter-class")?.value || "";

    filteredData = rawData.filter(item => {
        if (selectedYears.length > 0 && selectedYears.length < availableYears.length && !selectedYears.includes(item.ANO)) {
            return false;
        }

        if (mes && String(item.MES_NUM) !== mes) return false;
        if (bairro && item.BAIRRO !== bairro) return false;
        if (sexo && item.SEXO !== sexo) return false;
        if (classif && item.CLASSIFICACAO !== classif) return false;

        if (search) {
            const matches = 
                (item.BAIRRO && item.BAIRRO.toLowerCase().includes(search)) ||
                (item.CLASSIFICACAO && item.CLASSIFICACAO.toLowerCase().includes(search)) ||
                (item.ANO && item.ANO.includes(search)) ||
                (item.ID_NOTIF && item.ID_NOTIF.toLowerCase().includes(search));
            if (!matches) return false;
        }

        return true;
    });

    const isVazio = filteredData.length === 0;
    document.body.classList.toggle("is-empty", isVazio);
    const emptyState = document.getElementById("estado-vazio");
    if (emptyState) emptyState.hidden = !isVazio;

    if (!isVazio) {
        updateKPIs();
        renderAllCharts();
        renderTable();
        renderWrittenReport();
        updateGeoMap(filteredData);
    } else {
        updateGeoMap([]);
    }
}

// ==============================================================================
// 5. ATUALIZAÇÃO DE INDICADORES (KPIS) COM COMPARAÇÃO INTERANUAL
// ==============================================================================

function updateKPIs() {
    const total = filteredData.length;
    document.getElementById("kpi-total").textContent = total.toLocaleString("pt-BR");

    const activeYears = [...new Set(filteredData.map(d => d.ANO))].sort((a, b) => Number(a) - Number(b));
    const isComparative = activeYears.length > 1;

    // 1. Total de Notificações
    const subTotal = document.getElementById("kpi-total-sub");
    if (subTotal) {
        if (isComparative) {
            const byYear = countBy(filteredData, "ANO");
            subTotal.innerHTML = `
                <div class="kpi-comparative-breakdown">
                    ${activeYears.map((y, idx) => {
                        const count = byYear[y] || 0;
                        const pct = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
                        const color = getYearColor(y, idx);
                        return `<div class="kpi-comp-row">
                            <span class="kpi-comp-year" style="color:${color}">Ano ${y}:</span>
                            <span class="kpi-comp-val">${count.toLocaleString("pt-BR")} (${pct}%)</span>
                        </div>`;
                    }).join("")}
                </div>
            `;
        } else {
            subTotal.textContent = activeYears.length === 1 ? `Total consolidado em ${activeYears[0]}` : "Recorte selecionado";
        }
    }

    // 2. Casos Confirmados
    const confirmados = filteredData.filter(d => d.CLASSIFICACAO === "CONFIRMADO").length;
    const taxaConf = total > 0 ? ((confirmados / total) * 100).toFixed(1) : "0";
    document.getElementById("kpi-confirmados-val").textContent = confirmados.toLocaleString("pt-BR");
    
    const subConf = document.getElementById("kpi-confirmados-sub");
    if (subConf) {
        if (isComparative) {
            subConf.innerHTML = `
                <div class="kpi-comparative-breakdown">
                    ${activeYears.map((y, idx) => {
                        const yearData = filteredData.filter(d => d.ANO === y);
                        const c = yearData.filter(d => d.CLASSIFICACAO === "CONFIRMADO").length;
                        const rate = yearData.length > 0 ? ((c / yearData.length) * 100).toFixed(1) : 0;
                        const color = getYearColor(y, idx);
                        return `<div class="kpi-comp-row">
                            <span class="kpi-comp-year" style="color:${color}">Conf. ${y}:</span>
                            <span class="kpi-comp-val">${c} (${rate}%)</span>
                        </div>`;
                    }).join("")}
                </div>
            `;
        } else {
            subConf.textContent = `${taxaConf}% de confirmação (${(total - confirmados).toLocaleString('pt-BR')} descartados/outros)`;
        }
    }

    // 3. Bairro com Mais Notificações
    const topBairroElem = document.getElementById("kpi-top-bairro");
    const topBairroSub = document.getElementById("kpi-top-bairro-val");

    if (isComparative) {
        if (topBairroElem) topBairroElem.style.display = "none";
        if (topBairroSub) {
            topBairroSub.innerHTML = `
                <div class="kpi-comparative-breakdown">
                    ${activeYears.map((y, idx) => {
                        const yearData = filteredData.filter(d => d.ANO === y);
                        const bCounts = countBy(yearData, "BAIRRO");
                        const topB = Object.entries(bCounts).sort((a, b) => b[1] - a[1])[0] || ["—", 0];
                        const color = getYearColor(y, idx);
                        return `<div class="kpi-comp-row">
                            <span class="kpi-comp-year" style="color:${color}">${y}:</span>
                            <span class="kpi-comp-val">${escapeHtml(topB[0])} (${topB[1]})</span>
                        </div>`;
                    }).join("")}
                </div>
            `;
        }
    } else {
        const bairroCounts = countBy(filteredData, "BAIRRO");
        const sortedBairros = Object.entries(bairroCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);
        if (sortedBairros.length > 0) {
            if (topBairroElem) topBairroElem.style.display = "none";
            if (topBairroSub) {
                topBairroSub.innerHTML = sortedBairros.map(([bName, count], idx) => {
                    const pct = ((count / total) * 100).toFixed(1);
                    return `<div style="font-size: 0.82rem; font-weight: 600; color: var(--fg); margin-top: 4px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                        <span><strong>${idx + 1}º</strong> ${escapeHtml(bName)}</span>
                        <span style="color: var(--accent); font-weight: 700; white-space: nowrap;">${count.toLocaleString("pt-BR")} (${pct}%)</span>
                    </div>`;
                }).join("");
            }
        } else {
            if (topBairroElem) {
                topBairroElem.style.display = "block";
                topBairroElem.textContent = "—";
            }
            if (topBairroSub) topBairroSub.textContent = "0 notificações";
        }
    }

    // 4. Taxa de Cura
    const curas = filteredData.filter(d => d.EVOLUCAO === "CURA").length;
    const taxaCura = total > 0 ? ((curas / total) * 100).toFixed(1) : "0";
    document.getElementById("kpi-cura-rate").textContent = `${taxaCura}%`;

    const subCura = document.getElementById("kpi-cura-sub");
    if (subCura) {
        if (isComparative) {
            subCura.innerHTML = `
                <div class="kpi-comparative-breakdown">
                    ${activeYears.map((y, idx) => {
                        const yearData = filteredData.filter(d => d.ANO === y);
                        const c = yearData.filter(d => d.EVOLUCAO === "CURA").length;
                        const rate = yearData.length > 0 ? ((c / yearData.length) * 100).toFixed(1) : 0;
                        const color = getYearColor(y, idx);
                        return `<div class="kpi-comp-row">
                            <span class="kpi-comp-year" style="color:${color}">Curas ${y}:</span>
                            <span class="kpi-comp-val">${c} (${rate}%)</span>
                        </div>`;
                    }).join("")}
                </div>
            `;
        } else {
            subCura.textContent = `${curas.toLocaleString("pt-BR")} desfechos favoráveis de cura`;
        }
    }
}

// ==============================================================================
// 6. RENDERIZAÇÃO DOS GRÁFICOS DO DASHBOARD COM CURVAS COMPARATIVAS
// ==============================================================================

function renderAllCharts() {
    renderChartMes();
    renderChartSemana();
    renderChartIdade();
    renderChartSexo();
    renderChartBairro();
    renderChartClassificacao();
    renderChartEvolucao();
    renderDiagramaControle();
}

function destroyChart(key) {
    if (chartInstances[key]) {
        chartInstances[key].destroy();
        delete chartInstances[key];
    }
}

// 1. Notificações por Mês (Multi-linhas quando comparativo)
function renderChartMes() {
    destroyChart("mes");
    const canvas = document.getElementById("chart-mes");
    if (!canvas) return;

    const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    
    // Contagem real baseada em filteredData
    const confCounts = new Array(12).fill(0);
    const descCounts = new Array(12).fill(0);

    filteredData.forEach(d => {
        if (d.MES_NUM >= 1 && d.MES_NUM <= 12) {
            const mIdx = d.MES_NUM - 1;
            const cl = (d.CLASSIFICACAO || "").toUpperCase();
            if (cl.includes("CONFIRM")) confCounts[mIdx]++;
            else if (cl.includes("DESCART")) descCounts[mIdx]++;
        }
    });

    let datasets = [];

    if (filterMesStatus === 'ambos') {
        datasets = [
            {
                label: 'Confirmados',
                data: confCounts,
                borderColor: '#dc2626',
                backgroundColor: 'rgba(220, 38, 38, 0.12)',
                fill: true,
                borderWidth: 2.5,
                tension: 0.35,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: '#dc2626'
            },
            {
                label: 'Descartados',
                data: descCounts,
                borderColor: '#059669',
                backgroundColor: 'rgba(5, 150, 105, 0.10)',
                fill: true,
                borderWidth: 2.5,
                tension: 0.35,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: '#059669'
            }
        ];
    } else if (filterMesStatus === 'confirmados') {
        datasets = [
            {
                label: 'Casos Confirmados',
                data: confCounts,
                borderColor: '#dc2626',
                backgroundColor: 'rgba(220, 38, 38, 0.16)',
                fill: true,
                borderWidth: 3,
                tension: 0.35,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#dc2626'
            }
        ];
    } else if (filterMesStatus === 'descartados') {
        datasets = [
            {
                label: 'Casos Descartados',
                data: descCounts,
                borderColor: '#059669',
                backgroundColor: 'rgba(5, 150, 105, 0.16)',
                fill: true,
                borderWidth: 3,
                tension: 0.35,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#059669'
            }
        ];
    }

    chartInstances.mes = new Chart(canvas, {
        type: 'line',
        data: { labels: meses, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { boxWidth: 12, font: { family: 'Montserrat, sans-serif', weight: 'bold' } }
                },
                datalabels: {
                    ...DATALABEL_DEFAULTS,
                    anchor: 'end',
                    align: 'top',
                    offset: 4,
                    display: function(context) {
                        return context.dataset.data[context.dataIndex] > 0;
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, grace: '15%' }
            }
        }
    });
}

function renderChartSemana() {
    destroyChart("semana");
    const canvas = document.getElementById("chart-semana");
    if (!canvas) return;

    const allSemSet = new Set();
    filteredData.forEach(d => { if (d.SEMANA > 0) allSemSet.add(d.SEMANA); });
    const sortedSem = Array.from(allSemSet).sort((a, b) => a - b);
    const displaySem = sortedSem.length > 0 ? sortedSem : Array.from({length: 20}, (_, i) => i + 1);
    const labels = displaySem.map(s => `SE ${s}`);

    const confMap = {};
    const descMap = {};

    filteredData.forEach(d => {
        if (d.SEMANA > 0) {
            const cl = (d.CLASSIFICACAO || "").toUpperCase();
            if (cl.includes("CONFIRM")) confMap[d.SEMANA] = (confMap[d.SEMANA] || 0) + 1;
            else if (cl.includes("DESCART")) descMap[d.SEMANA] = (descMap[d.SEMANA] || 0) + 1;
        }
    });

    let datasets = [];

    if (filterSemanaStatus === 'ambos') {
        datasets = [
            {
                label: 'Confirmados',
                data: displaySem.map(s => confMap[s] || 0),
                backgroundColor: '#dc2626',
                borderRadius: 3,
                stack: 'semana'
            },
            {
                label: 'Descartados',
                data: displaySem.map(s => descMap[s] || 0),
                backgroundColor: '#059669',
                borderRadius: 3,
                stack: 'semana'
            }
        ];
    } else if (filterSemanaStatus === 'confirmados') {
        datasets = [
            {
                label: 'Confirmados',
                data: displaySem.map(s => confMap[s] || 0),
                backgroundColor: '#dc2626',
                borderRadius: 4
            }
        ];
    } else if (filterSemanaStatus === 'descartados') {
        datasets = [
            {
                label: 'Descartados',
                data: displaySem.map(s => descMap[s] || 0),
                backgroundColor: '#059669',
                borderRadius: 4
            }
        ];
    }

    chartInstances.semana = new Chart(canvas, {
        type: 'bar',
        data: { labels: labels, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'top', labels: { boxWidth: 12, font: { family: 'Montserrat, sans-serif', weight: 'bold' } } },
                datalabels: {
                    ...DATALABEL_DEFAULTS,
                    anchor: 'end',
                    align: 'top',
                    offset: 2,
                    display: function(context) { return context.dataset.data[context.dataIndex] > 0; }
                }
            },
            scales: {
                x: { stacked: filterSemanaStatus === 'ambos' },
                y: { stacked: filterSemanaStatus === 'ambos', beginAtZero: true, grace: '15%' }
            }
        }
    });
}

function renderChartIdade() {
    destroyChart("idade");
    const canvas = document.getElementById("chart-idade");
    if (!canvas) return;

    const counts = countBy(filteredData, "FAIXA_ETARIA");
    const labels = ["0 a 11 anos", "12 a 17 anos", "18 a 59 anos", "60+ anos"];
    const dataVals = labels.map(l => counts[l] || 0);

    chartInstances.idade = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Casos',
                data: dataVals,
                backgroundColor: ['#60a5fa', '#34d399', '#fbbf24', '#f87171'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                datalabels: { ...DATALABEL_DEFAULTS, anchor: 'end', align: 'top', offset: 2 }
            },
            scales: { y: { beginAtZero: true, grace: '15%' } }
        }
    });
}

// 4. Sexo
function renderChartSexo() {
    destroyChart("sexo");
    const canvas = document.getElementById("chart-sexo");
    if (!canvas) return;

    const counts = countBy(filteredData, "SEXO");
    const labels = [];
    const values = [];
    const colors = [];

    if (counts["F"]) { labels.push("Feminino"); values.push(counts["F"]); colors.push("#9333ea"); }
    if (counts["M"]) { labels.push("Masculino"); values.push(counts["M"]); colors.push("#2563eb"); }
    if (counts["IGN"]) { labels.push("Ignorado"); values.push(counts["IGN"]); colors.push("#94a3b8"); }

    chartInstances.sexo = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{ data: values, backgroundColor: colors }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' },
                datalabels: { ...DATALABEL_DEFAULTS, anchor: 'center', align: 'center', color: '#ffffff' }
            }
        }
    });
}

// 5. Bairros
function renderChartBairro() {
    destroyChart("bairro");
    const canvas = document.getElementById("chart-bairro");
    if (!canvas) return;

    // Agrupa dados por bairro a partir dos registros filtrados
    const bairroMap = {};
    filteredData.forEach(d => {
        let b = (d.BAIRRO || "").trim().toUpperCase();
        if (b.startsWith("VILA ESPERAN")) b = "VILA ESPERANÇA";
        if (b.startsWith("VILA MARACAN")) b = "VILA MARACANÃ";
        if (!b) b = "NÃO INFORMADO";

        if (!bairroMap[b]) {
            bairroMap[b] = { bairro: b, total: 0, conf: 0, desc: 0 };
        }
        bairroMap[b].total++;
        const cl = (d.CLASSIFICACAO || "").toUpperCase();
        if (cl.includes("CONFIRM")) bairroMap[b].conf++;
        else if (cl.includes("DESCART")) bairroMap[b].desc++;
    });

    const list = Object.values(bairroMap);

    // Ranking decrescente dinâmico de acordo com o filtro selecionado
    let sortedList = [];
    if (filterBairroStatus === 'confirmados') {
        sortedList = list.filter(item => item.conf > 0).sort((a, b) => b.conf - a.conf);
    } else if (filterBairroStatus === 'descartados') {
        sortedList = list.filter(item => item.desc > 0).sort((a, b) => b.desc - a.desc);
    } else {
        sortedList = list.filter(item => item.total > 0).sort((a, b) => b.total - a.total);
    }

    const displayList = sortedList.filter(item => item.bairro !== "NAO INFORMADO" && item.bairro !== "NÃO INFORMADO" && item.bairro !== "IGN");
    const labels = displayList.map(i => i.bairro);

    // Ajusta dinamicamente a altura para acomodar todos os bairros confortavelmente
    if (canvas.parentElement) {
        canvas.parentElement.style.height = Math.max(500, displayList.length * 26 + 40) + 'px';
    }

    let datasets = [];

    if (filterBairroStatus === 'ambos') {
        datasets = [
            {
                label: 'Confirmados',
                data: displayList.map(i => i.conf),
                backgroundColor: '#dc2626',
                borderRadius: 3,
                stack: 'bairros'
            },
            {
                label: 'Descartados',
                data: displayList.map(i => i.desc),
                backgroundColor: '#059669',
                borderRadius: 3,
                stack: 'bairros'
            }
        ];
    } else if (filterBairroStatus === 'confirmados') {
        datasets = [
            {
                label: 'Casos Confirmados',
                data: displayList.map(i => i.conf),
                backgroundColor: '#dc2626',
                borderRadius: 4
            }
        ];
    } else if (filterBairroStatus === 'descartados') {
        datasets = [
            {
                label: 'Casos Descartados',
                data: displayList.map(i => i.desc),
                backgroundColor: '#059669',
                borderRadius: 4
            }
        ];
    }

    chartInstances.bairro = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { font: { family: 'Montserrat, sans-serif', weight: 'bold' }, boxWidth: 12 }
                },
                datalabels: {
                    ...DATALABEL_DEFAULTS,
                    anchor: 'end',
                    align: 'right',
                    offset: 4,
                    display: function(context) { return context.dataset.data[context.dataIndex] > 0; }
                }
            },
            scales: {
                x: { stacked: filterBairroStatus === 'ambos', beginAtZero: true, grace: '15%' },
                y: { stacked: filterBairroStatus === 'ambos' }
            }
        }
    });
}

function renderChartClassificacao() {
    destroyChart("classificacao");
    const canvas = document.getElementById("chart-classificacao");
    if (!canvas) return;

    const counts = countBy(filteredData, "CLASSIFICACAO");
    const labels = Object.keys(counts);
    const dataVals = Object.values(counts);

    const colors = labels.map(l => {
        if (l.includes("CONFIRMADO")) return '#dc2626';
        if (l.includes("DESCARTADO")) return '#16a34a';
        if (l.includes("INVESTIGA")) return '#d97706';
        return '#64748b';
    });

    chartInstances.classificacao = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: dataVals,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 14,
                        padding: 16,
                        font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 12 },
                        color: '#203e33'
                    }
                },
                datalabels: {
                    color: '#ffffff',
                    font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 11 },
                    formatter: function(value, ctx) {
                        const total = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                        if (total === 0 || value === 0) return '';
                        const pct = ((value / total) * 100).toFixed(1);
                        return pct >= 5 ? `${pct}%` : '';
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 82, 45, 0.95)',
                    titleFont: { family: 'Montserrat, sans-serif', weight: 'bold', size: 13 },
                    bodyFont: { family: 'Montserrat, sans-serif', size: 12 },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const val = context.raw || 0;
                            const total = context.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
                            return ` ${context.label}: ${val.toLocaleString('pt-BR')} notificações (${pct}%)`;
                        }
                    }
                }
            }
        }
    });
}

// 8. Evolução Clínica
function renderChartEvolucao() {
    destroyChart("evolucao");
    const canvas = document.getElementById("chart-evolucao");
    if (!canvas) return;

    const counts = countBy(filteredData, "EVOLUCAO");
    const labels = Object.keys(counts);
    const dataVals = Object.values(counts);

    const colors = labels.map(l => {
        if (l.includes("CURA")) return '#039147';
        if (l.includes("OBITO") || l.includes("ÓBITO")) return '#dc2626';
        if (l.includes("INVESTIGA")) return '#d97706';
        return '#94a3b8';
    });

    chartInstances.evolucao = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: dataVals,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 14,
                        padding: 16,
                        font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 12 },
                        color: '#203e33'
                    }
                },
                datalabels: {
                    color: '#ffffff',
                    font: { family: 'Montserrat, sans-serif', weight: 'bold', size: 11 },
                    formatter: function(value, ctx) {
                        const total = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                        if (total === 0 || value === 0) return '';
                        const pct = ((value / total) * 100).toFixed(1);
                        return pct >= 5 ? `${pct}%` : '';
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 82, 45, 0.95)',
                    titleFont: { family: 'Montserrat, sans-serif', weight: 'bold', size: 13 },
                    bodyFont: { family: 'Montserrat, sans-serif', size: 12 },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const val = context.raw || 0;
                            const total = context.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
                            return ` ${context.label}: ${val.toLocaleString('pt-BR')} casos (${pct}%)`;
                        }
                    }
                }
            }
        }
    });
}

// ==============================================================================
// 7. RELATÓRIO EPIDEMIOLÓGICO SINTÉTICO NARRATIVO
// ==============================================================================

function toggleRelatorioEscrito() {
    const container = document.getElementById("relatorio-escrito-container");
    const btn = document.getElementById("btn-toggle-relatorio");
    if (!container) return;

    const isHidden = container.hidden;
    container.hidden = !isHidden;
    if (btn) {
        btn.textContent = isHidden ? "Ocultar relatório escrito" : "Gerar relatório escrito";
    }

    if (isHidden) {
        renderWrittenReport();
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function renderWrittenReport() {
    const container = document.getElementById("relatorio-escrito-conteudo");
    if (!container) return;

    if (!filteredData || filteredData.length === 0) {
        container.innerHTML = "<p>Não há dados disponíveis no recorte selecionado para geração do relatório sintético.</p>";
        return;
    }

    const total = filteredData.length;
    const confirmados = filteredData.filter(d => d.CLASSIFICACAO === "CONFIRMADO").length;
    const descartados = filteredData.filter(d => d.CLASSIFICACAO === "DESCARTADO").length;
    const taxaConf = ((confirmados / total) * 100).toFixed(1);

    const curas = filteredData.filter(d => d.EVOLUCAO === "CURA").length;
    const taxaCura = ((curas / total) * 100).toFixed(1);

    const bairroCounts = countBy(filteredData, "BAIRRO");
    const sortedBairros = Object.entries(bairroCounts).sort((a, b) => b[1] - a[1]);
    const topBairro = sortedBairros[0] || ["—", 0];
    const topBairroPct = ((topBairro[1] / total) * 100).toFixed(1);

    const idadeCounts = countBy(filteredData, "FAIXA_ETARIA");
    const sortedIdades = Object.entries(idadeCounts).sort((a, b) => b[1] - a[1]);
    const topIdade = sortedIdades[0] || ["—", 0];

    const activeYears = [...new Set(filteredData.map(d => d.ANO))].sort((a, b) => Number(a) - Number(b));
    const isComparative = activeYears.length > 1;

    let comparativeParagraph = "";
    if (isComparative) {
        const byYear = countBy(filteredData, "ANO");
        const compParts = activeYears.map(y => `${y}: ${byYear[y] || 0} notificações`).join(", ");
        comparativeParagraph = `
            <p><strong>6. Análise Comparativa Interanual:</strong> No recorte comparativo entre os anos de <strong>${activeYears.join(" e ")}</strong>, a distribuição do volume de casos foi: <strong>${compParts}</strong>. A comparação das curvas mensais e semanais permite verificar o comportamento do vetor e o avanço da cobertura vacinal e controle vetorial.</p>
        `;
    }

    container.innerHTML = `
        <div class="relatorio-narrativo-body">
            <p><strong>1. Síntese do Panorama Epidemiológico:</strong> No recorte selecionado da Série Histórica de Dengue de Itatiaia/RJ (Anos analisados: <strong>${activeYears.join(", ")}</strong>), foram consolidadas <strong>${total.toLocaleString('pt-BR')} notificações epidemiológicas</strong>.</p>
            
            <p><strong>2. Diagnóstico e Confirmação de Casos:</strong> Do volume total analisado, <strong>${confirmados.toLocaleString('pt-BR')} notificações foram confirmadas (${taxaConf}%)</strong> para Dengue e <strong>${descartados.toLocaleString('pt-BR')} casos descartados (${((descartados/total)*100).toFixed(1)}%)</strong>.</p>

            <p><strong>3. Distribuição Territorial:</strong> O bairro com maior incidência no recorte foi <strong>${escapeHtml(topBairro[0])}</strong> com ${topBairro[1].toLocaleString('pt-BR')} registros (<strong>${topBairroPct}%</strong> de todas as notificações filtradas).</p>

            <p><strong>4. Perfil Sociodemográfico:</strong> A faixa etária com maior incidência foi de <strong>${escapeHtml(topIdade[0])}</strong> (${topIdade[1]} casos).</p>

            <p><strong>5. Desfecho Clínico:</strong> Registrou-se uma taxa de cura/resolução de <strong>${taxaCura}% (${curas.toLocaleString('pt-BR')} curas)</strong>.</p>

            ${comparativeParagraph}
        </div>
    `;
}

// ==============================================================================
// 8. TABELA DE REGISTROS EPIDEMIOLÓGICOS E PAGINAÇÃO
// ==============================================================================

function renderTable() {
    const tbody = document.getElementById("table-body");
    if (!tbody) return;

    const total = filteredData.length;
    const badge = document.getElementById("table-count-badge");
    if (badge) badge.textContent = `${total.toLocaleString("pt-BR")} registros`;

    const totalPages = Math.ceil(total / rowsPerPage) || 1;
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * rowsPerPage;
    const pageRecords = filteredData.slice(startIdx, startIdx + rowsPerPage);

    tbody.innerHTML = "";

    if (pageRecords.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 2rem; color: var(--muted);">Nenhum registro encontrado para este recorte.</td></tr>`;
    } else {
        pageRecords.forEach(item => {
            const tr = document.createElement("tr");
            const tagClass = getTagClass(item.CLASSIFICACAO);

            tr.innerHTML = `
                <td><code>${escapeHtml(item.ID_NOTIF)}</code></td>
                <td>${escapeHtml(item.DATA_NOTIF || "-")}</td>
                <td>${escapeHtml(item.SEMANA > 0 ? "SE " + item.SEMANA : "-")}</td>
                <td><strong>${escapeHtml(item.ANO || "-")}</strong></td>
                <td>${escapeHtml(item.IDADE || "-")}</td>
                <td>${escapeHtml(item.SEXO || "-")}</td>
                <td>${escapeHtml(item.BAIRRO || "-")}</td>
                <td><span class="tag ${tagClass}">${escapeHtml(item.CLASSIFICACAO)}</span></td>
                <td>${escapeHtml(item.EVOLUCAO || "-")}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    const pageInfo = document.getElementById("page-info");
    if (pageInfo) pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;

    const prevBtn = document.getElementById("page-previous");
    const nextBtn = document.getElementById("page-next");
    if (prevBtn) prevBtn.disabled = (currentPage === 1);
    if (nextBtn) nextBtn.disabled = (currentPage >= totalPages);
}

function getTagClass(status) {
    if (!status) return "tag-na";
    const s = status.toUpperCase();
    if (s.includes("CONFIRMADO")) return "tag-conf";
    if (s.includes("DESCARTADO")) return "tag-desc";
    return "tag-na";
}

function prevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderTable();
    }
}

function nextPage() {
    const totalPages = Math.ceil(filteredData.length / rowsPerPage) || 1;
    if (currentPage < totalPages) {
        currentPage++;
        renderTable();
    }
}

// ==============================================================================
// 9. EXPORTAÇÃO SEGURA DE CSV COM FORMULA INJECTION PREVENTION
// ==============================================================================

function exportFilteredCSV() {
    if (!filteredData || filteredData.length === 0) {
        alert("Não há registros filtrados para exportação.");
        return;
    }

    const exportClean = filteredData.map(item => ({
        "ID_NOTIFICACAO": item.ID_NOTIF,
        "DATA_NOTIFICACAO": sanitizeCellValue(item.DATA_NOTIF),
        "SEMANA_EPIDEMIOLOGICA": item.SEMANA,
        "ANO": item.ANO,
        "IDADE": sanitizeCellValue(item.IDADE),
        "SEXO": item.SEXO,
                "BAIRRO": sanitizeCellValue(item.BAIRRO),
        "RUA": sanitizeCellValue(item.RUA || ""),
        "CLASSIFICACAO": sanitizeCellValue(item.CLASSIFICACAO),
        "EVOLUCAO": sanitizeCellValue(item.EVOLUCAO),
        "MUNICIPIO": sanitizeCellValue(item.MUNICIPIO)
    }));

    const csvStr = Papa.unparse(exportClean);
    const blob = new Blob(["\ufeff" + csvStr], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `dengue_serie_historica_itatiaia_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ==============================================================================
// 10. UTILITÁRIOS GERAIS E HIGIENIZAÇÃO DE DADOS
// ==============================================================================

function cleanBairro(bairro) {
    if (!bairro) return "NÃO INFORMADO";
    let b = String(bairro).trim().toUpperCase();
    b = b.replace(/VILA ESPERAN.A/g, "VILA ESPERANÇA");
    b = b.replace(/VILA MARACAN./g, "VILA MARACANÃ");
    return b;
}


function cleanRua(val) {
    if (!val) return "";
    let str = String(val).trim().toUpperCase();
    if (str === "IGN" || str === "NAO INFORMADO" || str === "NÃƒO INFORMADO" || str === "-" || str === "S/N" || str === "SN") return "";
    str = str.replace(/,\s*\d+.*$/, "");
    str = str.replace(/\s+N[ÂºÂ°\.]?\s*\d+.*$/i, "");
    str = str.replace(/\s+(AP|APTO|BLOCO|CASA|LOTE|QD|QUADRA)\s*.*$/i, "");
    return str.trim();
}

function cleanClassificacao(classif) {
    if (!classif) return "EM INVESTIGAÇÃO";
    let c = String(classif).trim().toUpperCase();
    if (c.includes("CONFIRMADO")) return "CONFIRMADO";
    if (c.includes("DESCARTADO")) return "DESCARTADO";
    if (c.includes("IGN") || c === "IGNORADO") return "IGNORADO";
    if (c.includes("SEM RESULTADO") || c.includes("INCONCLUIDO") || c.includes("INVESTIGA")) return "EM INVESTIGAÇÃO";
    return c;
}

function cleanEvolucao(evol) {
    if (!evol) return "IGNORADA";
    let e = String(evol).trim().toUpperCase();
    if (e.includes("CURA")) return "CURA";
    if (e.includes("OBITO") || e.includes("ÓBITO")) return "ÓBITO";
    if (e.includes("IGN")) return "IGNORADA";
    return e;
}

function parseAge(ageStr) {
    if (!ageStr) return 0;
    const str = String(ageStr).trim().toUpperCase();
    if (str.includes('M')) {
        const m = parseInt(str.replace('M', ''), 10) || 0;
        return m / 12;
    }
    const parsed = parseInt(str, 10);
    return isNaN(parsed) ? 0 : parsed;
}

function categorizeAge(ageNum) {
    if (ageNum < 12) return "0 a 11 anos";
    if (ageNum < 18) return "12 a 17 anos";
    if (ageNum < 60) return "18 a 59 anos";
    return "60+ anos";
}

function extractMonthFromDate(dateStr) {
    if (!dateStr) return 1;
    const parts = String(dateStr).split('/');
    if (parts.length >= 2) return parseInt(parts[1], 10) || 1;
    return 1;
}

const MONTH_NAMES = [
    { num: 1, name: "Janeiro" }, { num: 2, name: "Fevereiro" },
    { num: 3, name: "Março" }, { num: 4, name: "Abril" },
    { num: 5, name: "Maio" }, { num: 6, name: "Junho" },
    { num: 7, name: "Julho" }, { num: 8, name: "Agosto" },
    { num: 9, name: "Setembro" }, { num: 10, name: "Outubro" },
    { num: 11, name: "Novembro" }, { num: 12, name: "Dezembro" }
];

function sanitizeCellValue(val) {
    if (val === null || val === undefined) return "";
    let str = String(val).trim();
    if (str.length === 0) return "";
    const dangerousChars = ['=', '+', '-', '@', '\t', '\r'];
    if (dangerousChars.includes(str.charAt(0))) return "'" + str;
    return str;
}

function escapeHtml(str) {
    if (!str && str !== 0) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function normalizeHeaderKey(str) {
    if (!str) return "";
    return String(str)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Z0-9]/gi, "")
        .toUpperCase()
        .trim();
}

function getRowField(row, expectedKey) {
    if (!row) return "";
    if (row[expectedKey] !== undefined) return sanitizeCellValue(row[expectedKey]);

    const targetNorm = normalizeHeaderKey(expectedKey);
    for (const k in row) {
        if (normalizeHeaderKey(k) === targetNorm) {
            return sanitizeCellValue(row[k]);
        }
    }
    return "";
}

function countBy(arr, key) {
    return arr.reduce((acc, curr) => {
        const val = curr[key] || "Não informado";
        acc[val] = (acc[val] || 0) + 1;
        return acc;
    }, {});
}

function truncateText(str, maxLen) {
    if (!str) return "";
    return str.length > maxLen ? str.substring(0, maxLen) + "…" : str;
}

function setSyncStatus(state, message) {
    const el = document.getElementById("sync-status");
    if (el) {
        el.dataset.state = state;
        el.textContent = message;
    }
}

function toggleRefreshSpinner(isLoading) {
    const spinner = document.getElementById("refresh-spinner");
    const label = document.getElementById("refresh-label");
    const btn = document.getElementById("refresh-button");
    if (spinner) spinner.hidden = !isLoading;
    if (label) label.textContent = isLoading ? "Sincronizando..." : "Atualizar dados";
    if (btn) btn.disabled = isLoading;
}

function handleConnectionFailure(msg) {
    toggleRefreshSpinner(false);
    const loadingBanner = document.getElementById("loading-state");
    if (loadingBanner) loadingBanner.hidden = true;

    if (rawData && rawData.length > 0) {
        setSyncStatus("local", `Offline · Dados preservados (${new Date().toLocaleTimeString('pt-BR')})`);
    } else {
        document.body.classList.add("is-error");
        const errCard = document.getElementById("estado-erro");
        if (errCard) errCard.hidden = false;
        const errMsg = document.getElementById("estado-erro-mensagem");
        if (errMsg) errMsg.textContent = msg;
        setSyncStatus("error", "Erro na sincronização");
    }
}


/// ==============================================================================
// 9. MAPA DE GEORREFERENCIAMENTO DINÂMICO (LEAFLET + CENTROIDES OFICIAIS + MICRO-JITTER LGPD)
// ==============================================================================

// Centroides oficiais de alta precisão de todos os Bairros e Localidades de Itatiaia/RJ
const ITATIAIA_COORDINATES = {
    // Sede Urbana / Centro
    'CENTRO': { lat: -22.4961, lng: -44.5631, nome: 'Centro' },
    'VILA MAIA': { lat: -22.4925, lng: -44.5583, nome: 'Vila Maia' },
    'VILA ODETE': { lat: -22.4998, lng: -44.5684, nome: 'Vila Odete' },
    'CAMPO ALEGRE': { lat: -22.4912, lng: -44.5772, nome: 'Campo Alegre' },
    'JARDIM ITATIAIA': { lat: -22.5032, lng: -44.5595, nome: 'Jardim Itatiaia' },
    'VILA MAGNOLIA': { lat: -22.4975, lng: -44.5721, nome: 'Vila Magnólia' },
    'VILA MAGNÓLIA': { lat: -22.4975, lng: -44.5721, nome: 'Vila Magnólia' },
    'VILA PINHEIRO': { lat: -22.4891, lng: -44.5694, nome: 'Vila Pinheiro' },
    'VILA ESPERANCA': { lat: -22.4947, lng: -44.5822, nome: 'Vila Esperança' },
    'VILA ESPERANÇA': { lat: -22.4947, lng: -44.5822, nome: 'Vila Esperança' },
    'VILA PARAISO': { lat: -22.4862, lng: -44.5539, nome: 'Vila Paraíso' },
    'VILA PARAÍSO': { lat: -22.4862, lng: -44.5539, nome: 'Vila Paraíso' },
    'VILA FLORIDA': { lat: -22.4694, lng: -44.5428, nome: 'Vila Flórida' },
    'VILA FLÓRIDA': { lat: -22.4694, lng: -44.5428, nome: 'Vila Flórida' },
    'VILA MARTINS': { lat: -22.4845, lng: -44.5612, nome: 'Vila Martins' },
    'NOVA CONQUISTA': { lat: -22.4886, lng: -44.5861, nome: 'Nova Conquista' },
    'JARDIM PAINEIRAS': { lat: -22.5056, lng: -44.5642, nome: 'Jardim Paineiras' },
    'MARECHAL JARDIM': { lat: -22.4812, lng: -44.5492, nome: 'Marechal Jardim' },
    'JARDIM DAS ROSAS': { lat: -22.5011, lng: -44.5742, nome: 'Jardim das Rosas' },
    'VILA MARACANA': { lat: -22.4940, lng: -44.5660, nome: 'Vila Maracanã' },
    'VILA MARACANÃ': { lat: -22.4940, lng: -44.5660, nome: 'Vila Maracanã' },
    'BELVEDERE': { lat: -22.4880, lng: -44.5600, nome: 'Belvedere' },

    // Penedo e Vales
    'PENEDO': { lat: -22.4411, lng: -44.5269, nome: 'Penedo' },
    'JARDIM MARTINELLI': { lat: -22.4497, lng: -44.5386, nome: 'Jardim Martinelli' },
    'AFRANIO GODOY': { lat: -22.4450, lng: -44.5280, nome: 'Afrânio Godoy' },
    'AFRÂNIO GODOY': { lat: -22.4450, lng: -44.5280, nome: 'Afrânio Godoy' },
    'SANTO ANTONIO': { lat: -22.4380, lng: -44.5220, nome: 'Santo Antônio' },
    'SANTO ANTÔNIO': { lat: -22.4380, lng: -44.5220, nome: 'Santo Antônio' },
    'VALE DO ERMITAO': { lat: -22.4350, lng: -44.5320, nome: 'Vale do Ermitão' },
    'VALE DO ERMITÃO': { lat: -22.4350, lng: -44.5320, nome: 'Vale do Ermitão' },

    // Região Serrana de Visconde de Mauá / Maromba / Maringá
    'MARINGA': { lat: -22.3294, lng: -44.5958, nome: 'Maringá' },
    'MARINGÁ': { lat: -22.3294, lng: -44.5958, nome: 'Maringá' },
    'MAROMBA': { lat: -22.3361, lng: -44.6142, nome: 'Maromba' },
    'VALE DO PAVAO': { lat: -22.3489, lng: -44.5714, nome: 'Vale do Pavão' },
    'VALE DO PAVÃO': { lat: -22.3489, lng: -44.5714, nome: 'Vale do Pavão' },
    'VALE DAS CRUZES': { lat: -22.3556, lng: -44.5822, nome: 'Vale das Cruzes' },
    'PARQUE NACIONAL': { lat: -22.4536, lng: -44.6067, nome: 'Parque Nacional de Itatiaia' },

    // Notificações de Referência Regional
    'ITATIAIA': { lat: -22.4961, lng: -44.5631, nome: 'Itatiaia' },
    'RESENDE': { lat: -22.4688, lng: -44.4485, nome: 'Resende (Referência)' },
    'PORTO REAL': { lat: -22.4208, lng: -44.2906, nome: 'Porto Real' },
    'QUATIS': { lat: -22.4069, lng: -44.2575, nome: 'Quatis' },
    'BARRA MANSA': { lat: -22.5442, lng: -44.1714, nome: 'Barra Mansa' },
    'VOLTA REDONDA': { lat: -22.5232, lng: -44.1042, nome: 'Volta Redonda' },
    'RIO DE JANEIRO': { lat: -22.9068, lng: -43.1729, nome: 'Rio de Janeiro' },
    'SAO PAULO': { lat: -23.5505, lng: -46.6333, nome: 'São Paulo' },
    'SÃO PAULO': { lat: -23.5505, lng: -46.6333, nome: 'São Paulo' }
};

function normalizeGeoKey(str) {
    if (!str) return '';
    return String(str)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Z0-9]/gi, " ")
        .toUpperCase()
        .replace(/\s+/g, " ")
        .trim();
}

const ITATIAIA_REAL_STREETS = {
    'AFRICA I': { lat: -22.431939, lng: -44.536522, rua: 'AFRICA I', bairro: 'PENEDO', source: 'osm' },
    'AFRICA I|PENEDO': { lat: -22.431939, lng: -44.536522, rua: 'AFRICA I', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA BRASIL': { lat: -22.441626, lng: -44.524617, rua: 'AVENIDA BRASIL', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA BRASIL|PENEDO': { lat: -22.441626, lng: -44.524617, rua: 'AVENIDA BRASIL', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA COUNTRY CLUB': { lat: -22.48985, lng: -44.573466, rua: 'AVENIDA COUNTRY CLUB', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'AVENIDA COUNTRY CLUB|CAMPO ALEGRE': { lat: -22.48985, lng: -44.573466, rua: 'AVENIDA COUNTRY CLUB', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'AVENIDA DAS MANGUEIRAS': { lat: -22.440552, lng: -44.523462, rua: 'AVENIDA DAS MANGUEIRAS', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA DAS MANGUEIRAS|PENEDO': { lat: -22.440552, lng: -44.523462, rua: 'AVENIDA DAS MANGUEIRAS', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA DOS EXPEDICIONARIOS': { lat: -22.520404, lng: -44.579589, rua: 'AVENIDA DOS EXPEDICIONARIOS', bairro: 'VILA PARAISO', source: 'osm' },
    'AVENIDA DOS EXPEDICIONARIOS|CENTRO': { lat: -22.520404, lng: -44.579589, rua: 'AVENIDA DOS EXPEDICIONARIOS', bairro: 'CENTRO', source: 'osm' },
    'AVENIDA DOS EXPEDICIONARIOS|VILA PARAISO': { lat: -22.520404, lng: -44.579589, rua: 'AVENIDA DOS EXPEDICIONARIOS', bairro: 'VILA PARAISO', source: 'osm' },
    'AVENIDA DOS ILHEUS': { lat: -22.46864, lng: -44.502645, rua: 'AVENIDA DOS ILHEUS', bairro: 'MARECHAL JARDIM', source: 'osm' },
    'AVENIDA DOS ILHEUS|MARECHAL JARDIM': { lat: -22.46864, lng: -44.502645, rua: 'AVENIDA DOS ILHEUS', bairro: 'MARECHAL JARDIM', source: 'osm' },
    'AVENIDA DOS IPES': { lat: -22.487227, lng: -44.573831, rua: 'AVENIDA DOS IPES', bairro: 'VILA PINHEIRO', source: 'cep_awesomeapi' },
    'AVENIDA DOS IPES|VILA PINHEIRO': { lat: -22.487227, lng: -44.573831, rua: 'AVENIDA DOS IPES', bairro: 'VILA PINHEIRO', source: 'cep_awesomeapi' },
    'AVENIDA FINLANDIA': { lat: -22.435204, lng: -44.529351, rua: 'AVENIDA FINLANDIA', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA FINLANDIA|PENEDO': { lat: -22.435204, lng: -44.529351, rua: 'AVENIDA FINLANDIA', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA LAURO MENDES BERNARDES': { lat: -22.486862, lng: -44.563077, rua: 'AVENIDA LAURO MENDES BERNARDES', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'AVENIDA LAURO MENDES BERNARDES|JARDIM ITATIAIA': { lat: -22.486862, lng: -44.563077, rua: 'AVENIDA LAURO MENDES BERNARDES', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'AVENIDA PENEDO': { lat: -22.446909, lng: -44.524132, rua: 'AVENIDA PENEDO', bairro: 'PENEDO', source: 'osm' },
    'AVENIDA PENEDO|PENEDO': { lat: -22.446909, lng: -44.524132, rua: 'AVENIDA PENEDO', bairro: 'PENEDO', source: 'osm' },
    'CENTRO': { lat: -22.496735, lng: -44.563248, rua: 'CENTRO', bairro: 'MARINGA', source: 'osm' },
    'CENTRO|MARINGA': { lat: -22.496735, lng: -44.563248, rua: 'CENTRO', bairro: 'MARINGA', source: 'osm' },
    'ESTRADA DE FURNAS': { lat: -22.493486, lng: -44.57734, rua: 'ESTRADA DE FURNAS', bairro: 'NOVA CONQUISTA', source: 'osm' },
    'ESTRADA DE FURNAS|NOVA CONQUISTA': { lat: -22.493486, lng: -44.57734, rua: 'ESTRADA DE FURNAS', bairro: 'NOVA CONQUISTA', source: 'osm' },
    'JAMBEIRO I': { lat: -22.423212, lng: -44.53128, rua: 'JAMBEIRO I', bairro: 'PENEDO', source: 'osm_q' },
    'JAMBEIRO I|PENEDO': { lat: -22.423212, lng: -44.53128, rua: 'JAMBEIRO I', bairro: 'PENEDO', source: 'osm_q' },
    'RUA 10': { lat: -22.486916, lng: -44.560224, rua: 'RUA 10', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 10|JARDIM ITATIAIA': { lat: -22.486916, lng: -44.560224, rua: 'RUA 10', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 13': { lat: -22.488886, lng: -44.562831, rua: 'RUA 13', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 13|JARDIM ITATIAIA': { lat: -22.488886, lng: -44.562831, rua: 'RUA 13', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 14': { lat: -22.488627, lng: -44.562296, rua: 'RUA 14', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 14|JARDIM ITATIAIA': { lat: -22.488627, lng: -44.562296, rua: 'RUA 14', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 14|NOVA CONQUISTA': { lat: -22.488627, lng: -44.562296, rua: 'RUA 14', bairro: 'NOVA CONQUISTA', source: 'osm' },
    'RUA 2': { lat: -22.499522, lng: -44.589711, rua: 'RUA 2', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 2|JARDIM ITATIAIA': { lat: -22.499522, lng: -44.589711, rua: 'RUA 2', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 24': { lat: -22.493349, lng: -44.574369, rua: 'RUA 24', bairro: 'NOVA CONQUISTA', source: 'osm' },
    'RUA 24|NOVA CONQUISTA': { lat: -22.493349, lng: -44.574369, rua: 'RUA 24', bairro: 'NOVA CONQUISTA', source: 'osm' },
    'RUA 28': { lat: -22.486963, lng: -44.565549, rua: 'RUA 28', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 28|JARDIM ITATIAIA': { lat: -22.486963, lng: -44.565549, rua: 'RUA 28', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 3': { lat: -22.493349, lng: -44.574369, rua: 'RUA 3', bairro: 'NOVA CONQUISTA', source: 'osm' },
    'RUA 3|JARDIM ITATIAIA': { lat: -22.498676, lng: -44.589352, rua: 'RUA 3', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 3|NOVA CONQUISTA': { lat: -22.493349, lng: -44.574369, rua: 'RUA 3', bairro: 'NOVA CONQUISTA', source: 'osm' },
    'RUA 44': { lat: -22.488592, lng: -44.562651, rua: 'RUA 44', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 44|JARDIM ITATIAIA': { lat: -22.488592, lng: -44.562651, rua: 'RUA 44', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 9': { lat: -22.487357, lng: -44.559831, rua: 'RUA 9', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA 9|JARDIM ITATIAIA': { lat: -22.487357, lng: -44.559831, rua: 'RUA 9', bairro: 'JARDIM ITATIAIA', source: 'osm' },
    'RUA A': { lat: -22.41867, lng: -44.551897, rua: 'RUA A', bairro: 'PENEDO', source: 'osm' },
    'RUA A|PENEDO': { lat: -22.41867, lng: -44.551897, rua: 'RUA A', bairro: 'PENEDO', source: 'osm' },
    'RUA ALAMEDA DOS SABIAS': { lat: -22.4452, lng: -44.5251, rua: 'RUA ALAMEDA DOS SABIAS', bairro: 'PENEDO', source: 'osm' },
    'RUA ALAMEDA DOS SABIAS|PENEDO': { lat: -22.4452, lng: -44.5251, rua: 'RUA ALAMEDA DOS SABIAS', bairro: 'PENEDO', source: 'osm' },
    'RUA BARAO DE MAUA': { lat: -22.488516, lng: -44.572205, rua: 'RUA BARAO DE MAUA', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA BARAO DE MAUA|CAMPO ALEGRE': { lat: -22.488516, lng: -44.572205, rua: 'RUA BARAO DE MAUA', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA BELA VISTA': { lat: -22.443379, lng: -44.528644, rua: 'RUA BELA VISTA', bairro: 'PENEDO', source: 'osm' },
    'RUA BELA VISTA|PENEDO': { lat: -22.443379, lng: -44.528644, rua: 'RUA BELA VISTA', bairro: 'PENEDO', source: 'osm' },
    'RUA BOM JESUS DE SANTANA': { lat: -22.497814, lng: -44.569041, rua: 'RUA BOM JESUS DE SANTANA', bairro: 'VILA MAGNOLIA', source: 'osm' },
    'RUA BOM JESUS DE SANTANA|VILA MAGNOLIA': { lat: -22.497814, lng: -44.569041, rua: 'RUA BOM JESUS DE SANTANA', bairro: 'VILA MAGNOLIA', source: 'osm' },
    'RUA CANTO VERDE': { lat: -22.442473, lng: -44.518012, rua: 'RUA CANTO VERDE', bairro: 'PENEDO', source: 'cep_awesomeapi' },
    'RUA CANTO VERDE|PENEDO': { lat: -22.442473, lng: -44.518012, rua: 'RUA CANTO VERDE', bairro: 'PENEDO', source: 'cep_awesomeapi' },
    'RUA CAPITAO EDUARDO': { lat: -22.493898, lng: -44.557129, rua: 'RUA CAPITAO EDUARDO', bairro: 'JARDIM PAINEIRAS', source: 'osm' },
    'RUA CAPITAO EDUARDO AUGUSTO DA SILVA': { lat: -22.493898, lng: -44.557129, rua: 'RUA CAPITAO EDUARDO AUGUSTO DA SILVA', bairro: 'JARDIM PAINEIRAS', source: 'osm' },
    'RUA CAPITAO EDUARDO AUGUSTO DA SILVA|JARDIM PAINEIRAS': { lat: -22.493898, lng: -44.557129, rua: 'RUA CAPITAO EDUARDO AUGUSTO DA SILVA', bairro: 'JARDIM PAINEIRAS', source: 'osm' },
    'RUA CAPITAO EDUARDO|JARDIM PAINEIRAS': { lat: -22.493898, lng: -44.557129, rua: 'RUA CAPITAO EDUARDO', bairro: 'JARDIM PAINEIRAS', source: 'osm' },
    'RUA CORONEL ALFREDO SODRE': { lat: -22.493721, lng: -44.5705, rua: 'RUA CORONEL ALFREDO SODRE', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA CORONEL ALFREDO SODRE|CAMPO ALEGRE': { lat: -22.493721, lng: -44.5705, rua: 'RUA CORONEL ALFREDO SODRE', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA DA HARMONIA': { lat: -22.4398, lng: -44.5275, rua: 'RUA DA HARMONIA', bairro: 'PENEDO', source: 'osm' },
    'RUA DA HARMONIA|PENEDO': { lat: -22.4398, lng: -44.5275, rua: 'RUA DA HARMONIA', bairro: 'PENEDO', source: 'osm' },
    'RUA DAS MARGARIDAS': { lat: -22.502361, lng: -44.614216, rua: 'RUA DAS MARGARIDAS', bairro: 'VILA FLORIDA', source: 'osm' },
    'RUA DAS MARGARIDAS|VILA FLORIDA': { lat: -22.502361, lng: -44.614216, rua: 'RUA DAS MARGARIDAS', bairro: 'VILA FLORIDA', source: 'osm' },
    'RUA DOS OPERARIOS': { lat: -22.44618, lng: -44.521875, rua: 'RUA DOS OPERARIOS', bairro: 'PENEDO', source: 'osm' },
    'RUA DOS OPERARIOS|PENEDO': { lat: -22.44618, lng: -44.521875, rua: 'RUA DOS OPERARIOS', bairro: 'PENEDO', source: 'osm' },
    'RUA EDGAR BERNARDES': { lat: -22.499398, lng: -44.558924, rua: 'RUA EDGAR BERNARDES', bairro: 'VILA PINHEIRO', source: 'osm' },
    'RUA EDGAR BERNARDES|VILA PINHEIRO': { lat: -22.499398, lng: -44.558924, rua: 'RUA EDGAR BERNARDES', bairro: 'VILA PINHEIRO', source: 'osm' },
    'RUA ESMERALDA': { lat: -22.497941, lng: -44.568019, rua: 'RUA ESMERALDA', bairro: 'VILA MAGNOLIA', source: 'osm' },
    'RUA ESMERALDA|VILA MAGNOLIA': { lat: -22.497941, lng: -44.568019, rua: 'RUA ESMERALDA', bairro: 'VILA MAGNOLIA', source: 'osm' },
    'RUA EUPIDIO TAUMATURGO': { lat: -22.50035, lng: -44.565106, rua: 'RUA EUPIDIO TAUMATURGO', bairro: 'VILA ODETE', source: 'osm' },
    'RUA EUPIDIO TAUMATURGO|VILA ODETE': { lat: -22.50035, lng: -44.565106, rua: 'RUA EUPIDIO TAUMATURGO', bairro: 'VILA ODETE', source: 'osm' },
    'RUA GEORGETA MARINS MOTTA': { lat: -22.5012, lng: -44.564566, rua: 'RUA GEORGETA MARINS MOTTA', bairro: 'VILA ODETE', source: 'cep_awesomeapi' },
    'RUA GEORGETA MARINS MOTTA|VILA ODETE': { lat: -22.5012, lng: -44.564566, rua: 'RUA GEORGETA MARINS MOTTA', bairro: 'VILA ODETE', source: 'cep_awesomeapi' },
    'RUA JOSE FERREIRA': { lat: -22.436708, lng: -44.533365, rua: 'RUA JOSE FERREIRA', bairro: 'PENEDO', source: 'cep_awesomeapi' },
    'RUA JOSE FERREIRA|PENEDO': { lat: -22.436708, lng: -44.533365, rua: 'RUA JOSE FERREIRA', bairro: 'PENEDO', source: 'cep_awesomeapi' },
    'RUA JULIANA CAMPOS NEVES': { lat: -22.496676, lng: -44.566213, rua: 'RUA JULIANA CAMPOS NEVES', bairro: 'VILA ESPERANÇA', source: 'osm' },
    'RUA JULIANA CAMPOS NEVES|VILA ESPERANCA': { lat: -22.496676, lng: -44.566213, rua: 'RUA JULIANA CAMPOS NEVES', bairro: 'VILA ESPERANÇA', source: 'osm' },
    'RUA LUCIO MENDES BERNARDES': { lat: -22.497404, lng: -44.552602, rua: 'RUA LUCIO MENDES BERNARDES', bairro: 'JARDIM ITATIAIA', source: 'cep_awesomeapi' },
    'RUA LUCIO MENDES BERNARDES|JARDIM ITATIAIA': { lat: -22.497404, lng: -44.552602, rua: 'RUA LUCIO MENDES BERNARDES', bairro: 'JARDIM ITATIAIA', source: 'cep_awesomeapi' },
    'RUA MARIA RITA NOVELINO': { lat: -22.483235, lng: -44.572177, rua: 'RUA MARIA RITA NOVELINO', bairro: 'VILA PINHEIRO', source: 'osm' },
    'RUA MARIA RITA NOVELINO|VILA PINHEIRO': { lat: -22.483235, lng: -44.572177, rua: 'RUA MARIA RITA NOVELINO', bairro: 'VILA PINHEIRO', source: 'osm' },
    'RUA NAIR OLIVEIRA DA SILVA': { lat: -22.4935, lng: -44.5592, rua: 'RUA NAIR OLIVEIRA DA SILVA', bairro: 'CENTRO', source: 'osm' },
    'RUA NAIR OLIVEIRA DA SILVA|CENTRO': { lat: -22.4935, lng: -44.5592, rua: 'RUA NAIR OLIVEIRA DA SILVA', bairro: 'CENTRO', source: 'osm' },
    'RUA OBY LOYOLA': { lat: -22.491862, lng: -44.567705, rua: 'RUA OBY LOYOLA', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA OBY LOYOLA|CAMPO ALEGRE': { lat: -22.491862, lng: -44.567705, rua: 'RUA OBY LOYOLA', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA ONDINA MACEDO': { lat: -22.492301, lng: -44.568716, rua: 'RUA ONDINA MACEDO', bairro: 'CENTRO', source: 'cep_awesomeapi' },
    'RUA ONDINA MACEDO|CENTRO': { lat: -22.492301, lng: -44.568716, rua: 'RUA ONDINA MACEDO', bairro: 'CENTRO', source: 'cep_awesomeapi' },
    'RUA OTACILIO JOSE DA SILVA': { lat: -22.493352, lng: -44.557271, rua: 'RUA OTACILIO JOSE DA SILVA', bairro: 'JARDIM PAINEIRAS', source: 'osm' },
    'RUA OTACILIO JOSE DA SILVA|JARDIM PAINEIRAS': { lat: -22.493352, lng: -44.557271, rua: 'RUA OTACILIO JOSE DA SILVA', bairro: 'JARDIM PAINEIRAS', source: 'osm' },
    'RUA PAINEIRAS': { lat: -22.496704, lng: -44.557954, rua: 'RUA PAINEIRAS', bairro: 'VILA PINHEIRO', source: 'cep_awesomeapi' },
    'RUA PAINEIRAS|VILA PINHEIRO': { lat: -22.496704, lng: -44.557954, rua: 'RUA PAINEIRAS', bairro: 'VILA PINHEIRO', source: 'cep_awesomeapi' },
    'RUA PEREIRA BARRETO': { lat: -22.50039, lng: -44.558731, rua: 'RUA PEREIRA BARRETO', bairro: 'CENTRO', source: 'osm' },
    'RUA PEREIRA BARRETO|CENTRO': { lat: -22.50039, lng: -44.558731, rua: 'RUA PEREIRA BARRETO', bairro: 'CENTRO', source: 'osm' },
    'RUA PROJETADA': { lat: -22.502352, lng: -44.614048, rua: 'RUA PROJETADA', bairro: 'PENEDO', source: 'cep_awesomeapi' },
    'RUA PROJETADA|PENEDO': { lat: -22.502352, lng: -44.614048, rua: 'RUA PROJETADA', bairro: 'PENEDO', source: 'cep_awesomeapi' },
    'RUA ROBERTO COTRIM': { lat: -22.487336, lng: -44.572648, rua: 'RUA ROBERTO COTRIM', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA ROBERTO COTRIM|CAMPO ALEGRE': { lat: -22.487336, lng: -44.572648, rua: 'RUA ROBERTO COTRIM', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA ROBERTO SILVEIRA': { lat: -22.491293, lng: -44.572123, rua: 'RUA ROBERTO SILVEIRA', bairro: 'VILA ODETE', source: 'cep_awesomeapi' },
    'RUA ROBERTO SILVEIRA|VILA ODETE': { lat: -22.491293, lng: -44.572123, rua: 'RUA ROBERTO SILVEIRA', bairro: 'VILA ODETE', source: 'cep_awesomeapi' },
    'RUA SAO JORGE': { lat: -22.491827, lng: -44.565122, rua: 'RUA SAO JORGE', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA SAO JORGE|CAMPO ALEGRE': { lat: -22.491827, lng: -44.565122, rua: 'RUA SAO JORGE', bairro: 'CAMPO ALEGRE', source: 'osm' },
    'RUA SAO JOSE': { lat: -22.497792, lng: -44.561569, rua: 'RUA SAO JOSE', bairro: 'CENTRO', source: 'osm' },
    'RUA SAO JOSE|CENTRO': { lat: -22.497792, lng: -44.561569, rua: 'RUA SAO JOSE', bairro: 'CENTRO', source: 'osm' },
    'RUA TIEPOLO': { lat: -22.451225, lng: -44.520063, rua: 'RUA TIEPOLO', bairro: 'JARDIM MARTINELLI', source: 'cep_awesomeapi' },
    'RUA TIEPOLO|JARDIM MARTINELLI': { lat: -22.451225, lng: -44.520063, rua: 'RUA TIEPOLO', bairro: 'JARDIM MARTINELLI', source: 'cep_awesomeapi' },
    'RUA VIGNOLIA': { lat: -22.457075, lng: -44.515776, rua: 'RUA VIGNOLIA', bairro: 'JARDIM MARTINELLI', source: 'osm' },
    'RUA VIGNOLIA|JARDIM MARTINELLI': { lat: -22.457075, lng: -44.515776, rua: 'RUA VIGNOLIA', bairro: 'JARDIM MARTINELLI', source: 'osm' },
    'TRAVESSA SANTOS': { lat: -22.44311, lng: -44.530886, rua: 'TRAVESSA SANTOS', bairro: 'PENEDO', source: 'osm' },
    'TRAVESSA SANTOS|PENEDO': { lat: -22.44311, lng: -44.530886, rua: 'TRAVESSA SANTOS', bairro: 'PENEDO', source: 'osm' },
    'VALDEMAR BERNARDES': { lat: -22.494655, lng: -44.556663, rua: 'VALDEMAR BERNARDES', bairro: 'JARDIM PAINEIRAS', source: 'cep_awesomeapi' },
    'VALDEMAR BERNARDES|JARDIM PAINEIRAS': { lat: -22.494655, lng: -44.556663, rua: 'VALDEMAR BERNARDES', bairro: 'JARDIM PAINEIRAS', source: 'cep_awesomeapi' },
    'VALE DOS REIS': { lat: -22.460943, lng: -44.492804, rua: 'VALE DOS REIS', bairro: 'PENEDO', source: 'osm' },
    'VALE DOS REIS|PENEDO': { lat: -22.460943, lng: -44.492804, rua: 'VALE DOS REIS', bairro: 'PENEDO', source: 'osm' },
};



/**
 * ResoluÃ§Ã£o do georreferenciamento por rua real ou centrÃ³ide oficial do bairro (LGPD)
 * - Se a rua estiver presente, ancora na coordenada geogrÃ¡fica REAL da rua em Itatiaia.
 * - Se a rua nÃ£o for informada (ex.: sÃ©ries histÃ³ricas ou notificaÃ§Ãµes genÃ©ricas), ancora no centrÃ³ide oficial do bairro.
 * - NUNCA expÃµe o nÃºmero da residÃªncia ou dados que permitam identificar a moradia exata do cidadÃ£o.
 */
function resolveCoordinates(bairro, rua, municipio) {
    const normBairro = normalizeGeoKey(bairro);
    const normRua = normalizeGeoKey(rua);
    const normMunic = normalizeGeoKey(municipio || 'ITATIAIA');

    if (normRua && normRua !== 'NAO INFORMADO' && normRua !== 'NAO INFORMADA' && normRua !== 'CENTRO') {
        const compositeKey = normRua + '|' + normBairro;
        if (ITATIAIA_REAL_STREETS[compositeKey]) {
            const s = ITATIAIA_REAL_STREETS[compositeKey];
            return { lat: s.lat, lng: s.lng, isStreet: true, rua: s.rua || normRua, bairro: s.bairro || normBairro };
        }
        if (ITATIAIA_REAL_STREETS[normRua]) {
            const s = ITATIAIA_REAL_STREETS[normRua];
            return { lat: s.lat, lng: s.lng, isStreet: true, rua: s.rua || normRua, bairro: s.bairro || normBairro };
        }
        for (const [k, s] of Object.entries(ITATIAIA_REAL_STREETS)) {
            if (!k.includes('|') && (normRua.includes(k) || k.includes(normRua))) {
                return { lat: s.lat, lng: s.lng, isStreet: true, rua: s.rua || k, bairro: s.bairro || normBairro };
            }
        }
    }

    if (normBairro && ITATIAIA_COORDINATES[normBairro]) {
        const c = ITATIAIA_COORDINATES[normBairro];
        return { lat: c.lat, lng: c.lng, isStreet: false, bairro: c.nome || normBairro };
    }

    for (const [k, coords] of Object.entries(ITATIAIA_COORDINATES)) {
        if (normBairro && (normBairro.includes(k) || k.includes(normBairro))) {
            return { lat: coords.lat, lng: coords.lng, isStreet: false, bairro: coords.nome || k };
        }
    }

    if (normMunic && ITATIAIA_COORDINATES[normMunic]) {
        const c = ITATIAIA_COORDINATES[normMunic];
        return { lat: c.lat, lng: c.lng, isStreet: false, bairro: c.nome || normMunic };
    }

    const def = ITATIAIA_COORDINATES['CENTRO'];
    return { lat: def.lat, lng: def.lng, isStreet: false, bairro: def.nome || 'Centro' };
}

/**
 * OrganizaÃ§Ã£o geoespacial dos casos com georreferenciamento real de ruas (LGPD)
 * - Para casos com rua identificada: posiciona os casos na rua real onde ocorreram.
 * - Quando houver mÃºltiplos casos na mesma rua: NÃƒO sobrepor; posiciona os casos lado a lado ("ao lado do outro").
 * - NÃ£o marca a casa do paciente (sem nÃºmero/complemento), garantindo 100% de conformidade com a LGPD.
 * - Para casos sem rua: distribui suavemente ao redor do centrÃ³ide do bairro.
 */
function layoutRecordsOnStreets(records) {
    if (!records || !Array.isArray(records) || records.length === 0) return;

    // 1. Agrupar registros por Ã‚ncora GeogrÃ¡fica (Rua Real ou CentrÃ³ide do Bairro)
    const anchorMap = new Map();

    records.forEach((rec) => {
        const resolved = resolveCoordinates(rec.BAIRRO, rec.RUA, rec.MUNICIPIO);
        const groupKey = resolved.isStreet
            ? ('STREET:' + resolved.rua + '|' + resolved.bairro)
            : ('CENTROID:' + resolved.bairro);

        if (!anchorMap.has(groupKey)) {
            anchorMap.set(groupKey, { resolved: resolved, items: [] });
        }
        anchorMap.get(groupKey).items.push(rec);
    });

    // 2. Para cada grupo, posicionar os casos sem sobreposiÃ§Ã£o
    anchorMap.forEach((group) => {
        const resolved = group.resolved;
        const items = group.items;

        // Ordenar casos: CONFIRMADO primeiro, depois EM INVESTIGAÃ‡ÃƒO, depois DESCARTADO
        items.sort((a, b) => {
            const order = { 'CONFIRMADO': 1, 'EM INVESTIGAÃ‡ÃƒO': 2, 'EM INVESTIGACAO': 2, 'DESCARTADO': 3 };
            const oA = order[a.CLASSIFICACAO] || 4;
            const oB = order[b.CLASSIFICACAO] || 4;
            return oA - oB;
        });

        const N = items.length;

        if (resolved.isStreet) {
            // MÃºltiplos casos na MESMA RUA: alinhar LADO A LADO ("ao lado do outro"), sem sobreposiÃ§Ã£o
            // EspaÃ§amento de ~15 metros para visualizaÃ§Ã£o clara de marcadores individuais
            const maxCols = 8;
            const numCols = Math.min(N, maxCols);
            const numRows = Math.ceil(N / maxCols);
            const stepLngMeters = 15;
            const stepLatMeters = 15;

            items.forEach((item, i) => {
                const col = i % maxCols;
                const row = Math.floor(i / maxCols);

                // Offset horizontal: alinha lado a lado
                const dxMeters = (col - (numCols - 1) / 2) * stepLngMeters;
                // Offset vertical para linhas subsequentes (se mais de 8 casos)
                const dyMeters = (row - (numRows - 1) / 2) * -stepLatMeters;

                const caseLat = resolved.lat + (dyMeters / 111111);
                const caseLng = resolved.lng + (dxMeters / (111111 * Math.cos(resolved.lat * Math.PI / 180)));

                item._computedCoords = [caseLat, caseLng];
            });
        } else {
            // Casos sem rua: dispersÃ£o regular ao redor do centrÃ³ide oficial do bairro
            items.forEach((item, i) => {
                if (N === 1) {
                    item._computedCoords = [resolved.lat, resolved.lng];
                    return;
                }
                const ringCapacities = [6, 10, 14, 18, 24];
                let remaining = i;
                let targetRing = 1;
                let posInRing = i;
                let countInRing = 6;
                let currentRadius = 35; // metros do centrÃ³ide

                for (let r = 0; r < ringCapacities.length; r++) {
                    const cap = ringCapacities[r];
                    if (remaining < cap) {
                        targetRing = r + 1;
                        posInRing = remaining;
                        countInRing = Math.min(cap, N - (i - remaining));
                        currentRadius = 35 + (r * 25);
                        break;
                    }
                    remaining -= cap;
                    if (r === ringCapacities.length - 1) {
                        currentRadius = 35 + ((r + 1) * 25);
                        countInRing = 20;
                        posInRing = remaining % 20;
                    }
                }

                const angle = (posInRing / countInRing) * 2 * Math.PI + (targetRing * 0.4);
                const caseLat = resolved.lat + (currentRadius * Math.sin(angle)) / 111111;
                const caseLng = resolved.lng + (currentRadius * Math.cos(angle)) / (111111 * Math.cos(resolved.lat * Math.PI / 180));

                item._computedCoords = [caseLat, caseLng];
            });
        }
    });
}

function getPointCoordinates(record, index) {
    if (record && record._computedCoords) {
        return record._computedCoords;
    }
    const resolved = resolveCoordinates(record ? record.BAIRRO : '', record ? record.RUA : '', record ? record.MUNICIPIO : '');
    return [resolved.lat, resolved.lng];
}

// CONTROLE DO MAPA LEAFLET & OVITRAMPAS INTEGRADO
// ==============================================================================

const OVITRAMPAS_DEFAULT_DATA = {"metadata": {"municipio": "Itatiaia/RJ", "ano": 2026, "total_pes": 15, "total_ciclos": 28, "ciclo_mais_recente": "c_28", "ciclo_mais_recente_label": "28ª Leitura (29/09/2026)", "fonte": "Vigilância Ambiental / Setor de Vetores de Itatiaia - Monitoramento de Ovitrampas em PEs"}, "ciclos": [{"key": "c_1", "num": 1, "label": "1ª Leitura (14/01/2026)", "date": "14/01/2026"}, {"key": "c_2", "num": 2, "label": "2ª Leitura (10/03/2026)", "date": "10/03/2026"}, {"key": "c_3", "num": 3, "label": "3ª Leitura (17/03/2026)", "date": "17/03/2026"}, {"key": "c_4", "num": 4, "label": "4ª Leitura (31/03/2026)", "date": "31/03/2026"}, {"key": "c_5", "num": 5, "label": "5ª Leitura (13/04/2026)", "date": "13/04/2026"}, {"key": "c_6", "num": 6, "label": "6ª Leitura (20/04/2026)", "date": "20/04/2026"}, {"key": "c_7", "num": 7, "label": "7ª Leitura (22/04/2026)", "date": "22/04/2026"}, {"key": "c_8", "num": 8, "label": "8ª Leitura (29/04/2026)", "date": "29/04/2026"}, {"key": "c_9", "num": 9, "label": "9ª Leitura (05/05/2026)", "date": "05/05/2026"}, {"key": "c_10", "num": 10, "label": "10ª Leitura (12/05/2026)", "date": "12/05/2026"}, {"key": "c_11", "num": 11, "label": "11ª Leitura (18/05/2026)", "date": "18/05/2026"}, {"key": "c_12", "num": 12, "label": "12ª Leitura (26/05/2026)", "date": "26/05/2026"}, {"key": "c_13", "num": 13, "label": "13ª Leitura (08/06/2026)", "date": "08/06/2026"}, {"key": "c_14", "num": 14, "label": "14ª Leitura (10/06/2026)", "date": "10/06/2026"}, {"key": "c_15", "num": 15, "label": "15ª Leitura (16/06/2026)", "date": "16/06/2026"}, {"key": "c_16", "num": 16, "label": "16ª Leitura (22/06/2026)", "date": "22/06/2026"}, {"key": "c_17", "num": 17, "label": "17ª Leitura (30/06/2026)", "date": "30/06/2026"}, {"key": "c_18", "num": 18, "label": "18ª Leitura (07/07/2026)", "date": "07/07/2026"}, {"key": "c_19", "num": 19, "label": "19ª Leitura (14/07/2026)", "date": "14/07/2026"}, {"key": "c_20", "num": 20, "label": "20ª Leitura (21/07/2026)", "date": "21/07/2026"}, {"key": "c_21", "num": 21, "label": "21ª Leitura (28/07/2026)", "date": "28/07/2026"}, {"key": "c_22", "num": 22, "label": "22ª Leitura (11/08/2026)", "date": "11/08/2026"}, {"key": "c_23", "num": 23, "label": "23ª Leitura (18/08/2026)", "date": "18/08/2026"}, {"key": "c_24", "num": 24, "label": "24ª Leitura (25/08/2026)", "date": "25/08/2026"}, {"key": "c_25", "num": 25, "label": "25ª Leitura (10/09/2026)", "date": "10/09/2026"}, {"key": "c_26", "num": 26, "label": "26ª Leitura (15/09/2026)", "date": "15/09/2026"}, {"key": "c_27", "num": 27, "label": "27ª Leitura (23/09/2026)", "date": "23/09/2026"}, {"key": "c_28", "num": 28, "label": "28ª Leitura (29/09/2026)", "date": "29/09/2026"}], "pes": [{"id": "PE-01", "nome": "Borracharia Chopoto", "logradouro": "Rodovia Presidente Dutra", "bairro": "Campo Alegre", "tipo": "Borracharia", "lat": -22.4905, "lng": -44.576, "total_ovos_ano": 624, "leituras_realizadas": 28, "leituras_positivas": 15, "indice_positividade": 53.6, "media_ovos": 22.3, "ultimo_valor": 70, "leituras": {"c_1": 58, "c_2": 0, "c_3": 11, "c_4": 0, "c_5": 14, "c_6": 60, "c_7": 47, "c_8": 18, "c_9": 64, "c_10": 0, "c_11": 27, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 0, "c_18": 0, "c_19": 102, "c_20": 23, "c_21": 14, "c_22": 38, "c_23": 66, "c_24": 0, "c_25": 12, "c_26": 0, "c_27": 0, "c_28": 70}}, {"id": "PE-02", "nome": "Reciclagem Campo Alegre", "logradouro": "Rua Oby Loyola", "bairro": "Campo Alegre", "tipo": "Reciclagem", "lat": -22.49177, "lng": -44.56835, "total_ovos_ano": 106, "leituras_realizadas": 28, "leituras_positivas": 3, "indice_positividade": 10.7, "media_ovos": 3.8, "ultimo_valor": 0, "leituras": {"c_1": 9, "c_2": 0, "c_3": 12, "c_4": 0, "c_5": 0, "c_6": 0, "c_7": 0, "c_8": 0, "c_9": 0, "c_10": 0, "c_11": 0, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 0, "c_18": 0, "c_19": 0, "c_20": 85, "c_21": 0, "c_22": 0, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 0, "c_28": 0}}, {"id": "PE-03", "nome": "Oficina do Ronaldo", "logradouro": "Rua Gomes Leite", "bairro": "Campo Alegre", "tipo": "Oficina Mecânica", "lat": -22.49507, "lng": -44.56618, "total_ovos_ano": 2346, "leituras_realizadas": 28, "leituras_positivas": 23, "indice_positividade": 82.1, "media_ovos": 83.8, "ultimo_valor": 133, "leituras": {"c_1": 30, "c_2": 96, "c_3": 0, "c_4": 307, "c_5": 135, "c_6": 0, "c_7": 80, "c_8": 67, "c_9": 93, "c_10": 62, "c_11": 78, "c_12": 38, "c_13": 0, "c_14": 0, "c_15": 45, "c_16": 25, "c_17": 80, "c_18": 137, "c_19": 126, "c_20": 62, "c_21": 295, "c_22": 171, "c_23": 83, "c_24": 86, "c_25": 114, "c_26": 3, "c_27": 0, "c_28": 133}}, {"id": "PE-04", "nome": "Dona Dulce", "logradouro": "Rua Antonina Ramos Freire", "bairro": "Campo Alegre", "tipo": "Ponto Comercial", "lat": -22.49399, "lng": -44.56901, "total_ovos_ano": 2000, "leituras_realizadas": 24, "leituras_positivas": 21, "indice_positividade": 87.5, "media_ovos": 83.3, "ultimo_valor": 39, "leituras": {"c_1": 220, "c_2": 10, "c_3": 77, "c_4": 192, "c_5": null, "c_6": null, "c_7": 57, "c_8": null, "c_9": 58, "c_10": 37, "c_11": 97, "c_12": 6, "c_13": 97, "c_14": 97, "c_15": 80, "c_16": 173, "c_17": 8, "c_18": 29, "c_19": 153, "c_20": 54, "c_21": 35, "c_22": 0, "c_23": 0, "c_24": 460, "c_25": 21, "c_26": 0, "c_27": null, "c_28": 39}}, {"id": "PE-05", "nome": "Reciclagem Nova Itatiaia", "logradouro": "Rua Projetada", "bairro": "Coutry Club", "tipo": "Reciclagem", "lat": -22.49, "lng": -44.573, "total_ovos_ano": 261, "leituras_realizadas": 27, "leituras_positivas": 8, "indice_positividade": 29.6, "media_ovos": 9.7, "ultimo_valor": 0, "leituras": {"c_1": 42, "c_2": 0, "c_3": 0, "c_4": 10, "c_5": 0, "c_6": 0, "c_7": 0, "c_8": 36, "c_9": 95, "c_10": 20, "c_11": 0, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": null, "c_16": 0, "c_17": 0, "c_18": 0, "c_19": 0, "c_20": 0, "c_21": 2, "c_22": 3, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 53, "c_28": 0}}, {"id": "PE-06", "nome": "Moacir", "logradouro": "Rua 06", "bairro": "Nova Conquista", "tipo": "Ponto Residencial / Galpão", "lat": -22.4886, "lng": -44.5861, "total_ovos_ano": 0, "leituras_realizadas": 0, "leituras_positivas": 0, "indice_positividade": 0, "media_ovos": 0, "ultimo_valor": null, "leituras": {"c_1": null, "c_2": null, "c_3": null, "c_4": null, "c_5": null, "c_6": null, "c_7": null, "c_8": null, "c_9": null, "c_10": null, "c_11": null, "c_12": null, "c_13": null, "c_14": null, "c_15": null, "c_16": null, "c_17": null, "c_18": null, "c_19": null, "c_20": null, "c_21": null, "c_22": null, "c_23": null, "c_24": null, "c_25": null, "c_26": null, "c_27": null, "c_28": null}}, {"id": "PE-07", "nome": "Reciclagem Édson", "logradouro": "Avenida dos Ypês", "bairro": "Vila Pinheiro", "tipo": "Reciclagem", "lat": -22.4891, "lng": -44.5694, "total_ovos_ano": 899, "leituras_realizadas": 28, "leituras_positivas": 12, "indice_positividade": 42.9, "media_ovos": 32.1, "ultimo_valor": 0, "leituras": {"c_1": 40, "c_2": 70, "c_3": 66, "c_4": 147, "c_5": 80, "c_6": 0, "c_7": 167, "c_8": 167, "c_9": 25, "c_10": 95, "c_11": 0, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 0, "c_18": 0, "c_19": 0, "c_20": 13, "c_21": 7, "c_22": 0, "c_23": 22, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 0, "c_28": 0}}, {"id": "PE-08", "nome": "Adilson Concerto", "logradouro": "Rua 13", "bairro": "Jardim Itatiaia", "tipo": "Oficina Mecânica", "lat": -22.5032, "lng": -44.5595, "total_ovos_ano": 1798, "leituras_realizadas": 28, "leituras_positivas": 19, "indice_positividade": 67.9, "media_ovos": 64.2, "ultimo_valor": 58, "leituras": {"c_1": 36, "c_2": 40, "c_3": 216, "c_4": 148, "c_5": 95, "c_6": 51, "c_7": 120, "c_8": 95, "c_9": 127, "c_10": 81, "c_11": 125, "c_12": 25, "c_13": 0, "c_14": 0, "c_15": 57, "c_16": 115, "c_17": 0, "c_18": 70, "c_19": 90, "c_20": 79, "c_21": 170, "c_22": 0, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 0, "c_28": 58}}, {"id": "PE-09", "nome": "Cemitério", "logradouro": "Rua Elpídio Tamartugo", "bairro": "Vila Odete", "tipo": "Cemitério Municipal", "lat": -22.50098, "lng": -44.56512, "total_ovos_ano": 651, "leituras_realizadas": 28, "leituras_positivas": 11, "indice_positividade": 39.3, "media_ovos": 23.2, "ultimo_valor": 59, "leituras": {"c_1": 21, "c_2": 0, "c_3": 62, "c_4": 130, "c_5": 78, "c_6": 68, "c_7": 15, "c_8": 75, "c_9": 43, "c_10": 0, "c_11": 58, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 0, "c_18": 42, "c_19": 0, "c_20": 0, "c_21": 0, "c_22": 0, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 0, "c_28": 59}}, {"id": "PE-10", "nome": "Oficina PMI", "logradouro": "Rua Osmar Amorim", "bairro": "Vila Odete", "tipo": "Oficina / Garagem PMI", "lat": -22.50105, "lng": -44.56283, "total_ovos_ano": 913, "leituras_realizadas": 28, "leituras_positivas": 15, "indice_positividade": 53.6, "media_ovos": 32.6, "ultimo_valor": 0, "leituras": {"c_1": 41, "c_2": 78, "c_3": 53, "c_4": 110, "c_5": 0, "c_6": 17, "c_7": 175, "c_8": 135, "c_9": 56, "c_10": 0, "c_11": 31, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 0, "c_18": 0, "c_19": 81, "c_20": 0, "c_21": 1, "c_22": 0, "c_23": 0, "c_24": 48, "c_25": 12, "c_26": 46, "c_27": 29, "c_28": 0}}, {"id": "PE-11", "nome": "Oficina MR", "logradouro": "Rua Edgar Bernardes", "bairro": "Vila Paraíso", "tipo": "Oficina Mecânica", "lat": -22.4862, "lng": -44.5539, "total_ovos_ano": 470, "leituras_realizadas": 28, "leituras_positivas": 11, "indice_positividade": 39.3, "media_ovos": 16.8, "ultimo_valor": 0, "leituras": {"c_1": 0, "c_2": 0, "c_3": 45, "c_4": 237, "c_5": 8, "c_6": 0, "c_7": 0, "c_8": 0, "c_9": 47, "c_10": 0, "c_11": 0, "c_12": 60, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 28, "c_17": 14, "c_18": 26, "c_19": 0, "c_20": 2, "c_21": 2, "c_22": 1, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 0, "c_28": 0}}, {"id": "PE-12", "nome": "Reciclagem Vila Martins", "logradouro": "Rua Nilo Peçanha", "bairro": "Vila Martins", "tipo": "Reciclagem", "lat": -22.4845, "lng": -44.5612, "total_ovos_ano": 721, "leituras_realizadas": 28, "leituras_positivas": 13, "indice_positividade": 46.4, "media_ovos": 25.8, "ultimo_valor": 45, "leituras": {"c_1": 50, "c_2": 0, "c_3": 26, "c_4": 199, "c_5": 0, "c_6": 0, "c_7": 5, "c_8": 78, "c_9": 75, "c_10": 31, "c_11": 0, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 0, "c_18": 0, "c_19": 114, "c_20": 0, "c_21": 21, "c_22": 1, "c_23": 0, "c_24": 75, "c_25": 1, "c_26": 0, "c_27": 0, "c_28": 45}}, {"id": "PE-13", "nome": "Borracharia do Paraíba", "logradouro": "Rodovia Presidente Dutra", "bairro": "Centro", "tipo": "Borracharia", "lat": -22.4965, "lng": -44.5635, "total_ovos_ano": 384, "leituras_realizadas": 28, "leituras_positivas": 8, "indice_positividade": 28.6, "media_ovos": 13.7, "ultimo_valor": 0, "leituras": {"c_1": 9, "c_2": 0, "c_3": 40, "c_4": 168, "c_5": 62, "c_6": 0, "c_7": 0, "c_8": 16, "c_9": 0, "c_10": 0, "c_11": 0, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 55, "c_18": 0, "c_19": 0, "c_20": 0, "c_21": 0, "c_22": 0, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 32, "c_27": 2, "c_28": 0}}, {"id": "PE-14", "nome": "Borracharia Antigo Mulambo", "logradouro": "Rodovia Presidente Dutra", "bairro": "Centro", "tipo": "Borracharia", "lat": -22.4975, "lng": -44.562, "total_ovos_ano": 1015, "leituras_realizadas": 28, "leituras_positivas": 11, "indice_positividade": 39.3, "media_ovos": 36.2, "ultimo_valor": 0, "leituras": {"c_1": 93, "c_2": 92, "c_3": 170, "c_4": 70, "c_5": 48, "c_6": 55, "c_7": 0, "c_8": 159, "c_9": 0, "c_10": 29, "c_11": 0, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 225, "c_16": 0, "c_17": 20, "c_18": 54, "c_19": 0, "c_20": 0, "c_21": 0, "c_22": 0, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 0, "c_28": 0}}, {"id": "PE-15", "nome": "Penedo Kart", "logradouro": "Rodovia Tramujas Mader", "bairro": "Jardim Martinele", "tipo": "Pista / Parque Esportivo", "lat": -22.4497, "lng": -44.5386, "total_ovos_ano": 79, "leituras_realizadas": 28, "leituras_positivas": 5, "indice_positividade": 17.9, "media_ovos": 2.8, "ultimo_valor": 0, "leituras": {"c_1": 47, "c_2": 11, "c_3": 0, "c_4": 11, "c_5": 0, "c_6": 0, "c_7": 0, "c_8": 8, "c_9": 0, "c_10": 0, "c_11": 0, "c_12": 0, "c_13": 0, "c_14": 0, "c_15": 0, "c_16": 0, "c_17": 0, "c_18": 0, "c_19": 0, "c_20": 0, "c_21": 2, "c_22": 0, "c_23": 0, "c_24": 0, "c_25": 0, "c_26": 0, "c_27": 0, "c_28": 0}}]};

let geoMap = null;
let mapClusterGroup = null;
let mapPointsLayer = null;
let mapOvitrampasLayer = null;

let currentMapStatusFilter = 'todos';
let currentMapViewMode = 'clusters';
let currentMapLayerMode = 'ambos'; // 'ambos' | 'dengue' | 'ovitrampas'
let currentOvitrampaCycle = 'c_28'; // Padrão: 28ª Leitura (29/09/2026 - Mais Recente)
let ovitrampasData = OVITRAMPAS_DEFAULT_DATA;

/**
 * Escala Cromática Oficial de Ovitrampas (Fiel à Classificação da Vigilância)
 * 0 ovos: Azul Claro (#74d7ff)
 * 1-20: Verde Claro (#c1ff7e)
 * 21-50: Amarelo (#ffff00)
 * 51-100: Laranja (#f98401)
 * 101-X ovos: Vermelho (#fe0000)
 * Sem informação: Roxo (#7f017f)
 */
function getOvitrampaColor(eggs) {
    if (eggs === null || eggs === undefined || eggs === '' || isNaN(eggs)) {
        return {
            color: '#7f017f',
            strokeColor: '#581c87',
            label: 'Sem informação',
            textDark: false,
            level: 'none'
        };
    }
    const val = Number(eggs);
    if (val === 0) {
        return {
            color: '#74d7ff',
            strokeColor: '#0284c7',
            label: '0 ovos',
            textDark: true,
            level: 'zero'
        };
    } else if (val >= 1 && val <= 20) {
        return {
            color: '#c1ff7e',
            strokeColor: '#65a30d',
            label: '1-20 ovos',
            textDark: true,
            level: 'baixo'
        };
    } else if (val >= 21 && val <= 50) {
        return {
            color: '#ffff00',
            strokeColor: '#ca8a04',
            label: '21-50 ovos',
            textDark: true,
            level: 'medio'
        };
    } else if (val >= 51 && val <= 100) {
        return {
            color: '#f98401',
            strokeColor: '#c2410c',
            label: '51-100 ovos',
            textDark: false,
            level: 'alto'
        };
    } else {
        return {
            color: '#fe0000',
            strokeColor: '#991b1b',
            label: '101-X ovos',
            textDark: false,
            level: 'critico'
        };
    }
}

async function loadOvitrampasData() {
    try {
        const res = await fetch('dados/ovitrampas.json');
        if (res.ok) {
            const data = await res.json();
            if (data && data.pes && Array.isArray(data.pes)) {
                ovitrampasData = data;
            }
        }
    } catch (e) {
        console.info('Usando dataset nativo embutido de Ovitrampas (fallback offline).');
        ovitrampasData = OVITRAMPAS_DEFAULT_DATA;
    }
    populateOvitrampasCycleSelect();
    renderOvitrampasLayer();
}

function populateOvitrampasCycleSelect() {
    const select = document.getElementById("select-ovitrampa-ciclo");
    if (!select || !ovitrampasData || !ovitrampasData.ciclos) return;

    select.innerHTML = '';

    // Adiciona ciclos em ordem decrescente (mais recente primeiro)
    const revCycles = [...ovitrampasData.ciclos].reverse();
    revCycles.forEach((c, idx) => {
        const opt = document.createElement("option");
        opt.value = c.key;
        opt.textContent = idx === 0 ? `${c.label} · Mais Recente` : c.label;
        if (c.key === currentOvitrampaCycle) {
            opt.selected = true;
        }
        select.appendChild(opt);
    });

    // Opções especiais de consolidação
    const oviAno = (ovitrampasData && ovitrampasData.metadata && ovitrampasData.metadata.ano) ? ovitrampasData.metadata.ano : 2026;
    const optTotal = document.createElement("option");
    optTotal.value = 'total';
    optTotal.textContent = `Total Acumulado no Ano (${oviAno})`;
    select.appendChild(optTotal);

    const optMedia = document.createElement("option");
    optMedia.value = 'media';
    optMedia.textContent = 'Média por Leitura Realizada';
    select.appendChild(optMedia);
}

function initGeoMap() {
    const mapContainer = document.getElementById("mapa-georreferenciado");
    if (!mapContainer || typeof L === 'undefined') return;

    if (geoMap) {
        geoMap.invalidateSize();
        return;
    }

    // Inicializa o mapa centrado no município de Itatiaia
    geoMap = L.map('mapa-georreferenciado', {
        center: [-22.4961, -44.5631],
        zoom: 13,
        minZoom: 10,
        maxZoom: 18,
        zoomControl: true,
        scrollWheelZoom: true
    });

    // Camada base CartoDB Voyager em português (limpa, moderna e governamental)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(geoMap);

    // Inicializa o Cluster Group para casos de Dengue
    if (typeof L.markerClusterGroup === 'function') {
        mapClusterGroup = L.markerClusterGroup({
            showCoverageOnHover: false,
            maxClusterRadius: 40,
            spiderfyOnMaxZoom: true,
            iconCreateFunction: function(cluster) {
                const count = cluster.getChildCount();
                let cClass = 'marker-cluster-small';
                if (count > 50) cClass = 'marker-cluster-large';
                else if (count > 15) cClass = 'marker-cluster-medium';
                return new L.DivIcon({
                    html: `<div><span>${count.toLocaleString('pt-BR')}</span></div>`,
                    className: `marker-cluster ${cClass}`,
                    iconSize: new L.Point(40, 40)
                });
            }
        });
        geoMap.addLayer(mapClusterGroup);
    }

    // Inicializa a camada de pontos individuais de Dengue
    mapPointsLayer = L.layerGroup();

    // Inicializa a camada de Ovitrampas (PEs)
    mapOvitrampasLayer = L.layerGroup();
    geoMap.addLayer(mapOvitrampasLayer);

    // Carrega dados de Ovitrampas
    loadOvitrampasData();

    // Redimensionamento responsivo
    window.addEventListener('resize', () => {
        if (geoMap) geoMap.invalidateSize();
    });

    // Atualiza feedback de inicialização
    const fb = document.getElementById("map-geo-feedback");
    if (fb) fb.textContent = "Mapa pronto · Georreferenciamento e Ovitrampas ativos";
}

function renderOvitrampasLayer() {
    if (!geoMap || !mapOvitrampasLayer) return;
    mapOvitrampasLayer.clearLayers();

    if (currentMapLayerMode === 'dengue') {
        if (geoMap.hasLayer(mapOvitrampasLayer)) {
            geoMap.removeLayer(mapOvitrampasLayer);
        }
        return;
    }

    if (!ovitrampasData || !Array.isArray(ovitrampasData.pes)) return;

    let totalOvosCiclo = 0;
    let armadilhasPositivas = 0;
    let maxEggs = -1;
    let maxPe = null;

    const oviAno = (ovitrampasData && ovitrampasData.metadata && ovitrampasData.metadata.ano) ? ovitrampasData.metadata.ano : 2026;
    ovitrampasData.pes.forEach((pe) => {
        let eggVal = null;
        let cycleLabel = 'Ciclo';

        if (currentOvitrampaCycle === 'total') {
            eggVal = pe.total_ovos_ano;
            cycleLabel = `Total Acumulado (${oviAno})`;
        } else if (currentOvitrampaCycle === 'media') {
            eggVal = pe.media_ovos;
            cycleLabel = 'Média por Leitura';
        } else {
            eggVal = pe.leituras ? pe.leituras[currentOvitrampaCycle] : null;
            const foundCyc = ovitrampasData.ciclos ? ovitrampasData.ciclos.find(c => c.key === currentOvitrampaCycle) : null;
            cycleLabel = foundCyc ? foundCyc.label : currentOvitrampaCycle;
        }

        const isNumeric = (typeof eggVal === 'number' && !isNaN(eggVal));
        if (isNumeric) {
            totalOvosCiclo += eggVal;
            if (eggVal > 0) armadilhasPositivas++;
            if (eggVal > maxEggs) {
                maxEggs = eggVal;
                maxPe = pe;
            }
        }

        const colorInfo = getOvitrampaColor(eggVal);
        const isCrit = isNumeric && eggVal >= 101;
        const eggDisplay = isNumeric ? eggVal.toLocaleString('pt-BR') : (eggVal || 'Sem leitura');
        const textColor = colorInfo.textDark ? '#0f172a' : '#ffffff';

        // Pin DivIcon elegante com contorno de risco e código PE
        const pinIcon = L.divIcon({
            className: 'custom-ovitrampa-div-icon',
            html: `
                <div class="ovitrampa-marker-wrapper ${isCrit ? 'is-critical' : ''}">
                    <div class="ovitrampa-pin" style="background-color: ${colorInfo.color}; border-color: ${colorInfo.strokeColor};">
                        <div class="ovitrampa-pin-inner" style="color: ${textColor};">
                            ${isNumeric ? (eggVal > 999 ? '+1k' : eggVal) : '?'}
                        </div>
                    </div>
                    <span class="ovitrampa-badge-label">${escapeHtml(pe.id)}</span>
                </div>
            `,
            iconSize: [40, 48],
            iconAnchor: [20, 36],
            popupAnchor: [0, -36]
        });

        const marker = L.marker([pe.lat, pe.lng], {
            icon: pinIcon,
            title: `${pe.id} - ${pe.nome}: ${eggDisplay} ovos (${colorInfo.label})`,
            zIndexOffset: 1000
        });

        // Histórico recente (últimos 4 ciclos registrados)
        let historyCells = '';
        if (ovitrampasData.ciclos && Array.isArray(ovitrampasData.ciclos)) {
            const last4 = ovitrampasData.ciclos.slice(-4);
            historyCells = last4.map(c => {
                const v = pe.leituras ? pe.leituras[c.key] : null;
                const cInfo = getOvitrampaColor(v);
                const vDisplay = (v !== null && v !== undefined && !isNaN(v)) ? v : '—';
                const cellTextCol = cInfo.color === '#ffff00' ? '#854d0e' : cInfo.color;
                return `
                    <div class="ovi-hist-cell">
                        <span class="ovi-hist-label">${escapeHtml(c.num + 'ª')}</span>
                        <span class="ovi-hist-val" style="color: ${cellTextCol};">${vDisplay}</span>
                    </div>
                `;
            }).join('');
        }

        const popupContent = `
            <div class="geo-popup-card ovitrampa-popup">
                <div class="ovi-popup-badge-bar">
                    <strong style="font-size: 0.92rem; color: var(--fg);">${escapeHtml(pe.id)} · ${escapeHtml(pe.nome)}</strong>
                    <span class="ovi-risk-tag" style="background-color: ${colorInfo.color}; color: ${textColor};">
                        ${escapeHtml(colorInfo.label)}
                    </span>
                </div>
                <div class="geo-popup-row"><strong>Tipo:</strong> ${escapeHtml(pe.tipo)}</div>
                <div class="geo-popup-row"><strong>Logradouro:</strong> ${escapeHtml(pe.logradouro)}</div>
                <div class="geo-popup-row"><strong>Bairro:</strong> ${escapeHtml(pe.bairro)} · Itatiaia/RJ</div>
                
                <div style="margin: 8px 0; padding: 8px 10px; background: var(--surface-raised); border-radius: 6px; border: 1px solid var(--border);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:0.75rem; color:var(--muted);">${escapeHtml(cycleLabel)}:</span>
                        <strong style="font-size:1.05rem; color:${colorInfo.strokeColor};">${eggDisplay} ovos</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; font-size:0.72rem; color:var(--muted);">
                        <span>Acumulado ${escapeHtml(String(oviAno))}: <strong>${pe.total_ovos_ano.toLocaleString('pt-BR')}</strong></span>
                        <span>Média/leitura: <strong>${pe.media_ovos}</strong></span>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:2px; font-size:0.72rem; color:var(--muted);">
                        <span>Positividade no ano: <strong>${pe.indice_positividade}%</strong></span>
                        <span>Coletas: <strong>${pe.leituras_positivas}/${pe.leituras_realizadas}</strong></span>
                    </div>
                </div>

                <div style="font-size:0.68rem; font-weight:700; color:var(--muted); margin-top:6px; text-transform:uppercase; letter-spacing:0.04em;">Últimas 4 Leituras:</div>
                <div class="ovi-history-grid">
                    ${historyCells}
                </div>
            </div>
        `;

        marker.bindPopup(popupContent);

        // Hover para abrir popup de forma fluida
        marker.on('mouseover', function() {
            this.openPopup();
        });

        // Raio de dispersão / voo da fêmea do mosquito (150m) para armadilhas com oviposição significativa
        if (isNumeric && eggVal >= 21) {
            const circleColor = colorInfo.color;
            const radiusCircle = L.circle([pe.lat, pe.lng], {
                radius: 150,
                color: colorInfo.strokeColor,
                weight: 1,
                opacity: 0.6,
                fillColor: circleColor,
                fillOpacity: isCrit ? 0.16 : 0.08,
                dashArray: isCrit ? null : '4, 4'
            });
            mapOvitrampasLayer.addLayer(radiusCircle);
        }

        mapOvitrampasLayer.addLayer(marker);
    });

    if (!geoMap.hasLayer(mapOvitrampasLayer)) {
        geoMap.addLayer(mapOvitrampasLayer);
    }

    // Atualiza contadores na barra do mapa
    const elOviTotal = document.getElementById("map-stat-ovi-total");
    const elOviPos = document.getElementById("map-stat-ovi-pos");
    const elOviEggs = document.getElementById("map-stat-ovi-eggs");
    const elOviMax = document.getElementById("map-stat-ovi-max");

    if (elOviTotal) elOviTotal.textContent = ovitrampasData.pes.length;
    if (elOviPos) elOviPos.textContent = `${armadilhasPositivas}/${ovitrampasData.pes.length} (${Math.round(armadilhasPositivas / ovitrampasData.pes.length * 100)}%)`;
    if (elOviEggs) elOviEggs.textContent = totalOvosCiclo.toLocaleString('pt-BR');
    if (elOviMax) {
        elOviMax.textContent = maxPe ? `${maxPe.id} (${maxEggs} ovos)` : '0 ovos';
    }
}

function updateGeoMap(records) {
    if (!geoMap || typeof L === 'undefined') return;

    const dataToUse = records || filteredData || [];

    // 1. Filtragem por camada de status clínico
    let visibleRecords = dataToUse;
    if (currentMapStatusFilter === 'confirmados') {
        visibleRecords = dataToUse.filter(d => d.CLASSIFICACAO === 'CONFIRMADO');
    } else if (currentMapStatusFilter === 'investigacao') {
        visibleRecords = dataToUse.filter(d => d.CLASSIFICACAO === 'EM INVESTIGAÇÃO' || d.CLASSIFICACAO === 'EM INVESTIGACAO');
    } else if (currentMapStatusFilter === 'descartados') {
        visibleRecords = dataToUse.filter(d => d.CLASSIFICACAO === 'DESCARTADO');
    }

    // 2. Atualiza os contadores na barra do mapa (Casos de Dengue)
    const countTotal = dataToUse.length;
    const countConf = dataToUse.filter(d => d.CLASSIFICACAO === 'CONFIRMADO').length;
    const countInv = dataToUse.filter(d => d.CLASSIFICACAO === 'EM INVESTIGAÇÃO' || d.CLASSIFICACAO === 'EM INVESTIGACAO').length;
    const countDesc = dataToUse.filter(d => d.CLASSIFICACAO === 'DESCARTADO').length;

    const elTotal = document.getElementById("map-stat-total");
    const elConf = document.getElementById("map-stat-conf");
    const elInv = document.getElementById("map-stat-inv");
    const elDesc = document.getElementById("map-stat-desc");
    const elFeedback = document.getElementById("map-geo-feedback");

    if (elTotal) elTotal.textContent = countTotal.toLocaleString('pt-BR');
    if (elConf) elConf.textContent = countConf.toLocaleString('pt-BR');
    if (elInv) elInv.textContent = countInv.toLocaleString('pt-BR');
    if (elDesc) elDesc.textContent = countDesc.toLocaleString('pt-BR');

    // 3. Limpa marcadores anteriores de Dengue
    if (mapClusterGroup) mapClusterGroup.clearLayers();
    if (mapPointsLayer) mapPointsLayer.clearLayers();

    // 4. Renderiza Ovitrampas de acordo com a camada ativa
    renderOvitrampasLayer();

    // 5. Se o modo for 'ovitrampas', não renderiza casos de dengue
    if (currentMapLayerMode === 'ovitrampas') {
        if (mapClusterGroup && geoMap.hasLayer(mapClusterGroup)) geoMap.removeLayer(mapClusterGroup);
        if (mapPointsLayer && geoMap.hasLayer(mapPointsLayer)) geoMap.removeLayer(mapPointsLayer);
        if (elFeedback) {
            elFeedback.textContent = "15 armadilhas de ovitrampa monitoradas em Pontos Estratégicos (PEs)";
        }
        geoMap.invalidateSize();
        return;
    }

    // 6. Caso não haja casos no recorte
    if (visibleRecords.length === 0) {
        if (elFeedback) {
            elFeedback.textContent = (currentMapLayerMode === 'ambos')
                ? "Nenhum caso de dengue no recorte · 15 ovitrampas ativas"
                : "Nenhum caso no recorte";
        }
        geoMap.invalidateSize();
        return;
    }

    // 7. Cria os marcadores de Dengue (limite seguro de renderização fluida: até 2.500 marcadores)
    const maxMarkers = 2500;
    const recordsToPlot = visibleRecords.slice(0, maxMarkers);

    layoutRecordsOnStreets(recordsToPlot);

    recordsToPlot.forEach((item, idx) => {
        const ptCoords = item._computedCoords || getPointCoordinates(item, idx);
        if (!ptCoords) return;

        let fillColor = '#6b7280';
        let strokeColor = '#374151';
        let badgeClass = 'inv';
        let badgeText = item.CLASSIFICACAO || 'EM INVESTIGAÇÃO';

        if (item.CLASSIFICACAO === 'CONFIRMADO') {
            fillColor = '#dc2626';
            strokeColor = '#991b1b';
            badgeClass = 'conf';
        } else if (item.CLASSIFICACAO === 'EM INVESTIGAÇÃO' || item.CLASSIFICACAO === 'EM INVESTIGACAO') {
            fillColor = '#d97706';
            strokeColor = '#92400e';
            badgeClass = 'inv';
        } else if (item.CLASSIFICACAO === 'DESCARTADO') {
            fillColor = '#059669';
            strokeColor = '#065f46';
            badgeClass = 'desc';
        }

        const marker = L.circleMarker(ptCoords, {
            radius: 6,
            fillColor: fillColor,
            color: strokeColor,
            weight: 1.5,
            opacity: 0.9,
            fillOpacity: 0.75
        });

        const ruaText = item.RUA && item.RUA.trim() && item.RUA.trim().toUpperCase() !== 'NAO INFORMADO'
            ? escapeHtml(item.RUA.trim())
            : 'Não informada';

        // Popup interativo e anônimo (LGPD)
        const popupContent = `
            <div class="geo-popup-card">
                <div class="geo-popup-header">
                    <span class="geo-popup-id">${escapeHtml(item.ID_NOTIF)}</span>
                    <span class="geo-popup-date">${escapeHtml(item.DATA_NOTIF)}</span>
                </div>
                <span class="geo-popup-badge ${badgeClass}">${escapeHtml(badgeText)}</span>
                <div class="geo-popup-row"><strong>Bairro:</strong> ${escapeHtml(item.BAIRRO)}</div>
                <div class="geo-popup-row"><strong>Rua / Logradouro:</strong> ${ruaText}</div>
                <div class="geo-popup-row"><strong>Município:</strong> ${escapeHtml(item.MUNICIPIO || 'ITATIAIA')}</div>
            </div>
        `;
        marker.bindPopup(popupContent);

        marker.on('mouseover', function() {
            this.openPopup();
        });
        marker.on('mouseout', function() {
            this.closePopup();
        });

        if (currentMapViewMode === 'clusters' && mapClusterGroup) {
            mapClusterGroup.addLayer(marker);
        } else if (mapPointsLayer) {
            mapPointsLayer.addLayer(marker);
        }
    });

    if (currentMapViewMode === 'points' && mapPointsLayer) {
        if (!geoMap.hasLayer(mapPointsLayer)) geoMap.addLayer(mapPointsLayer);
        if (mapClusterGroup && geoMap.hasLayer(mapClusterGroup)) geoMap.removeLayer(mapClusterGroup);
    } else if (mapClusterGroup) {
        if (!geoMap.hasLayer(mapClusterGroup)) geoMap.addLayer(mapClusterGroup);
        if (mapPointsLayer && geoMap.hasLayer(mapPointsLayer)) geoMap.removeLayer(mapPointsLayer);
    }

    if (elFeedback) {
        const diff = visibleRecords.length > maxMarkers ? ` (${maxMarkers} exibidos)` : '';
        if (currentMapLayerMode === 'ambos') {
            elFeedback.textContent = `Cruzamento Ativo: ${visibleRecords.length.toLocaleString('pt-BR')} casos de dengue + 15 ovitrampas${diff}`;
        } else {
            elFeedback.textContent = `${visibleRecords.length.toLocaleString('pt-BR')} casos georreferenciados por ruas e centroides (LGPD)${diff}`;
        }
    }

    // Invalida tamanho para garantir exibição correta
    geoMap.invalidateSize();
}

function setMapLayerMode(mode) {
    currentMapLayerMode = mode;
    const pills = document.querySelectorAll("#map-layer-pills .map-pill");
    pills.forEach(p => {
        p.classList.toggle("is-active", p.dataset.layer === mode);
    });

    // Ajustar visibilidade de grupos contextuais
    const grpCiclo = document.getElementById("group-ovitrampa-ciclo");
    const grpStatus = document.getElementById("group-dengue-status");
    const grpMode = document.getElementById("group-dengue-mode");
    const statsDengue = document.getElementById("stats-group-dengue");
    const statsOvi = document.getElementById("stats-group-ovitrampas");
    const divStats = document.getElementById("stats-divider");
    const legendDengue = document.getElementById("legend-section-dengue");
    const legendOvi = document.getElementById("legend-section-ovitrampas");

    if (grpCiclo) grpCiclo.style.display = (mode === 'dengue') ? 'none' : 'flex';
    if (grpStatus) grpStatus.style.display = (mode === 'ovitrampas') ? 'none' : 'flex';
    if (grpMode) grpMode.style.display = (mode === 'ovitrampas') ? 'none' : 'flex';
    if (statsDengue) statsDengue.style.display = (mode === 'ovitrampas') ? 'none' : 'flex';
    if (statsOvi) statsOvi.style.display = (mode === 'dengue') ? 'none' : 'flex';
    if (divStats) divStats.style.display = (mode === 'ambos') ? 'inline-block' : 'none';
    if (legendDengue) legendDengue.style.display = (mode === 'ovitrampas') ? 'none' : 'flex';
    if (legendOvi) legendOvi.style.display = (mode === 'dengue') ? 'none' : 'flex';

    updateGeoMap(filteredData);
}

function changeOvitrampaCycle(cycleKey) {
    currentOvitrampaCycle = cycleKey;
    renderOvitrampasLayer();
}

function setMapStatusFilter(status) {
    currentMapStatusFilter = status;
    const pills = document.querySelectorAll("#map-status-pills .map-pill");
    pills.forEach(p => {
        p.classList.toggle("is-active", p.dataset.status === status);
    });
    updateGeoMap(filteredData);
}

function setMapViewMode(mode) {
    currentMapViewMode = mode;
    const pills = document.querySelectorAll("#map-viewmode-pills .map-pill");
    pills.forEach(p => {
        p.classList.toggle("is-active", p.dataset.mode === mode);
    });
    updateGeoMap(filteredData);
}

function zoomMapTo(target) {
    if (!geoMap) return;
    if (target === 'itatiaia') {
        geoMap.setView([-22.4961, -44.5631], 13);
    } else if (target === 'penedo') {
        geoMap.setView([-22.4411, -44.5269], 14);
    } else if (target === 'maromba') {
        geoMap.setView([-22.3361, -44.6050], 14);
    }
}
