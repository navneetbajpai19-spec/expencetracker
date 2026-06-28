const STORAGE_KEY = 'monthlyExpenseTracker.expenses';
const expenseForm = document.getElementById('expense-form');
const expenseDate = document.getElementById('expense-date');
const expenseDescription = document.getElementById('expense-description');
const expenseCategory = document.getElementById('expense-category');
const expenseAmount = document.getElementById('expense-amount');
const monthFilter = document.getElementById('month-filter');
const expenseList = document.getElementById('expense-list');
const totalAmount = document.getElementById('total-amount');
const transactionCount = document.getElementById('transaction-count');
const averageAmount = document.getElementById('average-amount');

let expenses = [];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function loadExpenses() {
  const stored = localStorage.getItem(STORAGE_KEY);
  expenses = stored ? JSON.parse(stored) : [];
}

function getFilterMonth() {
  return monthFilter.value || new Date().toISOString().slice(0, 7);
}

function filterExpensesByMonth(month) {
  return expenses.filter((expense) => expense.date.slice(0, 7) === month);
}

function updateSummary(filteredExpenses) {
  const total = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  const count = filteredExpenses.length;
  const average = count ? total / count : 0;

  totalAmount.textContent = formatCurrency(total);
  transactionCount.textContent = count;
  averageAmount.textContent = formatCurrency(average);
}

function renderExpenses() {
  const month = getFilterMonth();
  const filteredExpenses = filterExpensesByMonth(month);

  expenseList.innerHTML = '';

  if (!filteredExpenses.length) {
    expenseList.innerHTML = '<div class="no-items">No expenses found for this month. Add a new expense to begin.</div>';
    updateSummary([]);
    return;
  }

  filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

  filteredExpenses.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'expense-item';

    const meta = document.createElement('div');
    meta.className = 'expense-meta';

    const heading = document.createElement('div');
    heading.innerHTML = `<strong>${item.description}</strong><span>${item.date}</span>`;

    const tag = document.createElement('span');
    tag.className = 'expense-tag';
    tag.textContent = item.category;

    const actions = document.createElement('div');
    actions.appendChild(tag);

    const amount = document.createElement('div');
    amount.className = 'amount';
    amount.textContent = formatCurrency(item.amount);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => {
      expenses = expenses.filter((expense) => expense.id !== item.id);
      saveExpenses();
      renderExpenses();
    });

    actions.appendChild(deleteButton);

    meta.appendChild(heading);
    card.appendChild(meta);
    card.appendChild(amount);
    card.appendChild(actions);
    expenseList.appendChild(card);
  });

  updateSummary(filteredExpenses);
}

function setCurrentMonth() {
  monthFilter.value = new Date().toISOString().slice(0, 7);
}

expenseForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const newExpense = {
    id: Date.now().toString(),
    date: expenseDate.value,
    description: expenseDescription.value.trim(),
    category: expenseCategory.value,
    amount: Number(expenseAmount.value),
  };

  expenses.push(newExpense);
  saveExpenses();
  renderExpenses();

  expenseForm.reset();
  setCurrentMonth();
});

monthFilter.addEventListener('change', () => {
  renderExpenses();
});

window.addEventListener('DOMContentLoaded', () => {
  loadExpenses();
  setCurrentMonth();
  if (!expenseDate.value) {
    expenseDate.value = new Date().toISOString().split('T')[0];
  }
  renderExpenses();
});
