// Données de l'application
let appData = {
    salaire: 0,
    budgets: {
        Loyer: 0,
        Nourriture: 0,
        Transport: 0,
        Loisirs: 0,
        Autres: 0
    },
    transactions: [
        {
            id: 1,
            date: '2024-02-15',
            description: 'Courses Carrefour',
            type: 'expense',
            category: 'Nourriture',
            amount: 8500
        },
        {
            id: 2,
            date: '2024-02-14',
            description: 'Loyer Février',
            type: 'expense',
            category: 'Loyer',
            amount: 30000
        },
        {
            id: 3,
            date: '2024-02-10',
            description: 'Salaire Février',
            type: 'income',
            category: 'Salaire',
            amount: 80000
        },
        {
            id: 4,
            date: '2024-02-08',
            description: 'Essence',
            type: 'expense',
            category: 'Transport',
            amount: 4500
        },
        {
            id: 5,
            date: '2024-02-05',
            description: 'Cinéma',
            type: 'expense',
            category: 'Loisirs',
            amount: 2500
        }
    ]
};

// Sauvegarder les données dans localStorage
function saveData() {
    try {
        localStorage.setItem('budgetData', JSON.stringify(appData));
        console.log('✅ Données sauvegardées dans localStorage');
        console.log('Transactions:', appData.transactions.length);
    } catch (error) {
        console.error('❌ Erreur lors de la sauvegarde:', error);
    }
}

// Charger les données depuis localStorage
function loadData() {
    try {
        const savedData = localStorage.getItem('budgetData');
        if (savedData) {
            appData = JSON.parse(savedData);
            console.log('✅ Données chargées depuis localStorage');
            console.log('Salaire:', appData.salaire);
            console.log('Transactions:', appData.transactions.length);
        } else {
            console.log('ℹ️ Aucune donnée sauvegardée trouvée, utilisation des données par défaut');
        }
        
        // Mettre à jour les champs de formulaire seulement s'ils existent
        const salaireInput = document.getElementById('salaireInput');
        if (salaireInput) {
            salaireInput.value = appData.salaire;
        }
        
        const budgetLoyer = document.getElementById('budget-Loyer');
        if (budgetLoyer) {
            budgetLoyer.value = appData.budgets.Loyer;
        }
        
        const budgetNourriture = document.getElementById('budget-Nourriture');
        if (budgetNourriture) {
            budgetNourriture.value = appData.budgets.Nourriture;
        }
        
        const budgetTransport = document.getElementById('budget-Transport');
        if (budgetTransport) {
            budgetTransport.value = appData.budgets.Transport;
        }
        
        const budgetLoisirs = document.getElementById('budget-Loisirs');
        if (budgetLoisirs) {
            budgetLoisirs.value = appData.budgets.Loisirs;
        }
        
        const budgetAutres = document.getElementById('budget-Autres');
        if (budgetAutres) {
            budgetAutres.value = appData.budgets.Autres;
        }
        
        // Mettre à jour le dashboard seulement si on est sur index.html
        if (typeof updateDashboard === 'function') {
            updateDashboard();
        }
        
    } catch (error) {
        console.error('❌ Erreur lors du chargement des données:', error);
    }
}

// NOUVELLE FONCTION : Obtenir le mois et l'année actuels
function getMoisAnneeActuels() {
    const maintenant = new Date();
    return {
        mois: maintenant.getMonth(),
        annee: maintenant.getFullYear()
    };
}

// NOUVELLE FONCTION : Calculer les dépenses DU MOIS EN COURS seulement
function calculerDepensesMoisEnCours() {
    const { mois, annee } = getMoisAnneeActuels();
    
    return appData.transactions
        .filter(t => {
            if (t.type !== 'expense') return false;
            
            const dateTransaction = new Date(t.date);
            return dateTransaction.getMonth() === mois && 
                   dateTransaction.getFullYear() === annee;
        })
        .reduce((sum, t) => sum + t.amount, 0);
}

// Calculer les totaux
function calculateTotals() {
    const totalBudget = Object.values(appData.budgets).reduce((sum, budget) => sum + budget, 0);
    
    const totalDepenses = calculerDepensesMoisEnCours();
    
    const reste = appData.salaire - totalDepenses;
    
    return {
        totalBudget,
        totalDepenses,
        reste
    };
}

// Mettre à jour l'affichage du dashboard (seulement sur index.html)
function updateDashboard() {
    // Vérifier si on est sur la page dashboard
    const salaireElement = document.getElementById('salaire');
    if (!salaireElement) {
        console.log('⚠️ Pas sur la page dashboard, skip updateDashboard');
        return;
    }
    
    const totals = calculateTotals();
    
    console.log('📊 Mise à jour dashboard :', {
        salaire: appData.salaire,
        depensesMois: totals.totalDepenses,
        reste: totals.reste
    });
    
    // Mettre à jour les cartes
    salaireElement.textContent = `${appData.salaire.toLocaleString()} DA`;
    document.getElementById('depenses').textContent = `${totals.totalDepenses.toLocaleString()} DA`;
    
    // Afficher le reste avec couleur selon le résultat
    const resteElement = document.getElementById('reste');
    resteElement.textContent = `${totals.reste.toLocaleString()} DA`;
    
    if (totals.reste >= 0) {
        resteElement.style.color = '#2d7d46';
        resteElement.innerHTML = `${totals.reste.toLocaleString()} DA <i class="fas fa-check-circle"></i>`;
    } else {
        resteElement.style.color = '#f72585';
        resteElement.innerHTML = `${totals.reste.toLocaleString()} DA <i class="fas fa-exclamation-triangle"></i>`;
    }
    
    document.getElementById('budgetPlanifie').textContent = `${totals.totalBudget.toLocaleString()} DA`;
    
    // Mettre à jour les transactions récentes
    updateRecentTransactions();
    
    // Mettre à jour les graphiques
    if (typeof updateCharts === 'function') {
        updateCharts();
    }
}

// Mettre à jour les transactions récentes
function updateRecentTransactions() {
    const container = document.getElementById('recent-transactions-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    const recentTransactions = [...appData.transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    recentTransactions.forEach(transaction => {
        const transactionItem = document.createElement('div');
        transactionItem.className = 'transaction-item';
        
        transactionItem.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-date">
                    ${formatDate(transaction.date)}
                </div>
                <div class="transaction-description">
                    ${transaction.description}
                </div>
                <div class="transaction-category" style="background-color: ${getCategoryColor(transaction.category)}20; color: ${getCategoryColor(transaction.category)}">
                    ${transaction.category}
                </div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === 'income' ? '+' : '-'}${transaction.amount.toLocaleString()} DA
            </div>
        `;
        
        container.appendChild(transactionItem);
    });
}

// Formater la date
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit'
        });
    } catch (error) {
        console.error('Erreur de formatage de date:', error);
        return dateString;
    }
}

// Obtenir la couleur d'une catégorie
function getCategoryColor(category) {
    const colors = {
        'Loyer': '#4361ee',
        'Nourriture': '#f72585',
        'Transport': '#4cc9f0',
        'Loisirs': '#f8961e',
        'Autres': '#7209b7',
        'Salaire': '#38b000'
    };
    
    return colors[category] || '#6c757d';
}