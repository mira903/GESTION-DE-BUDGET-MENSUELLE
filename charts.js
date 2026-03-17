// Graphiques
let pieChart = null;
let barChart = null;

// Initialiser l'application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Application Dashboard initialisée');
    loadData();
    initCharts();
    setupEventListeners();
});

// Configurer les écouteurs d'événements
function setupEventListeners() {
    document.getElementById('saveSalaireBtn').addEventListener('click', enregistrerSalaire);
    document.getElementById('saveBudgetsBtn').addEventListener('click', enregistrerBudgets);
}

// Enregistrer le salaire (VERSION CORRIGÉE)
function enregistrerSalaire() {
    const salaireInput = document.getElementById('salaireInput');
    const salaire = parseFloat(salaireInput.value);
    
    if (isNaN(salaire) || salaire < 0) {
        alert('Veuillez entrer un salaire valide');
        return;
    }
    
    appData.salaire = salaire;
    saveData();
    
    // Ajouter automatiquement une transaction "Salaire" pour le mois en cours
    const aujourdhui = new Date().toISOString().split('T')[0];
    const nomMois = new Date().toLocaleDateString('fr-FR', { month: 'long' });
    
    const transactionSalaire = {
        id: Date.now(), // ID unique basé sur le timestamp
        date: aujourdhui,
        description: `Salaire ${nomMois.charAt(0).toUpperCase() + nomMois.slice(1)}`,
        type: 'income',
        category: 'Salaire',
        amount: salaire
    };
    
    // Vérifier si un salaire de ce mois existe déjà
    const salaireExistantIndex = appData.transactions.findIndex(t => 
        t.category === 'Salaire' && 
        new Date(t.date).getMonth() === new Date().getMonth()
    );
    
    if (salaireExistantIndex !== -1) {
        // Mettre à jour le salaire existant
        appData.transactions[salaireExistantIndex].amount = salaire;
        appData.transactions[salaireExistantIndex].date = aujourdhui;
        console.log('🔄 Salaire du mois mis à jour');
    } else {
        // Ajouter un nouveau salaire
        appData.transactions.push(transactionSalaire);
        console.log('✅ Nouveau salaire ajouté');
    }
    
    saveData();
    updateDashboard();
    
    // Afficher une confirmation
    showNotification(`Salaire mensuel de ${salaire.toLocaleString()} DA enregistré !`, 'success');
}

// Enregistrer les budgets
function enregistrerBudgets() {
    const budgets = {
        Loyer: parseFloat(document.getElementById('budget-Loyer').value) || 0,
        Nourriture: parseFloat(document.getElementById('budget-Nourriture').value) || 0,
        Transport: parseFloat(document.getElementById('budget-Transport').value) || 0,
        Loisirs: parseFloat(document.getElementById('budget-Loisirs').value) || 0,
        Autres: parseFloat(document.getElementById('budget-Autres').value) || 0
    };
    
    appData.budgets = budgets;
    saveData();
    updateDashboard();
    
    showNotification('Budgets enregistrés avec succès !', 'success');
}

// Initialiser les graphiques
function initCharts() {
    // Détruire les anciens graphiques s'ils existent
    if (pieChart) {
        pieChart.destroy();
    }
    if (barChart) {
        barChart.destroy();
    }
    
    // Calculer les données pour les graphiques
    const categories = ['Loyer', 'Nourriture', 'Transport', 'Loisirs', 'Autres'];
    const depensesParCategorie = categories.map(category => {
        return appData.transactions
            .filter(t => t.type === 'expense' && t.category === category)
            .reduce((sum, t) => sum + t.amount, 0);
    });
    
    const budgetsParCategorie = categories.map(category => appData.budgets[category]);
    
    // Couleurs pour les graphiques
    const colors = categories.map(category => getCategoryColor(category));
    
    // Graphique camembert (Dépenses par catégorie)
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: categories,
            datasets: [{
                data: depensesParCategorie,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                            return `${label}: ${value.toLocaleString()} DA (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    // Graphique à barres (Planifié vs Réel)
    const barCtx = document.getElementById('barChart').getContext('2d');
    barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: categories,
            datasets: [
                {
                    label: 'Budget Planifié',
                    data: budgetsParCategorie,
                    backgroundColor: colors.map(color => color + '80'),
                    borderColor: colors,
                    borderWidth: 1
                },
                {
                    label: 'Dépenses Réelles',
                    data: depensesParCategorie,
                    backgroundColor: colors,
                    borderColor: colors.map(color => color + 'CC'),
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value.toLocaleString() + ' DA';
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y.toLocaleString()} DA`;
                        }
                    }
                }
            }
        }
    });
}

// Mettre à jour les graphiques
function updateCharts() {
    if (pieChart && barChart) {
        // Calculer les nouvelles données
        const categories = ['Loyer', 'Nourriture', 'Transport', 'Loisirs', 'Autres'];
        const depensesParCategorie = categories.map(category => {
            return appData.transactions
                .filter(t => t.type === 'expense' && t.category === category)
                .reduce((sum, t) => sum + t.amount, 0);
        });
        
        const budgetsParCategorie = categories.map(category => appData.budgets[category]);
        
        // Mettre à jour le camembert
        pieChart.data.datasets[0].data = depensesParCategorie;
        pieChart.update();
        
        // Mettre à jour le graphique à barres
        barChart.data.datasets[0].data = budgetsParCategorie;
        barChart.data.datasets[1].data = depensesParCategorie;
        barChart.update();
    } else {
        initCharts();
    }
}

// Afficher une notification
function showNotification(message, type = 'info') {
    // Créer l'élément de notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Ajouter au body
    document.body.appendChild(notification);
    
    // Styles pour la notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#2d7d46' : '#4361ee'};
        color: white;
        border-radius: var(--border-radius);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 9999;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease;
    `;
    
    // Animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
            style.remove();
        }, 300);
    }, 3000);
}