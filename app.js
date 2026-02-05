// UIT Cash Book - App Logic
// Data stored in localStorage for offline capability

// Initialize
let entries = JSON.parse(localStorage.getItem('uitCashbook') || '[]');
let currentType = 'receipt';

document.addEventListener('DOMContentLoaded', () => {
    // Set today's date
    document.getElementById('date').valueAsDate = new Date();
    
    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.dataset.tab).classList.add('active');
            
            if (tab.dataset.tab === 'receipts') renderReceipts();
            if (tab.dataset.tab === 'payments') renderPayments();
            if (tab.dataset.tab === 'reports') renderReports();
        });
    });
    
    // Entry type toggle
    document.querySelectorAll('.entry-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.entry-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentType = btn.dataset.type;
            updateFormLabels();
        });
    });
    
    // Form submission
    document.getElementById('entryForm').addEventListener('submit', handleSubmit);
    
    // Online/offline status
    updateOnlineStatus();
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    
    // Populate month selector
    populateMonthSelector();
    
    // Update entry count
    updateEntryCount();
});

function updateFormLabels() {
    const refLabel = document.getElementById('refLabel');
    const treasuryLabel = document.getElementById('treasuryLabel');
    const voucherGroup = document.getElementById('voucherGroup');
    
    if (currentType === 'receipt') {
        refLabel.textContent = 'Receipt/Challan No.';
        treasuryLabel.textContent = 'Treasury (P.D. Account)';
        voucherGroup.style.display = 'none';
    } else {
        refLabel.textContent = 'Cheque/Challan No.';
        treasuryLabel.textContent = 'Treasury (C.P.D. Account)';
        voucherGroup.style.display = 'block';
    }
}

function handleSubmit(e) {
    e.preventDefault();
    
    const entry = {
        id: Date.now(),
        type: currentType,
        date: document.getElementById('date').value,
        refNo: document.getElementById('refNo').value,
        particulars: document.getElementById('particulars').value,
        cash: parseFloat(document.getElementById('cash').value) || 0,
        treasury: parseFloat(document.getElementById('treasury').value) || 0,
        classHead: document.getElementById('classHead').value,
        voucherNo: currentType === 'payment' ? document.getElementById('voucherNo').value : '',
        createdAt: new Date().toISOString()
    };
    
    entries.push(entry);
    saveEntries();
    
    // Reset form
    document.getElementById('refNo').value = '';
    document.getElementById('particulars').value = '';
    document.getElementById('cash').value = '';
    document.getElementById('treasury').value = '';
    document.getElementById('voucherNo').value = '';
    document.getElementById('classHead').value = '';
    
    // Show confirmation
    alert(`✅ ${currentType === 'receipt' ? 'Receipt' : 'Payment'} saved successfully!`);
    
    updateEntryCount();
}

function saveEntries() {
    localStorage.setItem('uitCashbook', JSON.stringify(entries));
}

function renderReceipts(fromDate = null, toDate = null) {
    const tbody = document.querySelector('#receiptsTable tbody');
    let receipts = entries.filter(e => e.type === 'receipt');
    
    if (fromDate) receipts = receipts.filter(e => e.date >= fromDate);
    if (toDate) receipts = receipts.filter(e => e.date <= toDate);
    
    receipts.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let cashTotal = 0, treasuryTotal = 0;
    
    tbody.innerHTML = receipts.map(r => {
        cashTotal += r.cash;
        treasuryTotal += r.treasury;
        return `
            <tr>
                <td>${formatDate(r.date)}</td>
                <td>${r.refNo}</td>
                <td>${r.particulars}</td>
                <td>₹ ${r.cash.toFixed(2)}</td>
                <td>₹ ${r.treasury.toFixed(2)}</td>
                <td>${r.classHead}</td>
                <td><button class="delete-btn" onclick="deleteEntry(${r.id})">🗑️</button></td>
            </tr>
        `;
    }).join('');
    
    document.getElementById('receiptCashTotal').textContent = `₹ ${cashTotal.toFixed(2)}`;
    document.getElementById('receiptTreasuryTotal').textContent = `₹ ${treasuryTotal.toFixed(2)}`;
}

function renderPayments(fromDate = null, toDate = null) {
    const tbody = document.querySelector('#paymentsTable tbody');
    let payments = entries.filter(e => e.type === 'payment');
    
    if (fromDate) payments = payments.filter(e => e.date >= fromDate);
    if (toDate) payments = payments.filter(e => e.date <= toDate);
    
    payments.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let cashTotal = 0, treasuryTotal = 0;
    
    tbody.innerHTML = payments.map(p => {
        cashTotal += p.cash;
        treasuryTotal += p.treasury;
        return `
            <tr>
                <td>${formatDate(p.date)}</td>
                <td>${p.refNo}</td>
                <td>${p.particulars}</td>
                <td>${p.voucherNo}</td>
                <td>₹ ${p.cash.toFixed(2)}</td>
                <td>₹ ${p.treasury.toFixed(2)}</td>
                <td>${p.classHead}</td>
                <td><button class="delete-btn" onclick="deleteEntry(${p.id})">🗑️</button></td>
            </tr>
        `;
    }).join('');
    
    document.getElementById('paymentCashTotal').textContent = `₹ ${cashTotal.toFixed(2)}`;
    document.getElementById('paymentTreasuryTotal').textContent = `₹ ${treasuryTotal.toFixed(2)}`;
}

function renderReports() {
    const today = new Date().toISOString().split('T')[0];
    
    // Today's entries
    const todayReceipts = entries.filter(e => e.type === 'receipt' && e.date === today);
    const todayPayments = entries.filter(e => e.type === 'payment' && e.date === today);
    
    const receiptTotal = todayReceipts.reduce((sum, e) => sum + e.cash + e.treasury, 0);
    const paymentTotal = todayPayments.reduce((sum, e) => sum + e.cash + e.treasury, 0);
    
    // Calculate opening balance (all entries before today)
    const beforeToday = entries.filter(e => e.date < today);
    const openingReceipts = beforeToday.filter(e => e.type === 'receipt').reduce((sum, e) => sum + e.cash + e.treasury, 0);
    const openingPayments = beforeToday.filter(e => e.type === 'payment').reduce((sum, e) => sum + e.cash + e.treasury, 0);
    const openingBalance = openingReceipts - openingPayments;
    
    document.getElementById('openingBalance').textContent = `₹ ${openingBalance.toFixed(2)}`;
    document.getElementById('todayReceipts').textContent = `₹ ${receiptTotal.toFixed(2)}`;
    document.getElementById('todayPayments').textContent = `₹ ${paymentTotal.toFixed(2)}`;
    document.getElementById('closingBalance').textContent = `₹ ${(openingBalance + receiptTotal - paymentTotal).toFixed(2)}`;
    
    // Head-wise summary
    renderHeadwiseSummary();
}

function renderHeadwiseSummary() {
    const heads = {};
    
    entries.forEach(e => {
        if (!heads[e.classHead]) {
            heads[e.classHead] = { receipts: 0, payments: 0 };
        }
        if (e.type === 'receipt') {
            heads[e.classHead].receipts += e.cash + e.treasury;
        } else {
            heads[e.classHead].payments += e.cash + e.treasury;
        }
    });
    
    const html = `
        <table>
            <thead>
                <tr>
                    <th>Classification Head</th>
                    <th>Receipts</th>
                    <th>Payments</th>
                    <th>Net</th>
                </tr>
            </thead>
            <tbody>
                ${Object.entries(heads).map(([head, data]) => `
                    <tr>
                        <td>${head}</td>
                        <td style="color:#27ae60">₹ ${data.receipts.toFixed(2)}</td>
                        <td style="color:#e74c3c">₹ ${data.payments.toFixed(2)}</td>
                        <td>₹ ${(data.receipts - data.payments).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    document.getElementById('headwiseSummary').innerHTML = html;
}

function populateMonthSelector() {
    const select = document.getElementById('reportMonth');
    const months = new Set();
    
    entries.forEach(e => {
        months.add(e.date.substring(0, 7)); // YYYY-MM
    });
    
    // Add current month
    months.add(new Date().toISOString().substring(0, 7));
    
    const sortedMonths = Array.from(months).sort().reverse();
    
    select.innerHTML = '<option value="">Select Month</option>' + 
        sortedMonths.map(m => `<option value="${m}">${formatMonth(m)}</option>`).join('');
}

function generateMonthlyReport() {
    const month = document.getElementById('reportMonth').value;
    if (!month) {
        document.getElementById('monthlySummary').innerHTML = '';
        return;
    }
    
    const monthEntries = entries.filter(e => e.date.startsWith(month));
    const receipts = monthEntries.filter(e => e.type === 'receipt');
    const payments = monthEntries.filter(e => e.type === 'payment');
    
    const receiptTotal = receipts.reduce((sum, e) => sum + e.cash + e.treasury, 0);
    const paymentTotal = payments.reduce((sum, e) => sum + e.cash + e.treasury, 0);
    
    const html = `
        <table>
            <tr><td>Total Receipts</td><td style="color:#27ae60">₹ ${receiptTotal.toFixed(2)}</td></tr>
            <tr><td>Total Payments</td><td style="color:#e74c3c">₹ ${paymentTotal.toFixed(2)}</td></tr>
            <tr><td><strong>Net Balance</strong></td><td><strong>₹ ${(receiptTotal - paymentTotal).toFixed(2)}</strong></td></tr>
            <tr><td>Receipt Entries</td><td>${receipts.length}</td></tr>
            <tr><td>Payment Entries</td><td>${payments.length}</td></tr>
        </table>
    `;
    
    document.getElementById('monthlySummary').innerHTML = html;
}

function deleteEntry(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
        entries = entries.filter(e => e.id !== id);
        saveEntries();
        renderReceipts();
        renderPayments();
        updateEntryCount();
    }
}

function filterReceipts() {
    const from = document.getElementById('receiptFromDate').value;
    const to = document.getElementById('receiptToDate').value;
    renderReceipts(from || null, to || null);
}

function filterPayments() {
    const from = document.getElementById('paymentFromDate').value;
    const to = document.getElementById('paymentToDate').value;
    renderPayments(from || null, to || null);
}

function exportToCSV() {
    let csv = 'Type,Date,Ref No,Particulars,Cash,Treasury,Classification Head,Voucher No\n';
    
    entries.forEach(e => {
        csv += `${e.type},${e.date},${e.refNo},"${e.particulars}",${e.cash},${e.treasury},${e.classHead},${e.voucherNo}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uit-cashbook-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
}

function exportToPDF() {
    // Simple print-to-PDF
    window.print();
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatMonth(monthStr) {
    const [year, month] = monthStr.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

function updateOnlineStatus() {
    const status = document.getElementById('status');
    if (navigator.onLine) {
        status.textContent = '● Online';
        status.classList.remove('offline');
    } else {
        status.textContent = '● Offline';
        status.classList.add('offline');
    }
}

function updateEntryCount() {
    document.getElementById('entryCount').textContent = entries.length;
}

// Service Worker Registration
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => console.log('SW registration failed'));
}
