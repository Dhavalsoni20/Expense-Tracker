// =====================================
// 1. GET HTML ELEMENTS
// =====================================

const addTransactionBtn = document.getElementById("addTransactionBtn");
const transactionModal = document.getElementById("transactionModal");
const closeModal = document.getElementById("closeModal");
const transactionForm = document.getElementById("transactionForm");

const transactionList = document.getElementById("transactionList");
// Search and Filter Elements
const searchTransaction = document.getElementById("searchTransaction");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
// Monthly Report Elements
const reportMonth = document.getElementById("reportMonth");
const reportIncome = document.getElementById("reportIncome");
const reportExpense = document.getElementById("reportExpense");
const reportSavings = document.getElementById("reportSavings");
// Budget Planner Elements

const monthlyBudget = document.getElementById("monthlyBudget");

const themeToggleBtn = document.getElementById("themeToggleBtn");
const toastNotification = document.getElementById("toastNotification");

const budgetAmount = document.getElementById("budgetAmount");
const budgetSpent = document.getElementById("budgetSpent");
const budgetRemaining = document.getElementById("budgetRemaining");

const budgetProgressBar = document.getElementById("budgetProgressBar");
const budgetMessage = document.getElementById("budgetMessage");
const modalTitle = document.getElementById("modalTitle");


// =====================================
// 2. LOAD DATA FROM LOCAL STORAGE
// =====================================

let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("transactions")
    );

    transactions = Array.isArray(savedTransactions)
        ? savedTransactions
        : [];

} catch (error) {
    console.error("Could not load saved transactions:", error);
}


// Chart variables
let incomeExpenseChart = null;
let categoryChart = null;


// =====================================
// 3. SAVE TRANSACTIONS
// =====================================

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


// =====================================
// 4. FORMAT AMOUNT
// =====================================

function formatAmount(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// =====================================
// 5. OPEN ADD TRANSACTION MODAL
// =====================================

addTransactionBtn.addEventListener("click", function () {

    transactionForm.reset();

    delete transactionForm.dataset.editId;

    modalTitle.textContent = "Add Transaction";

    document.getElementById("date").value =
        new Date().toLocaleDateString("en-CA");

    transactionModal.style.display = "flex";

});


// =====================================
// 6. CLOSE MODAL
// =====================================

function closeTransactionModal() {

    transactionModal.style.display = "none";

    transactionForm.reset();

    delete transactionForm.dataset.editId;

    modalTitle.textContent = "Add Transaction";

}


closeModal.addEventListener("click", closeTransactionModal);


transactionModal.addEventListener("click", function (event) {

    if (event.target === transactionModal) {
        closeTransactionModal();
    }

});


// =====================================
// 7. ADD OR UPDATE TRANSACTION
// =====================================

transactionForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = document.getElementById("title").value.trim();

    const amount = Number(document.getElementById("amount").value);

    const type = document.getElementById("type").value;

    const category = document.getElementById("category").value;

    const date = document.getElementById("date").value;


    // Validate form

    if (
        !title ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !type ||
        !category ||
        !date
    ) {

        alert("Please enter valid transaction details.");

        return;

    }


    const editId = transactionForm.dataset.editId;


    // Update existing transaction

    if (editId) {

        transactions = transactions.map(function (transaction) {

            if (transaction.id === Number(editId)) {

                return {
                    ...transaction,
                    title: title,
                    amount: amount,
                    type: type,
                    category: category,
                    date: date
                };

            }

            return transaction;

        });

    }

    // Add new transaction

    else {

        const newTransaction = {

            id: Date.now(),

            title: title,

            amount: amount,

            type: type,

            category: category,

            date: date

        };


        transactions.push(newTransaction);

    }


    // Save and update dashboard

    saveTransactions();

    updateDashboard();

    displayTransactions();

    updateCharts();

    updateMonthlyReport();

    updateBudget();

    closeTransactionModal();

    showNotification("Transaction saved successfully!");

});


// =====================================
// 8. UPDATE DASHBOARD
// =====================================

function updateDashboard() {

    let income = 0;

    let expense = 0;


    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {

            income += Number(transaction.amount);

        }

        else if (transaction.type === "expense") {

            expense += Number(transaction.amount);

        }

    });


    const balance = income - expense;


    totalBalance.textContent = formatAmount(balance);

    totalIncome.textContent = formatAmount(income);

    totalExpense.textContent = formatAmount(expense);

}

// =====================================
// MONTHLY REPORT FUNCTION
// =====================================

function updateMonthlyReport() {

    const selectedMonth = reportMonth.value;

    let income = 0;
    let expense = 0;

    transactions.forEach(function (transaction) {

        if (transaction.date.startsWith(selectedMonth)) {

            if (transaction.type === "income") {
                income += Number(transaction.amount);
            }

            else if (transaction.type === "expense") {
                expense += Number(transaction.amount);
            }

        }

    });

    const savings = income - expense;

    reportIncome.textContent = formatAmount(income);
    reportExpense.textContent = formatAmount(expense);
    reportSavings.textContent = formatAmount(savings);

}

// =====================================
// BUDGET CALCULATION FUNCTION
// =====================================

let currentBudget = Number(localStorage.getItem("monthlyBudget")) || 0;

function updateBudget() {

    const selectedMonth = reportMonth.value;

    let spent = 0;

    transactions.forEach(function (transaction) {

        if (
            transaction.type === "expense" &&
            transaction.date.startsWith(selectedMonth)
        ) {
            spent += Number(transaction.amount);
        }

    });

    const remaining = currentBudget - spent;

    budgetAmount.textContent = formatAmount(currentBudget);
    budgetSpent.textContent = formatAmount(spent);
    budgetRemaining.textContent = formatAmount(remaining);

    const percentage = currentBudget > 0
        ? Math.min((spent / currentBudget) * 100, 100)
        : 0;

    budgetProgressBar.style.width = percentage + "%";

    if (currentBudget <= 0) {
    budgetMessage.textContent = "Please set your monthly budget.";

} else if (spent > currentBudget) {
    budgetMessage.textContent = "Warning! Your monthly budget has been exceeded.";

    budgetMessage.style.color = "#ef4444";

} else {
    budgetMessage.textContent = "You have " + formatAmount(remaining) + " budget remaining.";

    budgetMessage.style.color = "#22c55e";
}

}

// Theme Toggle Function

themeToggleBtn.addEventListener("click", function () {

    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        themeToggleBtn.textContent = "🌙 Dark Mode";
        localStorage.setItem("theme", "light");
    } else {
        themeToggleBtn.textContent = "☀️ Light Mode";
        localStorage.setItem("theme", "dark");
    }

});

// Toast Notification Function

function showNotification(message) {
    toastNotification.textContent = message;

    toastNotification.classList.add("show");

    setTimeout(function () {
        toastNotification.classList.remove("show");
    }, 3000);
}

saveBudgetBtn.addEventListener("click", function () {
    const enteredBudget = Number(monthlyBudget.value);

    if (enteredBudget <= 0) {
        alert("Please enter a valid budget.");
        return;
    }

    currentBudget = enteredBudget;

    localStorage.setItem("monthlyBudget", currentBudget);

    updateBudget();

    showNotification("Budget saved successfully!");
});


// =====================================
// 9. DISPLAY TRANSACTIONS
// =====================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


function displayTransactions() {

    transactionList.innerHTML = "";


    if (transactions.length === 0) {

        transactionList.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No transactions yet. Click Add Transaction to get started.
                </td>
            </tr>
        `;

        return;

    }


    // Get search and filter values
const searchText = searchTransaction.value.toLowerCase().trim();
const selectedType = filterType.value;
const selectedCategory = filterCategory.value;

// Filter transactions
const filteredTransactions = transactions.filter(function (transaction) {

    const matchesSearch = transaction.title
        .toLowerCase()
        .includes(searchText);

    const matchesType =
        selectedType === "all" ||
        transaction.type === selectedType;

    const matchesCategory =
        selectedCategory === "all" ||
        transaction.category === selectedCategory;

    return matchesSearch && matchesType && matchesCategory;

});

// Sort transactions by date
const sortedTransactions = [...filteredTransactions].sort(function (a, b) {
    return new Date(b.date) - new Date(a.date);
});


    sortedTransactions.forEach(function (transaction) {

        const row = document.createElement("tr");

        const typeClass =
            transaction.type === "income"
                ? "type-income"
                : "type-expense";

        const sign =
            transaction.type === "income" ? "+" : "-";


        row.innerHTML = `

            <td>${escapeHTML(transaction.title)}</td>

            <td>${escapeHTML(transaction.category)}</td>

            <td>${escapeHTML(transaction.date)}</td>

            <td class="${typeClass}">
                ${transaction.type}
            </td>

            <td class="${typeClass}">
                ${sign}${formatAmount(transaction.amount)}
            </td>

            <td>

                <button class="edit-btn" data-id="${transaction.id}">
                    Edit
                </button>

                <button class="delete-btn" data-id="${transaction.id}">
                    Delete
                </button>

            </td>

        `;


        transactionList.appendChild(row);

    });

}


// =====================================
// 10. EDIT TRANSACTION
// =====================================

function editTransaction(id) {

    const transaction = transactions.find(function (item) {

        return item.id === id;

    });


    if (!transaction) return;


    document.getElementById("title").value = transaction.title;

    document.getElementById("amount").value = transaction.amount;

    document.getElementById("type").value = transaction.type;

    document.getElementById("category").value = transaction.category;

    document.getElementById("date").value = transaction.date;


    transactionForm.dataset.editId = id;

    modalTitle.textContent = "Edit Transaction";

    transactionModal.style.display = "flex";

}


// =====================================
// 11. DELETE TRANSACTION
// =====================================

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );


    if (!confirmDelete) return;


    transactions = transactions.filter(function (transaction) {

        return transaction.id !== id;

    });


    saveTransactions();

    updateDashboard();

    displayTransactions();

    updateCharts();

    updateMonthlyReport();

    updateBudget();

    showNotification("Transaction deleted successfully!");

}


// =====================================
// 12. EDIT AND DELETE BUTTON EVENTS
// =====================================

transactionList.addEventListener("click", function (event) {

    const id = Number(event.target.dataset.id);


    if (event.target.classList.contains("edit-btn")) {

        editTransaction(id);

    }


    if (event.target.classList.contains("delete-btn")) {

        deleteTransaction(id);

    }

});


// =====================================
// 13. UPDATE CHARTS
// =====================================

function updateCharts() {

    if (typeof Chart === "undefined") {

        console.error("Chart.js is not loaded.");

        return;

    }


    let income = 0;

    let expense = 0;


    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {
            income += Number(transaction.amount);
        }

        if (transaction.type === "expense") {
            expense += Number(transaction.amount);
        }

    });


    // Destroy previous charts

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    if (categoryChart) {
        categoryChart.destroy();
    }


    // Income vs Expense Chart

    incomeExpenseChart = new Chart(
        document.getElementById("incomeExpenseChart"),
        {
            type: "bar",

            data: {

                labels: ["Income", "Expense"],

                datasets: [{

                    label: "Amount",

                    data: [income, expense],

                    backgroundColor: ["#22c55e", "#ef4444"],

                    borderRadius: 7

                }]

            },

            options: {

                responsive: true,

                plugins: {

                    legend: {
                        display: false
                    }

                },

                scales: {

                    y: {
                        beginAtZero: true
                    }

                }

            }

        }
    );


    // Category-wise Expense Chart

    const categoryTotals = {};


    transactions.forEach(function (transaction) {

        if (transaction.type === "expense") {

            const category = transaction.category;

            categoryTotals[category] =
                (categoryTotals[category] || 0) +
                Number(transaction.amount);

        }

    });


    const categories = Object.keys(categoryTotals);

    const amounts = Object.values(categoryTotals);


    categoryChart = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "doughnut",

            data: {

                labels: categories.length
                    ? categories
                    : ["No Expenses"],

                datasets: [{

                    data: amounts.length ? amounts : [1],

                    backgroundColor: [
                        "#6366f1",
                        "#22c55e",
                        "#f59e0b",
                        "#ef4444",
                        "#06b6d4",
                        "#a855f7",
                        "#ec4899",
                        "#84cc16",
                        "#64748b"
                    ],

                    borderWidth: 0

                }]

            },

            options: {

                responsive: true,

                plugins: {

                    legend: {
                        position: "bottom"
                    }

                }

            }

        }
    );

}


// =====================================
// 14. SEARCH AND FILTER EVENTS
// =====================================

// Search by transaction title
searchTransaction.addEventListener("input", function () {
    displayTransactions();
});

// Filter by transaction type
filterType.addEventListener("change", function () {
    displayTransactions();
});

// Filter by category
filterCategory.addEventListener("change", function () {
    displayTransactions();
});

// =====================================
// MONTH SELECTOR EVENT
// =====================================

// Set current month by default
const today = new Date();

reportMonth.value =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

// Update report when month changes
reportMonth.addEventListener("change", function () {
    updateMonthlyReport();

    updateBudget();
});

// Load Saved Theme

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    themeToggleBtn.textContent = "🌙 Dark Mode";
} else {
    document.body.classList.remove("light-mode");
    themeToggleBtn.textContent = "☀️ Light Mode";
}

// =====================================
// 15. INITIAL PAGE LOAD
// =====================================

updateDashboard();

displayTransactions();

updateCharts();

updateMonthlyReport();

updateBudget();