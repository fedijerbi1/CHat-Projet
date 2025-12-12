// Navigation Menu Toggle
function toggleMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
}

// Smooth Scroll to Planner
function scrollToPlanner() {
    document.getElementById('planner').scrollIntoView({ behavior: 'smooth' });
}

// Smooth Scroll to Top
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Back to Top Button Visibility
window.addEventListener('scroll', function() {
    const backToTopBtn = document.getElementById('backToTop');
    if (window.scrollY > 500) {
        backToTopBtn.classList.add('visible');
    } else {
        backToTopBtn.classList.remove('visible');
    }
    
    // Update active nav link
    updateActiveNavLink();
});

// Update Active Navigation Link
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// Show Toast Notification
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// Select Destination from Cards
function selectDestination(destination) {
    document.getElementById('destination').value = destination;
    scrollToPlanner();
    showToast(`✈️ Destination sélectionnée: ${destination}`);
}

// Calculate Days Between Dates
function calculateDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// Format Date to French
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
}

// Get Budget Category
function getBudgetCategory(budget, days) {
    const dailyBudget = budget / days;
    if (dailyBudget < 50) return 'Économique 💰';
    if (dailyBudget < 150) return 'Confortable 💰💰';
    if (dailyBudget < 300) return 'Luxe 💰💰💰';
    return 'Premium 💰💰💰💰';
}

// Get Accommodation Icon
function getAccommodationName(type) {
    const accommodations = {
        'hostel': '🏠 Auberge de jeunesse',
        'hotel': '🏨 Hôtel',
        'resort': '🌴 Resort',
        'airbnb': '🏡 Airbnb / Location'
    };
    return accommodations[type] || type;
}

// Generate Itinerary Suggestions
function generateItinerary(formData, days) {
    const suggestions = [];
    const interests = formData.interests;
    
    // Day-by-day suggestions based on interests
    for (let day = 1; day <= Math.min(days, 7); day++) {
        const activities = [];
        
        if (interests.includes('culture')) {
            activities.push('🏛️ Visite de musées et sites historiques');
        }
        if (interests.includes('nature')) {
            activities.push('🌲 Exploration de parcs naturels');
        }
        if (interests.includes('adventure')) {
            activities.push('🏔️ Activités d\'aventure et sports');
        }
        if (interests.includes('food')) {
            activities.push('🍽️ Découverte gastronomique locale');
        }
        if (interests.includes('shopping')) {
            activities.push('🛍️ Shopping et marchés locaux');
        }
        if (interests.includes('relaxation')) {
            activities.push('🧘 Moment de détente et spa');
        }
        
        // Add general activities
        if (day === 1) {
            activities.unshift('✈️ Arrivée et installation');
        } else if (day === days) {
            activities.push('🎒 Préparation du départ');
        }
        
        suggestions.push({
            day: day,
            activities: activities.length > 0 ? activities : ['🗺️ Exploration libre de la ville']
        });
    }
    
    return suggestions;
}

// Form Submission
document.getElementById('tripForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Gather form data
    const formData = {
        destination: document.getElementById('destination').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        travelers: document.getElementById('travelers').value,
        budget: parseInt(document.getElementById('budget').value),
        accommodation: document.querySelector('input[name="accommodation"]:checked')?.value,
        interests: Array.from(document.querySelectorAll('input[name="interests"]:checked')).map(cb => cb.value),
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value
    };
    
    // Validate
    if (!formData.accommodation) {
        showToast('⚠️ Veuillez sélectionner un type d\'hébergement');
        return;
    }
    
    if (formData.interests.length === 0) {
        showToast('⚠️ Veuillez sélectionner au moins un centre d\'intérêt');
        return;
    }
    
    // Validate dates
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (startDate < today) {
        showToast('⚠️ La date de départ ne peut pas être dans le passé');
        return;
    }
    
    if (endDate <= startDate) {
        showToast('⚠️ La date de retour doit être après la date de départ');
        return;
    }
    
    // Calculate trip details
    const days = calculateDays(formData.startDate, formData.endDate);
    const budgetCategory = getBudgetCategory(formData.budget, days);
    const itinerary = generateItinerary(formData, days);
    
    // Generate unique trip ID
    const tripId = 'TP-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    // Build summary HTML
    const summaryHTML = `
        <div class="trip-header">
            <div class="trip-destination">
                <h2>📍 ${formData.destination}</h2>
                <p class="trip-id">ID: ${tripId}</p>
            </div>
        </div>
        
        <div class="trip-details">
            <div class="summary-item">
                <span class="summary-label">👤 Voyageur(s)</span>
                <span class="summary-value">${formData.fullName}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">📧 Email</span>
                <span class="summary-value">${formData.email}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">👥 Nombre de personnes</span>
                <span class="summary-value">${formData.travelers}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">📅 Date de départ</span>
                <span class="summary-value">${formatDate(formData.startDate)}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">📅 Date de retour</span>
                <span class="summary-value">${formatDate(formData.endDate)}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">⏱️ Durée du séjour</span>
                <span class="summary-value">${days} jour${days > 1 ? 's' : ''}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">💰 Budget total</span>
                <span class="summary-value">${formData.budget.toLocaleString('fr-FR')} €</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">📊 Catégorie</span>
                <span class="summary-value">${budgetCategory}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">🏨 Hébergement</span>
                <span class="summary-value">${getAccommodationName(formData.accommodation)}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">🎯 Centres d'intérêt</span>
                <span class="summary-value">${formData.interests.map(i => {
                    const icons = {
                        'culture': '🏛️ Culture',
                        'nature': '🌲 Nature',
                        'adventure': '🏔️ Aventure',
                        'food': '🍽️ Gastronomie',
                        'shopping': '🛍️ Shopping',
                        'relaxation': '🧘 Détente'
                    };
                    return icons[i];
                }).join(', ')}</span>
            </div>
        </div>
        
        <div class="itinerary-section">
            <h3 style="margin: 30px 0 20px 0; color: var(--text); font-size: 1.2rem;">🗓️ Itinéraire Suggéré</h3>
            ${itinerary.map(day => `
                <div class="itinerary-day" style="background: var(--background); padding: 16px; border-radius: 12px; margin-bottom: 12px; border-left: 3px solid var(--primary);">
                    <div style="font-weight: 600; color: var(--primary); margin-bottom: 8px;">Jour ${day.day}</div>
                    <ul style="list-style: none; padding: 0;">
                        ${day.activities.map(activity => `<li style="padding: 4px 0; color: var(--text-secondary);">${activity}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
        
        <div class="budget-breakdown" style="margin-top: 30px; padding: 20px; background: var(--background); border-radius: 12px;">
            <h3 style="margin-bottom: 15px; color: var(--text);">💵 Estimation du Budget</h3>
            <div class="summary-item">
                <span class="summary-label">Budget journalier moyen</span>
                <span class="summary-value">${Math.round(formData.budget / days).toLocaleString('fr-FR')} € / jour</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Hébergement (estimé)</span>
                <span class="summary-value">${Math.round(formData.budget * 0.4).toLocaleString('fr-FR')} € (40%)</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Restauration (estimé)</span>
                <span class="summary-value">${Math.round(formData.budget * 0.3).toLocaleString('fr-FR')} € (30%)</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Activités & Loisirs (estimé)</span>
                <span class="summary-value">${Math.round(formData.budget * 0.2).toLocaleString('fr-FR')} € (20%)</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Divers (estimé)</span>
                <span class="summary-value">${Math.round(formData.budget * 0.1).toLocaleString('fr-FR')} € (10%)</span>
            </div>
        </div>
        
        <div style="margin-top: 30px; padding: 20px; background: var(--surface-light); border-radius: 12px; border-left: 3px solid var(--success);">
            <p style="color: var(--text-secondary); line-height: 1.6; margin: 0;">
                ✅ Votre itinéraire a été généré avec succès! Nous vous avons envoyé une copie par email à <strong>${formData.email}</strong>. 
                Vous pouvez télécharger ou partager votre itinéraire en utilisant les boutons ci-dessous.
            </p>
        </div>
    `;
    
    // Show summary
    document.getElementById('summaryContent').innerHTML = summaryHTML;
    document.getElementById('tripSummary').style.display = 'block';
    
    // Store trip data for download/share
    window.currentTrip = {
        ...formData,
        tripId: tripId,
        days: days,
        budgetCategory: budgetCategory,
        itinerary: itinerary
    };
    
    // Save to localStorage
    saveTripToStorage(window.currentTrip);
    
    // Scroll to summary
    document.getElementById('tripSummary').scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Show success notification
    showToast('🎉 Votre itinéraire a été créé avec succès!', 4000);
});

// Close Summary
function closeSummary() {
    document.getElementById('tripSummary').style.display = 'none';
    document.getElementById('tripForm').reset();
    showToast('📝 Prêt pour un nouveau voyage?');
}

// Save Trip to LocalStorage
function saveTripToStorage(trip) {
    const trips = JSON.parse(localStorage.getItem('travelPlannerTrips') || '[]');
    trips.push({
        ...trip,
        createdAt: new Date().toISOString()
    });
    localStorage.setItem('travelPlannerTrips', JSON.stringify(trips));
    console.log('Trip saved:', trip);
}

// Download Itinerary
function downloadItinerary() {
    if (!window.currentTrip) {
        showToast('⚠️ Aucun itinéraire à télécharger');
        return;
    }
    
    const trip = window.currentTrip;
    const days = trip.days;
    
    let itineraryText = `
╔════════════════════════════════════════════════════════╗
║           ITINÉRAIRE DE VOYAGE - TRAVELPLANNER        ║
╠════════════════════════════════════════════════════════╣
║                                                        ║
║  ID du Voyage: ${trip.tripId.padEnd(36)} ║
║  Destination: ${trip.destination.padEnd(37)} ║
║  Voyageur: ${trip.fullName.padEnd(40)} ║
║  Email: ${trip.email.padEnd(43)} ║
║                                                        ║
╠════════════════════════════════════════════════════════╣
║  DÉTAILS DU VOYAGE                                    ║
╠════════════════════════════════════════════════════════╣
║                                                        ║
║  📅 Départ: ${formatDate(trip.startDate).padEnd(38)} ║
║  📅 Retour: ${formatDate(trip.endDate).padEnd(38)} ║
║  ⏱️  Durée: ${days} jour${days > 1 ? 's' : ' '} ${''.padEnd(39 - days.toString().length)} ║
║  👥 Voyageurs: ${trip.travelers.padEnd(35)} ║
║  💰 Budget: ${trip.budget.toLocaleString('fr-FR')} €${''.padEnd(36 - trip.budget.toString().length)} ║
║  🏨 Hébergement: ${getAccommodationName(trip.accommodation).padEnd(30)} ║
║                                                        ║
╠════════════════════════════════════════════════════════╣
║  ITINÉRAIRE SUGGÉRÉ                                   ║
╠════════════════════════════════════════════════════════╣
║                                                        ║
`;

    trip.itinerary.forEach(day => {
        itineraryText += `║  Jour ${day.day}:${''.padEnd(44 - day.day.toString().length)}║\n`;
        day.activities.forEach(activity => {
            const activityLine = `   ${activity}`;
            itineraryText += `║  ${activityLine.substring(0, 51).padEnd(51)}║\n`;
        });
        itineraryText += `║${''.padEnd(55)}║\n`;
    });

    itineraryText += `╠════════════════════════════════════════════════════════╣
║  BUDGET ESTIMÉ                                        ║
╠════════════════════════════════════════════════════════╣
║                                                        ║
║  Budget journalier: ${Math.round(trip.budget / days).toLocaleString('fr-FR')} € / jour${''.padEnd(25 - Math.round(trip.budget / days).toString().length)}║
║  Hébergement (40%): ${Math.round(trip.budget * 0.4).toLocaleString('fr-FR')} €${''.padEnd(26 - Math.round(trip.budget * 0.4).toString().length)}║
║  Restauration (30%): ${Math.round(trip.budget * 0.3).toLocaleString('fr-FR')} €${''.padEnd(25 - Math.round(trip.budget * 0.3).toString().length)}║
║  Activités (20%): ${Math.round(trip.budget * 0.2).toLocaleString('fr-FR')} €${''.padEnd(28 - Math.round(trip.budget * 0.2).toString().length)}║
║  Divers (10%): ${Math.round(trip.budget * 0.1).toLocaleString('fr-FR')} €${''.padEnd(31 - Math.round(trip.budget * 0.1).toString().length)}║
║                                                        ║
╚════════════════════════════════════════════════════════╝

Généré par TravelPlanner - ${new Date().toLocaleDateString('fr-FR')}
Contact: contact@travelplanner.com | Tél: +33 1 23 45 67 89
    `.trim();
    
    // Create and download file
    const blob = new Blob([itineraryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Itineraire_${trip.destination.replace(/[^a-z0-9]/gi, '_')}_${trip.tripId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('📥 Itinéraire téléchargé avec succès!');
}

// Share Itinerary
function shareItinerary() {
    if (!window.currentTrip) {
        showToast('⚠️ Aucun itinéraire à partager');
        return;
    }
    
    const trip = window.currentTrip;
    const text = `🌍 Mon voyage à ${trip.destination}!\n\n📅 ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}\n⏱️ ${trip.days} jours\n💰 Budget: ${trip.budget.toLocaleString('fr-FR')} €\n\nPlanifié avec TravelPlanner ✈️`;
    
    // Try native share API
    if (navigator.share) {
        navigator.share({
            title: `Mon voyage à ${trip.destination}`,
            text: text,
            url: window.location.href
        }).then(() => {
            showToast('✅ Itinéraire partagé!');
        }).catch(() => {
            copyToClipboard(text);
        });
    } else {
        copyToClipboard(text);
    }
}

// Copy to Clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Itinéraire copié dans le presse-papiers!');
    }).catch(() => {
        showToast('⚠️ Impossible de copier le texte');
    });
}

// Newsletter Subscription
function subscribeNewsletter(event) {
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]').value;
    
    // Simulate subscription
    setTimeout(() => {
        showToast(`✅ Merci! Vous êtes inscrit avec ${email}`);
        event.target.reset();
    }, 500);
    
    // In a real app, send to server
    console.log('Newsletter subscription:', email);
}

// Set minimum date for date inputs (today)
document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').setAttribute('min', today);
    document.getElementById('endDate').setAttribute('min', today);
    
    // Update end date minimum when start date changes
    document.getElementById('startDate').addEventListener('change', function() {
        const startDate = this.value;
        document.getElementById('endDate').setAttribute('min', startDate);
    });
    
    console.log('TravelPlanner initialized!');
    console.log('Stored trips:', localStorage.getItem('travelPlannerTrips'));
});

// Admin Functions
window.viewAllTrips = function() {
    const trips = JSON.parse(localStorage.getItem('travelPlannerTrips') || '[]');
    console.table(trips);
    return trips;
};

window.clearAllTrips = function() {
    localStorage.removeItem('travelPlannerTrips');
    console.log('All trips cleared');
    showToast('🗑️ Tous les voyages ont été supprimés');
};

console.log('Available commands:');
console.log('- viewAllTrips() - View all saved trips');
console.log('- clearAllTrips() - Clear all saved trips');
