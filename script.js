/*
 * Interactive Balance Sheet sample script
 *
 * This script renders a simple balance sheet where clicking on a top‑level
 * category row toggles its subcategories, and clicking on a subcategory
 * shows the invoices and ledger entries that make up that balance. The
 * numbers and details are illustrative only.
 */

// Base balance sheet data structure used to generate site‑ and year‑specific values.
// These figures represent a generic restaurant and will be scaled according to
// the selected site and period. Totals are illustrative and not based on real data.
const bsBaseData = [
  {
    name: 'Assets',
    total: 200000,
    subcategories: [
      {
        name: 'Cash',
        total: 50000,
        invoices: [
          { date: '2021-06-01', invoice: 'REC-001', vendor: 'Bank', description: 'Opening cash balance', amount: 50000 }
        ],
        ledgerEntries: [
          { account: '1001 Cash', description: 'Cash balance', amount: 50000 }
        ]
      },
      {
        name: 'Accounts Receivable',
        total: 30000,
        invoices: [
          { date: '2021-06-15', invoice: 'INV-AR01', vendor: 'Customer D', description: 'Outstanding invoice', amount: 15000 },
          { date: '2021-06-29', invoice: 'INV-AR02', vendor: 'Customer E', description: 'Outstanding invoice', amount: 15000 }
        ],
        ledgerEntries: [
          { account: '1100 Accounts Receivable', description: 'Customer invoices outstanding', amount: 30000 }
        ]
      },
      {
        name: 'Inventory',
        total: 40000,
        invoices: [
          { date: '2021-06-12', invoice: 'INV-INV01', vendor: 'Supplier D', description: 'Stock purchase', amount: 20000 },
          { date: '2021-06-26', invoice: 'INV-INV02', vendor: 'Supplier E', description: 'Stock purchase', amount: 20000 }
        ],
        ledgerEntries: [
          { account: '1200 Inventory', description: 'Inventory on hand', amount: 40000 }
        ]
      },
      {
        name: 'Property, Plant & Equipment',
        total: 80000,
        invoices: [
          { date: '2021-06-10', invoice: 'INV-PPE01', vendor: 'Equipment Supplier', description: 'Kitchen equipment', amount: 50000 },
          { date: '2021-06-20', invoice: 'INV-PPE02', vendor: 'Building Supplier', description: 'Leasehold improvements', amount: 30000 }
        ],
        ledgerEntries: [
          { account: '1300 Property, Plant & Equipment', description: 'PPE balance', amount: 80000 }
        ]
      }
    ]
  },
  {
    name: 'Liabilities',
    total: -110000,
    subcategories: [
      {
        name: 'Accounts Payable',
        total: -25000,
        invoices: [
          { date: '2021-06-15', invoice: 'BILL-AP01', vendor: 'Supplier F', description: 'Ingredients purchase', amount: -15000 },
          { date: '2021-06-28', invoice: 'BILL-AP02', vendor: 'Supplier G', description: 'Service charges', amount: -10000 }
        ],
        ledgerEntries: [
          { account: '2000 Accounts Payable', description: 'Supplier invoices outstanding', amount: -25000 }
        ]
      },
      {
        name: 'Short-term Loans',
        total: -15000,
        invoices: [
          { date: '2021-06-30', invoice: 'LOAN-ST01', vendor: 'Bank', description: 'Short-term loan', amount: -15000 }
        ],
        ledgerEntries: [
          { account: '2100 Short-term Loans', description: 'Short-term borrowings', amount: -15000 }
        ]
      },
      {
        name: 'Long-term Debt',
        total: -70000,
        invoices: [
          { date: '2021-06-10', invoice: 'LOAN-LT01', vendor: 'Finance Co.', description: '5-year loan', amount: -70000 }
        ],
        ledgerEntries: [
          { account: '2200 Long-term Debt', description: 'Long-term borrowings', amount: -70000 }
        ]
      }
    ]
  },
  {
    name: 'Equity',
    total: 90000,
    subcategories: [
      {
        name: 'Share Capital',
        total: 50000,
        invoices: [
          { date: '2021-06-01', invoice: 'SH-CAP01', vendor: 'Shareholders', description: 'Share issue', amount: 50000 }
        ],
        ledgerEntries: [
          { account: '3000 Share Capital', description: 'Issued share capital', amount: 50000 }
        ]
      },
      {
        name: 'Retained Earnings',
        total: 40000,
        invoices: [
          { date: '2021-06-30', invoice: 'RE-01', vendor: 'Retained Earnings', description: 'Profit retention', amount: 40000 }
        ],
        ledgerEntries: [
          { account: '3100 Retained Earnings', description: 'Accumulated profits', amount: 40000 }
        ]
      }
    ]
  }
];

// Copy of the base balance sheet data that will be mutated for the currently
// selected site/year. This is regenerated whenever the filters change.
let bsCurrentData = JSON.parse(JSON.stringify(bsBaseData));

// --------------------------------------------------------------------------------
// KPI Dashboard (Year‑over‑Year and Site filtering)
//
// Define sample KPI datasets for three restaurants across two years. These numbers
// are illustrative and show how sales, gross profit, EBITDA, net profit and
// balance sheet totals might vary by site and year.

const kpiDataset = {
  'St Pauls Bay': {
    '2023': {
      sales: 120000,
      grossProfit: 80000,
      ebitda: 30000,
      netProfit: 20000,
      totalAssets: 180000,
      liabilities: -80000,
      equity: 100000
    },
    '2024': {
      sales: 150000,
      grossProfit: 110000,
      ebitda: 40000,
      netProfit: 32000,
      totalAssets: 200000,
      liabilities: -110000,
      equity: 90000
    }
  },
  'Sliema': {
    '2023': {
      sales: 100000,
      grossProfit: 70000,
      ebitda: 25000,
      netProfit: 15000,
      totalAssets: 160000,
      liabilities: -70000,
      equity: 90000
    },
    '2024': {
      sales: 130000,
      grossProfit: 90000,
      ebitda: 35000,
      netProfit: 25000,
      totalAssets: 190000,
      liabilities: -100000,
      equity: 90000
    }
  },
  'Valletta': {
    '2023': {
      sales: 110000,
      grossProfit: 75000,
      ebitda: 28000,
      netProfit: 18000,
      totalAssets: 170000,
      liabilities: -75000,
      equity: 95000
    },
    '2024': {
      sales: 140000,
      grossProfit: 95000,
      ebitda: 38000,
      netProfit: 27000,
      totalAssets: 210000,
      liabilities: -105000,
      equity: 105000
    }
  },
  'Mdina': {
    '2023': {
      sales: 90000,
      grossProfit: 60000,
      ebitda: 20000,
      netProfit: 12000,
      totalAssets: 150000,
      liabilities: -60000,
      equity: 90000
    },
    '2024': {
      sales: 115000,
      grossProfit: 75000,
      ebitda: 28000,
      netProfit: 18000,
      totalAssets: 170000,
      liabilities: -70000,
      equity: 100000
    }
  },
  'Gozo': {
    '2023': {
      sales: 95000,
      grossProfit: 65000,
      ebitda: 22000,
      netProfit: 14000,
      totalAssets: 155000,
      liabilities: -65000,
      equity: 90000
    },
    '2024': {
      sales: 120000,
      grossProfit: 78000,
      ebitda: 30000,
      netProfit: 20000,
      totalAssets: 180000,
      liabilities: -75000,
      equity: 105000
    }
  }
};

// List of KPI keys and labels to control ordering
const KPI_KEYS = [
  { key: 'sales', label: 'Sales' },
  { key: 'grossProfit', label: 'Gross Profit' },
  { key: 'ebitda', label: 'EBITDA' },
  { key: 'netProfit', label: 'Net Profit' },
  { key: 'totalAssets', label: 'Total Assets' },
  { key: 'liabilities', label: 'Total Liabilities' },
  { key: 'equity', label: 'Total Equity' }
];

// Chart instance variable
let kpiChart;
let pieChart;
let gaugeChart;

// Helper constants for scaling balance sheet categories
const BASE_ASSETS_TOTAL = bsBaseData.find((c) => c.name === 'Assets').total;
const BASE_LIABILITIES_TOTAL = Math.abs(bsBaseData.find((c) => c.name === 'Liabilities').total);
const BASE_EQUITY_TOTAL = bsBaseData.find((c) => c.name === 'Equity').total;

/**
 * Generate a deep copy of the base balance sheet scaled for a given site and year.
 * Totals of each top level category are scaled according to the KPI dataset.
 * Invoices and ledger entries amounts are scaled proportionally as well.
 *
 * @param {string} site The selected site name
 * @param {string} year The selected year
 * @returns {Array} A new balance sheet data array
 */
function generateBsDataForSiteYear(site, year) {
  const kpi = kpiDataset[site][year];
  // Fallback to base data if KPI not defined
  if (!kpi) {
    return JSON.parse(JSON.stringify(bsBaseData));
  }
  const totalAssets = kpi.totalAssets;
  const liabilitiesTotal = Math.abs(kpi.liabilities);
  const equityTotal = kpi.equity;
  const assetScale = totalAssets / BASE_ASSETS_TOTAL;
  const liabScale = liabilitiesTotal / BASE_LIABILITIES_TOTAL;
  const equityScale = equityTotal / BASE_EQUITY_TOTAL;
  // Deep copy the base data
  const newData = JSON.parse(JSON.stringify(bsBaseData));
  newData.forEach((cat) => {
    if (cat.name === 'Assets') {
      cat.total = Math.round(totalAssets);
      cat.subcategories.forEach((sub) => {
        // scale subcategory total
        sub.total = Math.round(sub.total * assetScale);
        // scale invoices amounts
        sub.invoices.forEach((inv) => {
          inv.amount = Math.round(inv.amount * assetScale);
        });
        // scale ledger amounts
        sub.ledgerEntries.forEach((entry) => {
          entry.amount = Math.round(entry.amount * assetScale);
        });
      });
    } else if (cat.name === 'Liabilities') {
      cat.total = -Math.round(liabilitiesTotal);
      cat.subcategories.forEach((sub) => {
        sub.total = -Math.round(Math.abs(sub.total) * liabScale);
        sub.invoices.forEach((inv) => {
          inv.amount = -Math.round(Math.abs(inv.amount) * liabScale);
        });
        sub.ledgerEntries.forEach((entry) => {
          entry.amount = -Math.round(Math.abs(entry.amount) * liabScale);
        });
      });
    } else if (cat.name === 'Equity') {
      cat.total = Math.round(equityTotal);
      cat.subcategories.forEach((sub) => {
        sub.total = Math.round(sub.total * equityScale);
        sub.invoices.forEach((inv) => {
          inv.amount = Math.round(inv.amount * equityScale);
        });
        sub.ledgerEntries.forEach((entry) => {
          entry.amount = Math.round(entry.amount * equityScale);
        });
      });
    }
  });
  return newData;
}

// Populate the site and year filters based on the dataset
function populateFilters() {
  const siteSelect = document.getElementById('site-select');
  const yearSelect = document.getElementById('year-select');
  // Populate sites
  siteSelect.innerHTML = '';
  Object.keys(kpiDataset).forEach((site) => {
    const opt = document.createElement('option');
    opt.value = site;
    opt.textContent = site;
    siteSelect.appendChild(opt);
  });
  // Populate years using union of years across sites
  const yearSet = new Set();
  Object.values(kpiDataset).forEach((siteData) => {
    Object.keys(siteData).forEach((yr) => yearSet.add(yr));
  });
  const years = Array.from(yearSet).sort();
  yearSelect.innerHTML = '';
  years.forEach((yr) => {
    const opt = document.createElement('option');
    opt.value = yr;
    opt.textContent = yr;
    yearSelect.appendChild(opt);
  });
}

// Compute KPI data for a given site and year, including YoY percentage change
function computeKpis(site, year) {
  const current = kpiDataset[site][year];
  // Determine previous year available in dataset
  const yearsAvailable = Object.keys(kpiDataset[site]).map((yr) => parseInt(yr, 10)).sort((a, b) => a - b);
  const prevYearInt = yearsAvailable.filter((yr) => yr < parseInt(year, 10)).pop();
  const prevYear = prevYearInt ? prevYearInt.toString() : null;
  const previous = prevYear ? kpiDataset[site][prevYear] : null;
  const results = KPI_KEYS.map(({ key, label }) => {
    const currentVal = current[key];
    const prevVal = previous ? previous[key] : null;
    let yoyPercent = null;
    if (prevVal !== null && prevVal !== undefined && prevVal !== 0) {
      // use absolute value of previous for denominator to avoid divide by zero for negatives
      yoyPercent = ((currentVal - prevVal) / Math.abs(prevVal)) * 100;
    } else {
      yoyPercent = 0;
    }
    return {
      key,
      label,
      current: currentVal,
      previous: prevVal,
      yoy: yoyPercent
    };
  });
  return { kpis: results, previousYear: prevYear };
}

// Render the KPI table based on computed KPI data
function renderKpiTable(kpiInfo) {
  const tbody = document.querySelector('#kpi-table tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  kpiInfo.kpis.forEach((item) => {
    const row = document.createElement('tr');
    row.setAttribute('data-kpi', item.key);
    // Determine class based on current value sign
    const amountClass = item.current < 0 ? 'negative' : 'positive';
    // Format YoY
    const yoyText = item.yoy === null ? '' : ` (YoY ${item.yoy >= 0 ? '+' : ''}${item.yoy.toFixed(0)}%)`;
    row.innerHTML = `
      <td>${item.label}</td>
      <td class="${amountClass}">${formatCurrency(item.current)}${yoyText}</td>
    `;
    tbody.appendChild(row);
  });
}

// Create or update the KPI chart for selected site and year
function renderKpiChart(site, year, kpiInfo) {
  const canvas = document.getElementById('kpiChart');
  if (!canvas) return;
  // If Chart.js is not available (e.g. offline environment), skip chart creation
  if (typeof Chart === 'undefined') {
    return;
  }
  const ctx = canvas.getContext('2d');
  const labels = kpiInfo.kpis.map((item) => item.label);
  const currentData = kpiInfo.kpis.map((item) => item.current);
  // Determine previous data: if previous year exists, map values, else zeros
  const prevYear = kpiInfo.previousYear;
  const previousData = kpiInfo.kpis.map((item) => {
    return item.previous !== null && item.previous !== undefined ? item.previous : 0;
  });
  // Determine colours: positive green, negative red
  const colorsCurrent = kpiInfo.kpis.map((item) => (item.current < 0 ? '#B64E4E' : '#1F7A5C'));
  const colorsPrevious = kpiInfo.kpis.map((item) => (item.previous !== null && item.previous < 0 ? '#B64E4E' : '#7AB8C0'));
  // Destroy existing chart if present
  if (kpiChart) {
    kpiChart.destroy();
  }
  // Build datasets: always show current year; show previous year only if exists
  const datasets = [
    {
      label: year,
      data: currentData,
      backgroundColor: colorsCurrent
    }
  ];
  if (prevYear) {
    datasets.push({
      label: prevYear,
      data: previousData,
      backgroundColor: colorsPrevious
    });
  }
  kpiChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          stacked: false,
          title: { display: false }
        },
        y: {
          beginAtZero: false,
          title: { display: true, text: 'Amount (£)' }
        }
      },
      plugins: {
        legend: {
          display: true
        }
      }
    }
  });
}

// Render a pie chart showing the composition of Assets, Liabilities and Equity
// for the selected site and year. Uses absolute values for liabilities.
function renderPieChart(site, year, kpiInfo) {
  const canvas = document.getElementById('pieChart');
  if (!canvas || typeof Chart === 'undefined') {
    return;
  }
  const ctx = canvas.getContext('2d');
  const data = kpiDataset[site][year];
  const values = [
    data.totalAssets,
    Math.abs(data.liabilities),
    data.equity
  ];
  const labels = ['Assets', 'Liabilities', 'Equity'];
  const colors = ['#0E2235', '#B64E4E', '#7AD7C0'];
  // Destroy existing pie chart
  if (pieChart) {
    pieChart.destroy();
  }
  pieChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          hoverOffset: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '40%',
      plugins: {
        legend: {
          position: 'bottom'
        },
        title: {
          display: true,
          text: 'Balance Sheet Composition'
        }
      }
    }
  });
}

// Render a gauge chart representing the net profit margin for the selected site/year.
// The gauge is implemented using a half‑doughnut chart with a custom plugin to
// display the percentage in the center.
function renderGaugeChart(site, year, kpiInfo) {
  const canvas = document.getElementById('gaugeChart');
  if (!canvas || typeof Chart === 'undefined') {
    return;
  }
  const ctx = canvas.getContext('2d');
  // compute net profit margin
  const netItem = kpiInfo.kpis.find((d) => d.key === 'netProfit');
  const salesItem = kpiInfo.kpis.find((d) => d.key === 'sales');
  let margin = 0;
  if (salesItem && salesItem.current !== 0) {
    margin = (netItem.current / salesItem.current) * 100;
  }
  if (margin < 0) margin = 0;
  if (margin > 100) margin = 100;
  const value = margin;
  const remaining = 100 - value;
  // Destroy existing gauge chart
  if (gaugeChart) {
    gaugeChart.destroy();
  }
  // Plugin to draw text inside gauge
  const gaugeText = {
    id: 'gaugeText',
    afterDraw(chart) {
      const { ctx, chartArea } = chart;
      const centerX = (chartArea.left + chartArea.right) / 2;
      const centerY = chartArea.top + (chartArea.bottom - chartArea.top) * 0.9;
      ctx.save();
      ctx.fillStyle = '#0E2235';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(value.toFixed(1) + '%', centerX, centerY - 20);
      ctx.font = '12px Arial';
      ctx.fillText('Net Profit Margin', centerX, centerY);
      ctx.restore();
    }
  };
  gaugeChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Margin', 'Remaining'],
      datasets: [
        {
          data: [value, remaining],
          backgroundColor: ['#1F7A5C', '#E6E9EF'],
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      circumference: 180,
      rotation: 270,
      cutout: '70%',
      plugins: {
        legend: { display: false },
        gaugeText: {}
      }
    },
    plugins: [gaugeText]
  });
}

// Display details for a selected KPI in the KPI details panel for current filters
function showKpiDetails(key) {
  const container = document.getElementById('kpi-details');
  if (!container) return;
  container.innerHTML = '';
  // Determine currently selected site and year
  const siteSelect = document.getElementById('site-select');
  const yearSelect = document.getElementById('year-select');
  const site = siteSelect.value;
  const year = yearSelect.value;
  const kpiInfo = computeKpis(site, year);
  const item = kpiInfo.kpis.find((d) => d.key === key);
  if (!item) return;
  const details = [];
  // Format details for the KPI
  details.push(`${item.label} total for ${site} in ${year}: ${formatCurrency(item.current)}`);
  if (item.previous !== null && item.previous !== undefined) {
    details.push(`Previous year value (${kpiInfo.previousYear}): ${formatCurrency(item.previous)}`);
    details.push(`Year‑over‑year change: ${item.yoy >= 0 ? '+' : ''}${item.yoy.toFixed(1)}%`);
  }
  const ul = document.createElement('ul');
  details.forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    ul.appendChild(li);
  });
  container.appendChild(ul);
}

// Format numbers as GBP currency with no decimals
function formatCurrency(value) {
  const formatter = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0
  });
  return formatter.format(value).replace('£', '£');
}

// Render the balance sheet table with top‑level categories
function renderBalanceSheetTable() {
  const tbody = document.querySelector('#bsTable tbody');
  tbody.innerHTML = '';
  bsCurrentData.forEach((cat, index) => {
    const row = document.createElement('tr');
    row.dataset.type = 'category';
    row.dataset.index = index;
    row.innerHTML = `
      <td>${cat.name}</td>
      <td>${formatCurrency(cat.total)}</td>
    `;
    tbody.appendChild(row);
  });
}

// Toggle display of subcategory rows for a given category row
function toggleSubcategories(row, catIndex) {
  const nextRow = row.nextSibling;
  // Collapse existing subcategory rows for this category
  if (
    nextRow &&
    nextRow.classList &&
    nextRow.classList.contains('subcategory') &&
    parseInt(nextRow.dataset.catIndex) === parseInt(catIndex)
  ) {
    let current = nextRow;
    while (
      current &&
      current.classList.contains('subcategory') &&
      parseInt(current.dataset.catIndex) === parseInt(catIndex)
    ) {
      const toRemove = current;
      current = current.nextSibling;
      toRemove.parentNode.removeChild(toRemove);
    }
  } else {
    // Expand: insert subcategory rows after current row
    const subcats = bsCurrentData[catIndex].subcategories;
    let insertAfter = row;
    for (let i = 0; i < subcats.length; i++) {
      const sub = subcats[i];
      const subRow = document.createElement('tr');
      subRow.classList.add('subcategory');
      subRow.dataset.catIndex = catIndex;
      subRow.dataset.subIndex = i;
      subRow.innerHTML = `
        <td>${sub.name}</td>
        <td>${formatCurrency(sub.total)}</td>
      `;
      insertAfter.parentNode.insertBefore(subRow, insertAfter.nextSibling);
      insertAfter = subRow;
    }
  }
}

// Display details for a chosen subcategory
function showDetails(catIndex, subIndex) {
  const sub = bsCurrentData[catIndex].subcategories[subIndex];
  document.getElementById('details-header').textContent = `${sub.name} – Details`;
  const detailsPanel = document.getElementById('details-panel');
  // Populate invoice table
  const invoiceBody = document.querySelector('#invoiceTable tbody');
  invoiceBody.innerHTML = '';
  sub.invoices.forEach((inv) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${inv.date}</td>
      <td>${inv.invoice}</td>
      <td>${inv.vendor}</td>
      <td>${inv.description}</td>
      <td>${formatCurrency(inv.amount)}</td>
    `;
    invoiceBody.appendChild(row);
  });
  // Populate ledger table
  const ledgerBody = document.querySelector('#ledgerTable tbody');
  ledgerBody.innerHTML = '';
  sub.ledgerEntries.forEach((entry) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${entry.account}</td>
      <td>${entry.description}</td>
      <td>${formatCurrency(entry.amount)}</td>
    `;
    ledgerBody.appendChild(row);
  });
  detailsPanel.hidden = false;
  detailsPanel.scrollIntoView({ behavior: 'smooth' });
}

// Hide the details panel
function hideDetails() {
  document.getElementById('details-panel').hidden = true;
}

// Register event handlers after DOM loads
document.addEventListener('DOMContentLoaded', () => {
  // Render the main balance sheet table once (bsCurrentData initially equals base data)
  renderBalanceSheetTable();
  // Populate filters for site and year
  populateFilters();
  // Function to update KPI dashboard based on current selections
  function updateDashboard() {
    const site = document.getElementById('site-select').value;
    const year = document.getElementById('year-select').value;
    const kpiInfo = computeKpis(site, year);
    renderKpiTable(kpiInfo);
    renderKpiChart(site, year, kpiInfo);
    renderPieChart(site, year, kpiInfo);
    renderGaugeChart(site, year, kpiInfo);
    // Regenerate balance sheet data for selected site/year and render it
    bsCurrentData = generateBsDataForSiteYear(site, year);
    renderBalanceSheetTable();
    // Clear KPI details when filters change
    const detailsContainer = document.getElementById('kpi-details');
    if (detailsContainer) detailsContainer.innerHTML = '';
  }
  // Attach change events to filters
  document.getElementById('site-select').addEventListener('change', updateDashboard);
  document.getElementById('year-select').addEventListener('change', updateDashboard);
  // Initial dashboard load
  updateDashboard();
  // Event handling for KPI table rows
  const kpiBody = document.querySelector('#kpi-table tbody');
  if (kpiBody) {
    kpiBody.addEventListener('click', (e) => {
      const row = e.target.closest('tr');
      if (!row) return;
      const key = row.getAttribute('data-kpi');
      if (key) {
        showKpiDetails(key);
      }
    });
  }
  // Event handling for balance sheet table rows
  const tbody = document.querySelector('#bsTable tbody');
  tbody.addEventListener('click', (e) => {
    const row = e.target.closest('tr');
    if (!row) return;
    const type = row.dataset.type;
    // Determine which cell was clicked (0 = name, 1 = amount)
    const cellIndex = Array.prototype.indexOf.call(row.children, e.target.closest('td'));
    if (type === 'category') {
      const catIndex = row.dataset.index;
      // Toggle subcategories on clicking the first cell (category name)
      if (cellIndex === 0) {
        toggleSubcategories(row, catIndex);
      } else if (cellIndex === 1 && bsCurrentData[catIndex].subcategories.length === 0) {
        hideDetails();
      }
    } else if (row.classList.contains('subcategory')) {
      const catIndex = row.dataset.catIndex;
      const subIndex = row.dataset.subIndex;
      showDetails(parseInt(catIndex), parseInt(subIndex));
    }
  });
  document.getElementById('hide-details').addEventListener('click', hideDetails);
});