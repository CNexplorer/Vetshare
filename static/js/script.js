// Configurações
const API_URL = '/api/cases';
const form = document.getElementById('caseForm');
const list = document.getElementById('casesList');
const btnSubmit = document.getElementById('btnSubmit');
const cursorGlow = document.getElementById('cursorGlow');

// 1. Buscar Casos
async function fetchCases() {
    list.innerHTML = '<p class="loading-msg">Carregando casos...</p>';
    try {
        const response = await fetch(API_URL);
        const cases = await response.json();
        renderCases(cases);
    } catch (error) {
        console.error(error);
        list.innerHTML = '<p class="loading-msg" style="color:red">Erro ao conectar com o servidor.</p>';
    }
}

// 2. Renderizar Casos
function renderCases(cases) {
    list.innerHTML = '';
    if (cases.length === 0) {
        list.innerHTML = '<p class="empty-msg">Nenhum caso compartilhado ainda. Seja o primeiro!</p>';
        return;
    }

    cases.forEach((c, index) => {
        const item = document.createElement('div');
        item.className = 'case-item';
        
        // Define o atributo data-status para o CSS colorir a linha lateral
        item.setAttribute('data-status', c.success);
        
        // Atraso escalonado para o efeito cascata
        item.style.animationDelay = `${index * 0.1}s`;
        
        // Define a classe CSS da badge e o ícone
        let statusClass = 'status-pendente';
        let statusIcon = '⏳';
        if (c.success === 'Sucesso') {
            statusClass = 'status-sucesso';
            statusIcon = '✅';
        } else if (c.success === 'Insucesso') {
            statusClass = 'status-insucesso';
            statusIcon = '❌';
        }

        item.innerHTML = `
            <div class="case-header">
                <div style="display:flex; flex-direction:column; gap:4px;">
                    <span class="author-info">${escapeHtml(c.author)}</span>
                    <span class="species-tag">${escapeHtml(c.species)}</span>
                </div>
                <span class="status-badge ${statusClass}">${statusIcon} ${escapeHtml(c.success)}</span>
            </div>
            
            <div class="case-details">
                <div class="case-row">
                    <span class="case-label">Sintomas:</span>
                    <span>${escapeHtml(c.symptoms)}</span>
                </div>
                <div class="case-row">
                    <span class="case-label">Diagnóstico:</span>
                    <span>${escapeHtml(c.diagnosis)}</span>
                </div>
                <div class="case-row">
                    <span class="case-label">Tratamento:</span>
                    <span>${escapeHtml(c.treatment)}</span>
                </div>
            </div>
        `;
        list.appendChild(item);
    });
}

// 3. Enviar Novo Caso
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btnOriginalText = btnSubmit.innerText;
    btnSubmit.innerText = 'Publicando...';
    btnSubmit.disabled = true;

    const newCase = {
        author: document.getElementById('author').value,
        species: document.getElementById('species').value,
        symptoms: document.getElementById('symptoms').value,
        diagnosis: document.getElementById('diagnosis').value,
        treatment: document.getElementById('treatment').value,
        success: document.getElementById('success').value
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCase)
        });

        if (response.ok) {
            form.reset();
            fetchCases(); 
            alert('Caso publicado com sucesso! 🐾');
        } else {
            alert('Erro ao publicar caso.');
        }
    } catch (error) {
        console.error(error);
        alert('Erro de conexão.');
    } finally {
        btnSubmit.innerText = btnOriginalText;
        btnSubmit.disabled = false;
    }
});

// 4. Segurança
function escapeHtml(text) {
    if (!text) return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// 5. Vagalumes
function createFireflies() {
    const container = document.getElementById('fireflies');
    const count = 20; 
    for (let i = 0; i < count; i++) {
        const firefly = document.createElement('div');
        firefly.classList.add('firefly');
        const x = Math.random() * 100;
        const size = Math.random() * 7 + 5;
        const duration = Math.random() * 7 + 5;
        const delay = Math.random() * 5;
        firefly.style.left = `${x}vw`;
        firefly.style.width = `${size}px`;
        firefly.style.height = `${size}px`;
        firefly.style.animationDuration = `${duration}s`;
        firefly.style.animationDelay = `-${delay}s`; 
        container.appendChild(firefly);
    }
}

// 6. Efeitos Profissionais (Spotlight e Cursor)
document.addEventListener('DOMContentLoaded', () => {
    fetchCases();
    createFireflies();
    
    // Cursor Glow Global
    document.addEventListener('mousemove', (e) => {
        if (cursorGlow) {
            cursorGlow.style.left = e.clientX + 'px';
            cursorGlow.style.top = e.clientY + 'px';
        }
    });

    // Spotlight Interativo nos Cards
    document.addEventListener('mousemove', e => {
        const cards = document.getElementsByClassName('case-item');
        for(const card of cards) {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);
        }
    });
});