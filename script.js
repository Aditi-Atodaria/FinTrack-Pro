

requireLogin();


let cashFlowChart = null;


let editingId = null;


const CURRENCY_SYMBOLS = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
    JPY: '¥'
};




function loadTransactions() {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : [];
}

function saveTransactions(transactions) {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function getCurrency() {
    return localStorage.getItem('currency') || 'USD';
}




function showPage(page) {
    document.getElementById('dashboard-page').classList.add('hidden');
    document.getElementById('settings-page').classList.add('hidden');
    document.getElementById(page + '-page').classList.remove('hidden');

    document.getElementById('nav-dashboard').classList.remove('active');
    document.getElementById('nav-settings').classList.remove('active');
    document.getElementById('nav-' + page).classList.add('active');
}




function loadTopbarUsername() {
    const name = localStorage.getItem('displayName') || localStorage.getItem('currentUser') || '';
    document.getElementById('topbar-username').textContent = name;
}




function openModal() {
    editingId = null;
    document.getElementById('modal-title').textContent = 'Add Transaction';
    document.getElementById('transaction-form').reset();
    document.getElementById('t-category').selectedIndex = 0;
    document.getElementById('t-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('transaction-modal').classList.remove('hidden');
}

function openEditModal(id) {
    const transactions = loadTransactions();
    const t = transactions.find(item => item.id === id);
    if (!t) return;

    editingId = id;
    document.getElementById('modal-title').textContent = 'Edit Transaction';
    document.getElementById('t-type').value = t.type;
    document.getElementById('t-description').value = t.description;
    document.getElementById('t-amount').value = t.amount;
    document.getElementById('t-date').value = t.date;
    document.getElementById('t-category').value = t.category;

    document.getElementById('transaction-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('transaction-modal').classList.add('hidden');
    document.getElementById('transaction-form').reset();
    editingId = null;
}

function closeModalOnOverlay(event) {
    if (event.target.id === 'transaction-modal') {
        closeModal();
    }
}




document.getElementById('transaction-form').addEventListener('submit', function (event) {
    event.preventDefault();

    const type = document.getElementById('t-type').value;
    const description = document.getElementById('t-description').value.trim();
    const amount = parseFloat(document.getElementById('t-amount').value);
    const date = document.getElementById('t-date').value;
    const category = document.getElementById('t-category').value;

    if (!description || !date || !category || isNaN(amount) || amount <= 0) {
        alert('Please fill in all fields with a valid amount.');
        return;
    }

    const transactions = loadTransactions();

    if (editingId === null) {
        
        transactions.push({
            id: Date.now(),
            type,
            description,
            amount,
            date,
            category
        });
    } else {
        
        const index = transactions.findIndex(t => t.id === editingId);
        if (index !== -1) {
            transactions[index] = { id: editingId, type, description, amount, date, category };
        }
    }

    saveTransactions(transactions);
    closeModal();
    refreshUI();
});




function deleteTransaction(id) {
    let transactions = loadTransactions();
    transactions = transactions.filter(t => t.id !== id);
    saveTransactions(transactions);
    refreshUI();
}




function calculateTotals(transactions) {
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === 'income') {
            income += t.amount;
        } else {
            expense += t.amount;
        }
    });

    return { income, expense, balance: income - expense };
}

function formatMoney(amount) {
    const symbol = CURRENCY_SYMBOLS[getCurrency()];
    return symbol + amount.toFixed(2);
}




function updateCards() {
    const transactions = loadTransactions();
    const totals = calculateTotals(transactions);

    document.getElementById('balance-amount').textContent = formatMoney(totals.balance);
    document.getElementById('income-amount').textContent = formatMoney(totals.income);
    document.getElementById('expense-amount').textContent = formatMoney(totals.expense);
    document.getElementById('transaction-count').textContent = transactions.length;
}




function renderTable() {
    const transactions = loadTransactions();
    const tbody = document.getElementById('transaction-table-body');

    const typeFilter = document.getElementById('type-filter').value;
    const searchTerm = document.getElementById('search-input').value.trim().toLowerCase();

    const visible = transactions.filter(t => {
        const matchesType = (typeFilter === 'all') || (t.type === typeFilter);
        const matchesSearch = t.description.toLowerCase().includes(searchTerm);
        return matchesType && matchesSearch;
    });

    
    tbody.innerHTML = '';

    if (visible.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No transactions found</td></tr>';
        return;
    }

    visible.forEach(t => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${t.date}</td>
            <td>${t.description}</td>
            <td><span class="category-badge">${t.category}</span></td>
            <td class="${t.type}">${t.type === 'income' ? '+' : '-'}${formatMoney(t.amount)}</td>
            <td>
                <div class="action-icons">
                    <button class="icon-btn edit" onclick="openEditModal(${t.id})" title="Edit">✏️</button>
                    <button class="icon-btn delete" onclick="deleteTransaction(${t.id})" title="Delete">🗑️</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}




function renderChart() {
    const transactions = loadTransactions();
    const ctx = document.getElementById('cash-flow-chart');

    if (cashFlowChart) {
        cashFlowChart.destroy();
    }

    const labels = transactions.map(t => t.date);
    const incomeData = transactions.map(t => t.type === 'income' ? t.amount : 0);
    const expenseData = transactions.map(t => t.type === 'expense' ? t.amount : 0);

    cashFlowChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                { label: 'Income', data: incomeData, backgroundColor: '#166534' },
                { label: 'Expenses', data: expenseData, backgroundColor: '#991B1B' }
            ]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true } }
        }
    });
}




function refreshUI() {
    updateCards();
    renderTable();
    renderChart();
}




function saveProfile() {
    const name = document.getElementById('display-name').value.trim();
    const currency = document.getElementById('currency-select').value;

    localStorage.setItem('displayName', name);
    localStorage.setItem('currency', currency);

    loadTopbarUsername();
    refreshUI();
    alert('Profile saved.');
}

function loadProfile() {
    const name = localStorage.getItem('displayName') || '';
    const currency = localStorage.getItem('currency') || 'USD';

    document.getElementById('display-name').value = name;
    document.getElementById('currency-select').value = currency;
}




function toggleDarkMode() {
    const isDark = document.getElementById('dark-mode-toggle').checked;
    document.body.classList.toggle('dark', isDark);
    localStorage.setItem('darkMode', isDark);
}

function loadDarkModePreference() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    document.body.classList.toggle('dark', isDark);
    document.getElementById('dark-mode-toggle').checked = isDark;
}




function resetAllData() {
    const confirmed = confirm('This will delete all transactions and settings. Are you sure?');
    if (!confirmed) return;

    localStorage.removeItem('transactions');
    localStorage.removeItem('displayName');
    localStorage.removeItem('currency');
    localStorage.removeItem('darkMode');

    refreshUI();
    loadProfile();
    loadTopbarUsername();
    document.getElementById('dark-mode-toggle').checked = false;
    document.body.classList.remove('dark');
}



loadDarkModePreference();
loadProfile();
loadTopbarUsername();
refreshUI();
