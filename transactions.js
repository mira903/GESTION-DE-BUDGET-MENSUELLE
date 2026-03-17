// Fonction pour basculer le menu mobile
function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('show');
}

// Sélectionner le type de transaction
function selectType(type) {
    document.getElementById('trans-type').value = type;
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });
}

// Sélectionner la catégorie
function selectCategory(category) {
    document.getElementById('trans-category').value = category;
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
}

// Charger les transactions
function loadTransactions() {
    const container = document.getElementById('transactions-body');
    if (!container) return;
    
    // Afficher "Chargement..."
    container.innerHTML = `
        <tr class="loading-row">
            <td colspan="6">
                <div class="loading-state">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Chargement des transactions...</p>
                </div>
            </td>
        </tr>
    `;
    
    // Petit délai pour montrer le chargement
    setTimeout(() => {
        container.innerHTML = '';
        
        if (!appData || !appData.transactions || appData.transactions.length === 0) {
            container.innerHTML = `
                <tr class="empty-row">
                    <td colspan="6">
                        <div class="empty-state">
                            <i class="fas fa-receipt"></i>
                            <p>Aucune transaction pour le moment</p>
                        </div>
                    </td>
                </tr>
            `;
            updateTransactionStats();
            return;
        }
        
        // Trier par date (plus récent en premier)
        const transactionsTriees = [...appData.transactions]
            .sort((a, b) => new Date(b.date) - new Date(a.date));
        
        transactionsTriees.forEach(transaction => {
            const row = document.createElement('tr');
            row.dataset.id = transaction.id;
            
            row.innerHTML = `
                <td>${formatDate(transaction.date)}</td>
                <td>${transaction.description}</td>
                <td>
                    <span class="transaction-category" style="background-color: ${getCategoryColor(transaction.category)}20; color: ${getCategoryColor(transaction.category)}">
                        <i class="${getCategoryIcon(transaction.category)}"></i> ${transaction.category}
                    </span>
                </td>
                <td>
                    <span class="type-badge ${transaction.type}">
                        ${transaction.type === 'income' ? '<i class="fas fa-arrow-down"></i> Entrée' : '<i class="fas fa-arrow-up"></i> Dépense'}
                    </span>
                </td>
                <td class="${transaction.type === 'income' ? 'positive' : 'negative'}">
                    ${transaction.type === 'income' ? '+' : '-'}${transaction.amount.toLocaleString()} DA
                </td>
                <td>
                    <button class="btn-icon" onclick="editTransaction(${transaction.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon" onclick="deleteTransaction(${transaction.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            
            container.appendChild(row);
        });
        
        updateTransactionStats();
    }, 300);
}

// Ouvrir le modal de transaction
function openTransactionModal() {
    const modal = document.getElementById('transaction-modal');
    if (!modal) {
        console.error('Modal non trouvé!');
        return;
    }
    
    console.log('Ouverture du modal...');
    modal.style.display = 'flex';
    
    // Définir la date d'aujourd'hui par défaut
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('trans-date').value = today;
    
    // Réinitialiser les autres champs
    document.getElementById('trans-description').value = '';
    document.getElementById('trans-amount').value = '';
    document.getElementById('trans-type').value = 'expense';
    document.getElementById('trans-category').value = 'Nourriture';
    
    // Réinitialiser les boutons visuels
    selectType('expense');
    selectCategory('Nourriture');
}

// Fermer le modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Sauvegarder une transaction (FONCTION CORRIGÉE)
function saveTransaction() {
    console.log('Sauvegarde transaction...');
    
    const description = document.getElementById('trans-description').value.trim();
    const type = document.getElementById('trans-type').value;
    const category = document.getElementById('trans-category').value;
    const amountInput = document.getElementById('trans-amount').value;
    const date = document.getElementById('trans-date').value;
    
    console.log('Données saisies:', { description, type, category, amountInput, date });
    
    // Validation
    if (!description) {
        alert('Veuillez entrer une description');
        return;
    }
    
    const amount = parseFloat(amountInput);
    if (isNaN(amount) || amount <= 0) {
        alert('Veuillez entrer un montant valide (supérieur à 0)');
        return;
    }
    
    if (!date) {
        alert('Veuillez sélectionner une date');
        return;
    }
    
    // Créer la nouvelle transaction
    const newTransaction = {
        id: Date.now(), // ID unique
        date: date,
        description: description,
        type: type,
        category: category,
        amount: amount
    };
    
    console.log('Nouvelle transaction:', newTransaction);
    
    // Vérifier si appData existe
    if (!appData) {
        console.error('appData non défini!');
        appData = {
            salaire: 0,
            budgets: {},
            transactions: []
        };
    }
    
    if (!appData.transactions) {
        appData.transactions = [];
    }
    
    // Ajouter la transaction
    appData.transactions.push(newTransaction);
    
    // Sauvegarder dans localStorage
    console.log('Sauvegarde dans localStorage...');
    const saved = saveData();
    
    if (saved) {
        console.log('✅ Transaction sauvegardée avec succès!');
        console.log('Total transactions:', appData.transactions.length);
        
        // Mettre à jour l'affichage
        loadTransactions();
        
        // Fermer le modal
        closeModal('transaction-modal');
        
        // Réinitialiser le formulaire
        document.getElementById('trans-description').value = '';
        document.getElementById('trans-amount').value = '';
        
        // Afficher une alerte
        alert('✅ Transaction ajoutée avec succès !');
        
        // Mettre à jour le dashboard s'il existe
        if (typeof updateDashboard === 'function') {
            updateDashboard();
        }
    } else {
        console.error('❌ Erreur lors de la sauvegarde');
        alert('Erreur lors de la sauvegarde de la transaction');
    }
}

// Supprimer une transaction
function deleteTransaction(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette transaction ?')) {
        console.log('Suppression transaction ID:', id);
        
        // Filtrer pour supprimer la transaction
        appData.transactions = appData.transactions.filter(t => t.id !== id);
        
        // Sauvegarder
        saveData();
        
        // Recharger les transactions
        loadTransactions();
        
        alert('✅ Transaction supprimée avec succès !');
        
        // Mettre à jour le dashboard s'il existe
        if (typeof updateDashboard === 'function') {
            updateDashboard();
        }
    }
}

// Éditer une transaction (simplifié)
function editTransaction(id) {
    const transaction = appData.transactions.find(t => t.id === id);
    if (transaction) {
        openTransactionModal();
        
        // Pré-remplir les champs
        document.getElementById('trans-date').value = transaction.date;
        document.getElementById('trans-description').value = transaction.description;
        document.getElementById('trans-type').value = transaction.type;
        document.getElementById('trans-category').value = transaction.category;
        document.getElementById('trans-amount').value = transaction.amount;
        
        // Mettre à jour les boutons visuels
        selectType(transaction.type);
        selectCategory(transaction.category);
        
        // Stocker l'ID pour la mise à jour
        document.getElementById('transaction-modal').dataset.editingId = id;
        
        // Changer le texte du bouton
        const saveBtn = document.querySelector('#transaction-modal .btn-primary');
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Modifier';
        saveBtn.onclick = function() { updateTransaction(id); };
    }
}

// Mettre à jour une transaction
function updateTransaction(id) {
    const description = document.getElementById('trans-description').value.trim();
    const type = document.getElementById('trans-type').value;
    const category = document.getElementById('trans-category').value;
    const amount = parseFloat(document.getElementById('trans-amount').value);
    const date = document.getElementById('trans-date').value;
    
    if (!description || !amount || amount <= 0) {
        alert('Veuillez remplir tous les champs correctement');
        return;
    }
    
    // Trouver et mettre à jour la transaction
    const transactionIndex = appData.transactions.findIndex(t => t.id === id);
    if (transactionIndex !== -1) {
        appData.transactions[transactionIndex] = {
            id: id,
            date: date,
            description: description,
            type: type,
            category: category,
            amount: amount
        };
        
        saveData();
        loadTransactions();
        closeModal('transaction-modal');
        
        // Réinitialiser le bouton
        const saveBtn = document.querySelector('#transaction-modal .btn-primary');
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Enregistrer';
        saveBtn.onclick = saveTransaction;
        
        alert('✅ Transaction modifiée avec succès !');
        
        if (typeof updateDashboard === 'function') {
            updateDashboard();
        }
    }
}

// Filtrer les transactions
function filterTransactions() {
    const typeFilter = document.getElementById('filter-type').value;
    const categoryFilter = document.getElementById('filter-category').value;
    const monthFilter = document.getElementById('filter-month').value;
    
    console.log('Filtres:', { typeFilter, categoryFilter, monthFilter });
    
    // Implémentation simple du filtrage
    const rows = document.querySelectorAll('#transactions-body tr');
    rows.forEach(row => {
        if (row.classList.contains('empty-row') || row.classList.contains('loading-row')) return;
        
        const type = row.querySelector('.type-badge').classList.contains('income') ? 'income' : 'expense';
        const category = row.querySelector('.transaction-category').textContent.trim().split(' ').slice(1).join(' ');
        
        let show = true;
        
        // Filtre par type
        if (typeFilter !== 'all' && type !== typeFilter) {
            show = false;
        }
        
        // Filtre par catégorie
        if (categoryFilter !== 'all' && category !== categoryFilter) {
            show = false;
        }
        
        // Filtre par mois
        if (monthFilter !== 'all') {
            const dateText = row.cells[0].textContent;
            // Simplification: on pourrait parser la date
        }
        
        row.style.display = show ? '' : 'none';
    });
}

// Mettre à jour les statistiques
function updateTransactionStats() {
    if (!appData || !appData.transactions) return;
    
    const totalTransactions = appData.transactions.length;
    const totalExpenses = appData.transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    const totalIncomes = appData.transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncomes - totalExpenses;
    
    document.getElementById('total-transactions').textContent = totalTransactions;
    document.getElementById('total-expenses').textContent = `${totalExpenses.toLocaleString()} DA`;
    document.getElementById('total-incomes').textContent = `${totalIncomes.toLocaleString()} DA`;
    document.getElementById('balance').textContent = `${balance.toLocaleString()} DA`;
    
    // Colorer le solde
    const balanceElement = document.getElementById('balance');
    balanceElement.classList.remove('positive', 'negative');
    if (balance >= 0) {
        balanceElement.classList.add('positive');
    } else {
        balanceElement.classList.add('negative');
    }
}

// Obtenir l'icône d'une catégorie
function getCategoryIcon(category) {
    const icons = {
        'Loyer': 'fas fa-home',
        'Nourriture': 'fas fa-utensils',
        'Transport': 'fas fa-car',
        'Loisirs': 'fas fa-film',
        'Autres': 'fas fa-ellipsis-h',
        'Salaire': 'fas fa-money-bill-wave'
    };
    return icons[category] || 'fas fa-tag';
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Page transactions initialisée');
    
    // Charger les données
    loadData();
    
    // Attendre un peu que les données soient chargées
    setTimeout(() => {
        loadTransactions();
        
        // Ouvrir le modal si demandé dans l'URL
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('action') && urlParams.get('action') === 'add') {
            setTimeout(() => {
                openTransactionModal();
            }, 500);
        }
    }, 100);
});

// Fermer le modal en cliquant à l'extérieur
document.addEventListener('click', function(event) {
    const modal = document.getElementById('transaction-modal');
    if (modal && modal.style.display === 'flex') {
        if (event.target === modal) {
            closeModal('transaction-modal');
            
            // Réinitialiser le bouton d'enregistrement
            const saveBtn = document.querySelector('#transaction-modal .btn-primary');
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Enregistrer';
            saveBtn.onclick = saveTransaction;
        }
    }
    
    // Fermer le menu mobile en cliquant à l'extérieur
    const navLinks = document.querySelector('.nav-links');
    const menuBtn = document.querySelector('.mobile-menu-btn');
    if (navLinks && navLinks.classList.contains('show')) {
        if (!navLinks.contains(event.target) && !menuBtn.contains(event.target)) {
            navLinks.classList.remove('show');
        }
    }
});

// Gérer la touche Escape pour fermer le modal
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const modal = document.getElementById('transaction-modal');
        if (modal && modal.style.display === 'flex') {
            closeModal('transaction-modal');
            
            // Réinitialiser le bouton d'enregistrement
            const saveBtn = document.querySelector('#transaction-modal .btn-primary');
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Enregistrer';
            saveBtn.onclick = saveTransaction;
        }
    }
});