// Données initiales
let budgetData = {
    monthlySalary: 2500,
    transactions: [
        {
            id: 1,
            date: '2024-02-15',
            description: 'Courses Carrefour',
            type: 'expense',
            category: 'food',
            amount: 85.50
        },
        {
            id: 2,
            date: '2024-02-14',
            description: 'Loyer Février',
            type: 'expense',
            category: 'housing',
            amount: 650.00
        },
        {
            id: 3,
            date: '2024-02-10',
            description: 'Salaire Février',
            type: 'income',
            category: 'salary',
            amount: 2500.00
        },
        {
            id: 4,
            date: '2024-02-08',
            description: 'Essence',
            type: 'expense',
            category: 'transport',
            amount: 45.00
        },
        {
            id: 5,
            date: '2024-02-05',
            description: 'Cinéma',
            type: 'expense',
            category: 'leisure',
            amount: 25.00
        }
    ],
    budgets: [
        { category: 'food', planned: 300, spent: 85.50 },
        { category: 'housing', planned: 650, spent: 650 },
        { category: 'transport', planned: 150, spent: 45 },
        { category: 'leisure', planned: 200, spent: 25 },
        { category: 'other', planned: 100, spent: 0 }
    ]
};

// Catégories avec couleurs et icônes
const categories = {
    food: { name: 'Nourriture', color: '#f72585', icon: 'fas fa-utensils' },
    housing: { name: 'Loyer', color: '#4361ee', icon: 'fas fa-home' },
    transport: { name: 'Transport', color: '#4cc9f0', icon: 'fas fa-car' },
    leisure: { name: 'Loisirs', color: '#f8961e', icon: 'fas fa-film' },
    other: { name: 'Autres', color: '#7209b7', icon: 'fas fa-ellipsis-h' },
    salary: { name: 'Salaire', color: '#38b000', icon: 'fas fa-money-check' }
};

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    updateDashboard();
    updateTransactionsPage();
});

// Mettre à jour le dashboard
function updateDashboard() {
    calculateTotals();
    updateSummaryCards();
    updateBudgetProgress();
    updateRecentTransactions();
    updateCharts();
}

// Calculer les totaux
function calculateTotals() {
    const totalIncome = budgetData.transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = budgetData.transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const remaining = budgetData.monthlySalary - totalExpense;
    const spentPercentage = (totalExpense / budgetData.monthlySalary) * 100;
    
    // Mettre à jour les éléments DOM
    document.getElementById('total-income').textContent = totalIncome.toFixed(2);
    document.getElementById('total-expense').textContent = totalExpense.toFixed(2);
    document.getElementById('remaining-budget').textContent = remaining.toFixed(2);
    document.getElementById('total-spent').textContent = totalExpense.toFixed(2);
    document.getElementById('remaining-salary').textContent = remaining.toFixed(2);
    
    // Mettre à jour la barre de progression du salaire
    const progressFill = document.getElementById('salary-progress');
    progressFill.style.width = `${Math.min(spentPercentage, 100)}%`;
    
    // Mettre à jour le compte d'alertes
    const alertCount = calculateAlertCount();
    document.getElementById('alert-count').textContent = alertCount;
}

// Mettre à jour les cartes de synthèse
function updateSummaryCards() {
    const totalExpense = parseFloat(document.getElementById('total-expense').textContent);
    const salary = budgetData.monthlySalary;
    const percentage = ((totalExpense / salary) * 100).toFixed(1);
    
    const percentageElement = document.querySelector('.card-change');
    percentageElement.textContent = `${percentage}% du budget`;
    
    // Mettre à jour la couleur selon le pourcentage
    if (percentage > 90) {
        percentageElement.classList.add('negative');
        percentageElement.classList.remove('positive');
    } else {
        percentageElement.classList.add('positive');
        percentageElement.classList.remove('negative');
    }
}

// Mettre à jour la progression des budgets
function updateBudgetProgress() {
    const container = document.getElementById('budgets-container');
    container.innerHTML = '';
    
    budgetData.budgets.forEach(budget => {
        const category = categories[budget.category];
        const percentage = budget.planned > 0 ? (budget.spent / budget.planned) * 100 : 0;
        const isOverBudget = percentage > 100;
        
        const budgetHTML = `
            <div class="budget-item">
                <div class="budget-category">
                    <div class="category-icon ${budget.category}" style="background-color: ${category.color}">
                        <i class="${category.icon}"></i>
                    </div>
                    <div>
                        <div class="category-name">${category.name}</div>
                        <div class="budget-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%; background-color: ${isOverBudget ? '#f72585' : category.color}"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="budget-amounts">
                    <div class="budget-spent" style="color: ${isOverBudget ? '#f72585' : category.color}">
                        €${budget.spent.toFixed(2)}
                    </div>
                    <div class="budget-total">/ €${budget.planned.toFixed(2)}</div>
                    <div class="budget-percentage" style="color: ${isOverBudget ? '#f72585' : '#6c757d'}">
                        ${percentage.toFixed(1)}%
                    </div>
                </div>
            </div>
        `;
        
        container.innerHTML += budgetHTML;
    });
}

// Mettre à jour les transactions récentes
function updateRecentTransactions() {
    const container = document.getElementById('recent-transactions');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Trier par date (plus récent en premier)
    const recentTransactions = [...budgetData.transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    recentTransactions.forEach(transaction => {
        const category = categories[transaction.category];
        const transactionHTML = `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-date">
                        ${formatDate(transaction.date)}
                    </div>
                    <div class="transaction-description">
                        ${transaction.description}
                    </div>
                    <div class="transaction-category" style="background-color: ${category.color}20; color: ${category.color}">
                        ${category.name}
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}€${transaction.amount.toFixed(2)}
                </div>
            </div>
        `;
        
        container.innerHTML += transactionHTML;
    });
}

// Mettre à jour la page transactions
function updateTransactionsPage() {
    const container = document.getElementById('transactions-body');
    if (!container) return;
    
    container.innerHTML = '';
    
    budgetData.transactions.forEach(transaction => {
        const category = categories[transaction.category];
        const transactionHTML = `
            <tr>
                <td>${formatDate(transaction.date)}</td>
                <td>${transaction.description}</td>
                <td>
                    <span class="transaction-category" style="background-color: ${category.color}20; color: ${category.color}">
                        ${category.name}
                    </span>
                </td>
                <td>
                    <span class="type-badge ${transaction.type}">
                        ${transaction.type === 'income' ? 'Entrée' : 'Dépense'}
                    </span>
                </td>
                <td class="${transaction.type === 'income' ? 'positive' : 'negative'}">
                    ${transaction.type === 'income' ? '+' : '-'}€${transaction.amount.toFixed(2)}
                </td>
                <td>
                    <button class="btn-icon" onclick="editTransaction(${transaction.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon" onclick="deleteTransaction(${transaction.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        
        container.innerHTML += transactionHTML;
    });
    
    updateTransactionStats();
}

// Mettre à jour les statistiques des transactions
function updateTransactionStats() {
    const totalTransactions = budgetData.transactions.length;
    const totalIncome = budgetData.transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = budgetData.transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;
    
    const expenses = budgetData.transactions
        .filter(t => t.type === 'expense')
        .map(t => t.amount);
    
    const largestExpense = expenses.length > 0 ? Math.max(...expenses) : 0;
    const averageExpense = expenses.length > 0 ? expenses.reduce((a, b) => a + b) / expenses.length : 0;
    
    document.getElementById('transaction-count').textContent = totalTransactions;
    document.getElementById('month-balance').textContent = `€${balance.toFixed(2)}`;
    document.getElementById('largest-expense').textContent = `€${largestExpense.toFixed(2)}`;
    document.getElementById('average-expense').textContent = `€${averageExpense.toFixed(2)}`;
    
    // Mettre à jour la couleur du solde
    const balanceElement = document.getElementById('month-balance');
    balanceElement.classList.remove('positive', 'negative');
    balanceElement.classList.add(balance >= 0 ? 'positive' : 'negative');
}

// Calculer le nombre d'alertes
function calculateAlertCount() {
    let count = 0;
    
    budgetData.budgets.forEach(budget => {
        if (budget.planned > 0 && budget.spent > budget.planned) {
            count++;
        }
    });
    
    // Vérifier si le salaire est presque épuisé
    const totalExpense = budgetData.transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const remainingPercentage = ((budgetData.monthlySalary - totalExpense) / budgetData.monthlySalary) * 100;
    if (remainingPercentage < 10) {
        count++;
    }
    
    return count;
}

// Formater la date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Modifier le salaire
function editSalary() {
    const modal = document.getElementById('salary-modal');
    const input = document.getElementById('new-salary');
    input.value = budgetData.monthlySalary;
    modal.style.display = 'flex';
}

function saveSalary() {
    const newSalary = parseFloat(document.getElementById('new-salary').value);
    
    if (newSalary >= 0) {
        budgetData.monthlySalary = newSalary;
        updateDashboard();
        closeModal('salary-modal');
        
        // Afficher une notification
        showNotification('Salaire mis à jour avec succès!', 'success');
    }
}

// Gestion des transactions
function openTransactionModal() {
    const modal = document.getElementById('transaction-modal');
    modal.style.display = 'flex';
    
    // Définir la date d'aujourd'hui par défaut
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('trans-date').value = today;
}

function saveTransaction() {
    const description = document.getElementById('trans-description').value.trim();
    const type = document.getElementById('trans-type').value;
    const category = document.getElementById('trans-category').value;
    const amount = parseFloat(document.getElementById('trans-amount').value);
    const date = document.getElementById('trans-date').value;
    
    if (!description || !amount || amount <= 0) {
        showNotification('Veuillez remplir tous les champs correctement', 'error');
        return;
    }
    
    const newTransaction = {
        id: Date.now(), // ID unique basé sur le timestamp
        date,
        description,
        type,
        category,
        amount
    };
    
    budgetData.transactions.push(newTransaction);
    
    // Mettre à jour les dépenses dans le budget correspondant
    if (type === 'expense') {
        updateBudgetSpent(category, amount);
    }
    
    updateDashboard();
    updateTransactionsPage();
    closeModal('transaction-modal');
    
    // Réinitialiser le formulaire
    document.getElementById('trans-description').value = '';
    document.getElementById('trans-amount').value = '';
    
    showNotification('Transaction ajoutée avec succès!', 'success');
}

function updateBudgetSpent(category, amount) {
    const budget = budgetData.budgets.find(b => b.category === category);
    if (budget) {
        budget.spent += amount;
    } else {
        // Créer un nouveau budget si la catégorie n'existe pas
        budgetData.budgets.push({
            category,
            planned: 0,
            spent: amount
        });
    }
}

function editTransaction(id) {
    const transaction = budgetData.transactions.find(t => t.id === id);
    if (transaction) {
        openTransactionModal();
        
        // Pré-remplir le formulaire
        document.getElementById('trans-date').value = transaction.date;
        document.getElementById('trans-description').value = transaction.description;
        document.getElementById('trans-type').value = transaction.type;
        document.getElementById('trans-category').value = transaction.category;
        document.getElementById('trans-amount').value = transaction.amount;
        
        // Stocker l'ID pour la mise à jour
        document.getElementById('transaction-modal').dataset.editingId = id;
    }
}

function deleteTransaction(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette transaction ?')) {
        const transaction = budgetData.transactions.find(t => t.id === id);
        
        // Soustraire du budget si c'est une dépense
        if (transaction && transaction.type === 'expense') {
            const budget = budgetData.budgets.find(b => b.category === transaction.category);
            if (budget) {
                budget.spent -= transaction.amount;
            }
        }
        
        budgetData.transactions = budgetData.transactions.filter(t => t.id !== id);
        
        updateDashboard();
        updateTransactionsPage();
        
        showNotification('Transaction supprimée avec succès!', 'success');
    }
}

function applyFilters() {
    const month = document.getElementById('filter-month').value;
    const type = document.getElementById('filter-type').value;
    const category = document.getElementById('filter-category').value;
    
    // Implémenter la logique de filtrage ici
    showNotification('Filtres appliqués', 'info');
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.getElementById(modalId).dataset.editingId = '';
}

function showNotification(message, type) {
    // Créer une notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Animer l'entrée
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Ajouter des styles pour les notifications
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: var(--border-radius);
        color: white;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 3000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification.success {
        background-color: #2d7d46;
    }
    
    .notification.error {
        background-color: #f72585;
    }
    
    .notification.info {
        background-color: #4361ee;
    }
    
    .btn-icon {
        background: none;
        border: none;
        padding: 0.5rem;
        cursor: pointer;
        color: var(--gray-color);
        transition: color 0.3s ease;
    }
    
    .btn-icon:hover {
        color: var(--primary-color);
    }
    
    .positive { color: #2d7d46; }
    .negative { color: #f72585; }
`;
document.head.appendChild(style);