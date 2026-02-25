let chatStep = 0;
let employeeData = {
    name: '',
    badge: '',
    isAdmin: false
};

let systemData = {
    employees: [
        { name: 'João Silva', badge: '001001', type: 'funcionario', absences: 0, notifications: [] },
        { name: 'Maria Santos', badge: '001002', type: 'funcionario', absences: 1, notifications: [] },
        { name: 'Guilherme', badge: '113032', type: 'admin', absences: 0, notifications: [] }
    ],
    messages: [],
    medicalDays: [],
    currentWeekDays: [],
    nextWeekDays: [],
    settings: {
        autoPlayAudio: true
    }
};

function saveData() {
    localStorage.setItem('hipperSystemData', JSON.stringify(systemData));
}

function loadData() {
    const savedData = localStorage.getItem('hipperSystemData');
    if (savedData) {
        const parsed = JSON.parse(savedData);
        systemData.employees = parsed.employees || systemData.employees;
        systemData.messages = parsed.messages || [];
        systemData.medicalDays = parsed.medicalDays || [];
        systemData.settings = parsed.settings || systemData.settings;
    }
}

loadData();

const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const sendBtn = document.getElementById('send-btn');

const loginSection = document.getElementById('login-section');
const menuSection = document.getElementById('menu-section');
const atestadoSection = document.getElementById('atestado-section');
const beneficiosSection = document.getElementById('beneficios-section');
const duvidasSection = document.getElementById('duvidas-section');
const adminSection = document.getElementById('admin-section');

function addMessage(text, isBot = true) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isBot ? 'bot-message' : 'user-message'}`;
    
    if (isBot) {
        const avatar = document.createElement('img');
        avatar.src = 'assistant.png';
        avatar.alt = 'Bot';
        avatar.className = 'message-avatar';
        messageDiv.appendChild(avatar);
    }
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    
    const p = document.createElement('p');
    p.textContent = text;
    bubble.appendChild(p);
    
    messageDiv.appendChild(bubble);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function processInput() {
    const input = chatInput.value.trim();
    
    if (!input) return;
    
    addMessage(input, false);
    chatInput.value = '';
    
    setTimeout(() => {
        if (chatStep === 0) {
            employeeData.name = input;
            addMessage('Obrigado! Agora, por favor, informe o número do seu crachá:');
            chatStep = 1;
        } else if (chatStep === 1) {
            const badgeNumber = input.replace(/\D/g, '');
            
            if (badgeNumber.length < 3) {
                addMessage('Por favor, informe um número de crachá válido:');
                return;
            }
            
            employeeData.badge = badgeNumber;
            
            const employee = systemData.employees.find(e => e.badge === badgeNumber);
            
            if (!employee) {
                addMessage('❌ Dados não encontrados ou incorretos. Por favor, tente novamente.');
                chatStep = 0;
                employeeData.name = '';
                employeeData.badge = '';
                
                setTimeout(() => {
                    addMessage('Por favor, informe seu primeiro nome:');
                }, 1000);
                return;
            }
            
            const firstNameInput = employeeData.name.toLowerCase().trim();
            const firstNameSystem = employee.name.split(' ')[0].toLowerCase().trim();
            
            if (firstNameInput !== firstNameSystem) {
                addMessage('❌ Nome e crachá não correspondem. Verifique seus dados e tente novamente.');
                chatStep = 0;
                employeeData.name = '';
                employeeData.badge = '';
                
                setTimeout(() => {
                    addMessage('Por favor, informe seu primeiro nome novamente:');
                }, 1000);
                return;
            }
            
            employeeData.name = employee.name;
            
            if (employee.type === 'admin') {
                employeeData.isAdmin = true;
                addMessage(`✓ Autenticação bem-sucedida! Bem-vindo ao painel administrativo, ${employee.name}!`);
                setTimeout(() => showAdminPanel(), 1500);
            } else {
                addMessage(`✓ Autenticação bem-sucedida! Bem-vindo, ${employee.name}!`);
                setTimeout(() => {
                    showMenu();
                    checkNotifications();
                }, 1500);
            }
        }
    }, 500);
}

function showMenu() {
    loginSection.classList.remove('active');
    menuSection.classList.add('active');
    
    document.getElementById('employee-name').textContent = employeeData.name;
    document.getElementById('employee-badge').textContent = employeeData.badge.padStart(6, '0');
}

function checkNotifications() {
    const employee = systemData.employees.find(e => e.badge === employeeData.badge);
    if (employee && employee.notifications) {
        const unreadCount = employee.notifications.filter(n => !n.read).length;
        const badge = document.getElementById('notification-badge');
        
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

function showNotifications() {
    menuSection.classList.remove('active');
    document.getElementById('notifications-section').classList.add('active');
    
    const employee = systemData.employees.find(e => e.badge === employeeData.badge);
    const container = document.getElementById('notifications-container');
    container.innerHTML = '';
    
    if (!employee || !employee.notifications || employee.notifications.length === 0) {
        container.innerHTML = '<p class="no-notifications">Você não tem notificações no momento.</p>';
        return;
    }
    
    employee.notifications.reverse().forEach((notif, index) => {
        const notifCard = document.createElement('div');
        notifCard.className = `notification-card ${notif.type} ${notif.read ? 'read' : 'unread'}`;
        
        notifCard.innerHTML = `
            <div class="notification-icon">
                ${notif.type === 'atestado_aprovado' ? '✅' : '❌'}
            </div>
            <div class="notification-content">
                <h4>${notif.title}</h4>
                <p>${notif.message.replace(/\n/g, '<br>')}</p>
                <span class="notification-date">${notif.date}</span>
            </div>
        `;
        
        notifCard.addEventListener('click', () => {
            notif.read = true;
            notifCard.classList.remove('unread');
            notifCard.classList.add('read');
            saveData();
            checkNotifications();
        });
        
        container.appendChild(notifCard);
    });
}

function logout() {
    employeeData = { name: '', badge: '', isAdmin: false };
    chatStep = 0;
    
    chatMessages.innerHTML = `
        <div class="message bot-message">
            <img src="assistant.png" alt="Bot" class="message-avatar">
            <div class="message-bubble">
                <p>Olá! Sou o Tony, seu assistente virtual. Por favor, informe seu primeiro nome:</p>
            </div>
        </div>
    `;
    
    chatInput.value = '';
    
    const sections = [menuSection, atestadoSection, beneficiosSection, duvidasSection, adminSection, document.getElementById('notifications-section')];
    sections.forEach(section => section.classList.remove('active'));
    loginSection.classList.add('active');
}

sendBtn.addEventListener('click', processInput);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') processInput();
});

document.getElementById('logout-btn').addEventListener('click', logout);
document.getElementById('admin-logout').addEventListener('click', logout);

document.getElementById('notifications-option').addEventListener('click', showNotifications);

document.getElementById('back-notifications').addEventListener('click', () => {
    document.getElementById('notifications-section').classList.remove('active');
    menuSection.classList.add('active');
});

document.getElementById('atestado-option').addEventListener('click', () => {
    menuSection.classList.remove('active');
    atestadoSection.classList.add('active');
});

document.getElementById('back-atestado').addEventListener('click', () => {
    atestadoSection.classList.remove('active');
    menuSection.classList.add('active');
    document.getElementById('atestado-form').reset();
    document.getElementById('atestado-response').classList.add('hidden');
});

document.getElementById('arquivo-atestado').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('file-name').textContent = file.name;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            const fileData = event.target.result;
            window.currentAtestadoFile = {
                name: file.name,
                data: fileData,
                type: file.type
            };
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('atestado-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const motivo = document.getElementById('motivo-ausencia').value;
    const dataInicio = document.getElementById('data-inicio').value;
    const dataFim = document.getElementById('data-fim').value;
    const arquivo = document.getElementById('arquivo-atestado').files[0];
    
    const message = {
        type: 'atestado',
        employee: employeeData.name,
        badge: employeeData.badge,
        motivo,
        dataInicio,
        dataFim,
        arquivo: arquivo.name,
        arquivoData: window.currentAtestadoFile ? window.currentAtestadoFile.data : null,
        arquivoType: window.currentAtestadoFile ? window.currentAtestadoFile.type : null,
        status: 'pendente',
        date: new Date().toLocaleString('pt-BR')
    };
    
    systemData.messages.push(message);
    saveData();
    
    document.getElementById('atestado-message').innerHTML = `
        Seu atestado foi enviado e está <strong>aguardando análise</strong>. Você receberá uma notificação quando for aprovado ou rejeitado.
    `;
    
    document.getElementById('atestado-response').classList.remove('hidden');
    document.getElementById('atestado-form').reset();
    document.getElementById('file-name').textContent = 'Clique para anexar foto do atestado';
    
    console.log('Atestado enviado:', message);
});

function getProximosDiasDisponiveis() {
    if (systemData.medicalDays && systemData.medicalDays.length > 0) {
        return systemData.medicalDays;
    }
    
    const hoje = new Date();
    const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const proximosDias = [];
    
    for (let i = 1; i <= 7; i++) {
        const dia = new Date(hoje);
        dia.setDate(hoje.getDate() + i);
        if (dia.getDay() >= 1 && dia.getDay() <= 5) {
            proximosDias.push(`${diasSemana[dia.getDay()]} (${dia.getDate()}/${dia.getMonth() + 1})`);
            if (proximosDias.length === 2) break;
        }
    }
    
    return proximosDias;
}

document.getElementById('beneficios-option').addEventListener('click', () => {
    menuSection.classList.remove('active');
    beneficiosSection.classList.add('active');
});

document.getElementById('back-beneficios').addEventListener('click', () => {
    beneficiosSection.classList.remove('active');
    menuSection.classList.add('active');
    document.getElementById('beneficio-details').classList.add('hidden');
    document.querySelector('.beneficios-cards').style.display = 'grid';
});

document.getElementById('cartao-bee-card').addEventListener('click', () => {
    showBeneficioStatus('bee');
});

document.getElementById('producao-card').addEventListener('click', () => {
    showBeneficioStatus('producao');
});

function showBeneficioStatus(tipo) {
    document.querySelector('.beneficios-cards').style.display = 'none';
    document.getElementById('beneficio-details').classList.remove('hidden');
    
    const employee = systemData.employees.find(e => e.badge === employeeData.badge) || { absences: 0 };
    const faltas = employee.absences || 0;
    
    const statusDiv = document.getElementById('beneficio-status');
    
    if (tipo === 'bee') {
        if (faltas >= 1) {
            statusDiv.innerHTML = `
                <p><strong>⚠️ Atenção!</strong></p>
                <p style="color: #e74c3c; font-weight: 600;">Você possui ${faltas} falta(s) registrada(s).</p>
                <p>Você <strong>NÃO receberá</strong> o benefício do Cartão Bee no próximo mês.</p>
                <p style="font-size: 12px; margin-top: 10px;">Os cálculos são feitos todo dia 26 para pagamento no quinto dia útil.</p>
            `;
        } else {
            statusDiv.innerHTML = `
                <p><strong>✓ Tudo certo!</strong></p>
                <p style="color: #4caf50; font-weight: 600;">Você não possui faltas registradas.</p>
                <p>Você <strong>receberá</strong> o benefício do Cartão Bee normalmente no próximo mês.</p>
            `;
        }
    } else {
        if (faltas >= 2) {
            statusDiv.innerHTML = `
                <p><strong>⚠️ Atenção!</strong></p>
                <p style="color: #e74c3c; font-weight: 600;">Você possui ${faltas} falta(s) registrada(s).</p>
                <p>Você <strong>NÃO receberá</strong> o benefício de Produção no próximo mês.</p>
                <p style="font-size: 12px; margin-top: 10px;">Os cálculos são feitos todo dia 26 para pagamento no quinto dia útil.</p>
            `;
        } else {
            statusDiv.innerHTML = `
                <p><strong>✓ Tudo certo!</strong></p>
                <p style="color: #4caf50; font-weight: 600;">Você possui ${faltas} falta(s) registrada(s).</p>
                <p>Você <strong>receberá</strong> o benefício de Produção normalmente no próximo mês.</p>
            `;
        }
    }
}

document.getElementById('voltar-beneficios').addEventListener('click', () => {
    document.getElementById('beneficio-details').classList.add('hidden');
    document.querySelector('.beneficios-cards').style.display = 'grid';
});

document.getElementById('duvidas-option').addEventListener('click', () => {
    menuSection.classList.remove('active');
    duvidasSection.classList.add('active');
});

document.getElementById('back-duvidas').addEventListener('click', () => {
    duvidasSection.classList.remove('active');
    menuSection.classList.add('active');
    document.getElementById('duvidas-form').reset();
    document.getElementById('duvida-response').classList.add('hidden');
});

document.getElementById('duvidas-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email-funcionario').value;
    const assunto = document.getElementById('assunto-duvida').value;
    const mensagem = document.getElementById('mensagem-duvida').value;
    
    const message = {
        type: 'duvida',
        employee: employeeData.name,
        badge: employeeData.badge,
        email,
        assunto,
        mensagem,
        date: new Date().toLocaleString('pt-BR')
    };
    
    systemData.messages.push(message);
    saveData();
    
    document.getElementById('duvida-response').classList.remove('hidden');
    document.getElementById('duvidas-form').reset();
    
    console.log('Dúvida enviada:', message);
});

function showAdminPanel() {
    loginSection.classList.remove('active');
    adminSection.classList.add('active');
    
    document.getElementById('admin-name').textContent = `Administrador: ${employeeData.name}`;
    
    updateAdminStats();
    loadMessages();
    loadFuncionarios();
    generateWeekDays();
    loadSettings();
    
    if (systemData.settings.autoPlayAudio) {
        setTimeout(() => {
            playGreeting();
        }, 500);
    }
}

function updateAdminStats() {
    const totalMessages = systemData.messages.length;
    const atestados = systemData.messages.filter(m => m.type === 'atestado').length;
    const duvidas = systemData.messages.filter(m => m.type === 'duvida').length;
    
    document.getElementById('total-messages').textContent = totalMessages;
    document.getElementById('atestado-count').textContent = atestados;
    document.getElementById('duvidas-count').textContent = duvidas;
}

document.getElementById('play-audio').addEventListener('click', () => {
    playGreeting();
});

async function playGreeting() {
    const agora = new Date();
    const hora = agora.getHours();
    const clima = await getClima();
    
    const totalMessages = systemData.messages.length;
    const atestados = systemData.messages.filter(m => m.type === 'atestado').length;
    const duvidas = systemData.messages.filter(m => m.type === 'duvida').length;
    
    let saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
    
    const texto = `${saudacao}, ${employeeData.name}. 
        Hoje é ${agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}. 
        ${clima}
        Você tem ${totalMessages} mensagens hoje, sendo ${atestados} atestados e ${duvidas} dúvidas.`;
    
    speak(texto);
}

async function getClima() {
    try {
        const response = await fetch('https://wttr.in/?format=j1');
        const data = await response.json();
        const temp = data.current_condition[0].temp_C;
        const desc = data.current_condition[0].lang_pt[0].value;
        return `O clima está ${desc.toLowerCase()} com ${temp} graus.`;
    } catch (error) {
        return 'O clima está agradável.';
    }
}

function speak(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.rate = 1;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
    } else {
        alert(text);
    }
}

const tabBtns = document.querySelectorAll('.tab-btn');
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const tab = btn.dataset.tab;
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`tab-${tab}`).classList.add('active');
    });
});

const filterBtns = document.querySelectorAll('.filter-btn');
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filter = btn.dataset.filter;
        loadMessages(filter);
    });
});

function loadMessages(filter = 'todas') {
    const messagesList = document.getElementById('messages-list');
    messagesList.innerHTML = '';
    
    let messages = systemData.messages;
    
    if (filter !== 'todas') {
        const typeMap = {
            'atestados': 'atestado',
            'duvidas': 'duvida'
        };
        messages = messages.filter(m => m.type === typeMap[filter]);
    }
    
    if (messages.length === 0) {
        messagesList.innerHTML = '<p style="text-align: center; color: #999;">Nenhuma mensagem encontrada.</p>';
        return;
    }
    
    messages.forEach((msg, index) => {
        const realIndex = systemData.messages.indexOf(msg);
        const item = document.createElement('div');
        item.className = `message-item ${msg.type}`;
        item.style.cursor = 'pointer';
        item.onclick = () => abrirMensagem(index, filter);
        
        let content = '';
        if (msg.type === 'atestado') {
            content = `
                <div class="message-header">
                    <span class="message-title">📄 Atestado - ${msg.employee} (Nº ${msg.badge})</span>
                    <span class="message-date">${msg.date}</span>
                </div>
                <div class="message-body">
                    <p><strong>Motivo:</strong> ${msg.motivo}</p>
                    <p><strong>Período:</strong> ${new Date(msg.dataInicio).toLocaleDateString('pt-BR')} até ${new Date(msg.dataFim).toLocaleDateString('pt-BR')}</p>
                </div>
                <div class="message-footer-hint">Clique para ver detalhes →</div>
            `;
        } else if (msg.type === 'duvida') {
            content = `
                <div class="message-header">
                    <span class="message-title">❓ Dúvida - ${msg.employee} (Nº ${msg.badge})</span>
                    <span class="message-date">${msg.date}</span>
                </div>
                <div class="message-body">
                    <p><strong>Assunto:</strong> ${msg.assunto}</p>
                    <p class="message-preview">${msg.mensagem.substring(0, 80)}${msg.mensagem.length > 80 ? '...' : ''}</p>
                </div>
                <div class="message-footer-hint">Clique para ver detalhes →</div>
            `;
        }
        
        item.innerHTML = content;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-msg-btn';
        deleteBtn.title = 'Apagar mensagem';
        deleteBtn.textContent = '🗑️';
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            apagarMensagem(realIndex);
        };
        item.appendChild(deleteBtn);

        messagesList.appendChild(item);
    });
}

function abrirMensagem(index, filter) {
    let messages = systemData.messages;
    
    if (filter !== 'todas') {
        const typeMap = {
            'atestados': 'atestado',
            'duvidas': 'duvida'
        };
        messages = messages.filter(m => m.type === typeMap[filter]);
    }
    
    const msg = messages[index];
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'message-modal';
    
    let modalContent = '';
    
    if (msg.type === 'atestado') {
        const dataInicio = new Date(msg.dataInicio).toLocaleDateString('pt-BR', { 
            day: '2-digit', 
            month: 'long', 
            year: 'numeric' 
        });
        const dataFim = new Date(msg.dataFim).toLocaleDateString('pt-BR', { 
            day: '2-digit', 
            month: 'long', 
            year: 'numeric' 
        });
        
        modalContent = `
            <div class="modal-content message-modal-content">
                <div class="modal-header atestado-header">
                    <h3>📄 Atestado Médico</h3>
                    <button class="close-modal" onclick="fecharModalMensagem()">✕</button>
                </div>
                
                <div class="modal-body">
                    <div class="info-section">
                        <h4>Informações do Funcionário</h4>
                        <p><strong>Nome:</strong> ${msg.employee}</p>
                        <p><strong>Crachá:</strong> ${msg.badge}</p>
                        <p><strong>Data de Envio:</strong> ${msg.date}</p>
                    </div>
                    
                    <div class="info-section">
                        <h4>Detalhes do Atestado</h4>
                        <p><strong>Motivo:</strong> <span class="badge-tag">${msg.motivo}</span></p>
                        <p><strong>Período de Afastamento:</strong></p>
                        <p class="period-info">📅 De: ${dataInicio}</p>
                        <p class="period-info">📅 Até: ${dataFim}</p>
                    </div>
                    
                    <div class="info-section">
                        <h4>Arquivo Anexado</h4>
                        <div class="file-attachment" onclick="visualizarAtestado(${systemData.messages.findIndex(m => m === msg)})">
                            <span class="file-icon">📎</span>
                            <span class="file-name">${msg.arquivo}</span>
                            <span class="view-hint">👁️ Clique para visualizar</span>
                        </div>
                        ${msg.arquivoData ? `
                            <div class="atestado-preview">
                                ${msg.arquivoType && msg.arquivoType.startsWith('image/') 
                                    ? `<img src="${msg.arquivoData}" alt="Atestado" class="atestado-image" onclick="ampliarImagem('${msg.arquivoData}')" />`
                                    : `<div class="pdf-preview">
                                        <p>📄 Arquivo PDF</p>
                                        <button class="view-pdf-btn" onclick="abrirPDF('${msg.arquivoData}')">Abrir PDF</button>
                                       </div>`
                                }
                            </div>
                        ` : '<p class="no-file">Arquivo não disponível para visualização</p>'}
                    </div>
                    
                    <div class="action-buttons">
                        <button class="approve-btn" onclick="aprovarAtestado(${index})">✓ Aprovar</button>
                        <button class="reject-btn" onclick="rejeitarAtestado(${index})">✕ Rejeitar</button>
                    </div>
                </div>
            </div>
        `;
    } else if (msg.type === 'duvida') {
        modalContent = `
            <div class="modal-content message-modal-content">
                <div class="modal-header duvida-header">
                    <h3>❓ Dúvida do Funcionário</h3>
                    <button class="close-modal" onclick="fecharModalMensagem()">✕</button>
                </div>
                
                <div class="modal-body">
                    <div class="info-section">
                        <h4>Informações do Funcionário</h4>
                        <p><strong>Nome:</strong> ${msg.employee}</p>
                        <p><strong>Crachá:</strong> ${msg.badge}</p>
                        <p><strong>Data de Envio:</strong> ${msg.date}</p>
                        <p><strong>Email para Resposta:</strong> <a href="mailto:${msg.email}">${msg.email}</a></p>
                    </div>
                    
                    <div class="info-section">
                        <h4>Assunto</h4>
                        <p class="assunto-text">${msg.assunto}</p>
                    </div>
                    
                    <div class="info-section">
                        <h4>Mensagem</h4>
                        <div class="mensagem-text">
                            ${msg.mensagem}
                        </div>
                    </div>
                    
                    <div class="action-buttons">
                        <button class="reply-btn" onclick="responderDuvida('${msg.email}', '${msg.assunto}')">✉️ Responder por Email</button>
                        <button class="mark-read-btn" onclick="marcarComoLida(${index})">✓ Marcar como Lida</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    modal.innerHTML = modalContent;
    document.body.appendChild(modal);
}

function fecharModalMensagem() {
    const modal = document.getElementById('message-modal');
    if (modal) {
        modal.remove();
    }
}

function aprovarAtestado(index) {
    if (confirm('Deseja aprovar este atestado?')) {
        const msg = systemData.messages[index];
        
        msg.status = 'aprovado';
        msg.statusDate = new Date().toLocaleString('pt-BR');
        
        const diasDisponiveis = getProximosDiasDisponiveis();
        const diasTexto = diasDisponiveis.length > 0
            ? diasDisponiveis.join(', ')
            : 'a ser informado pela empresa';
        
        const employee = systemData.employees.find(e => e.badge === msg.badge);
        if (employee) {
            if (!employee.notifications) employee.notifications = [];
            employee.notifications.push({
                type: 'atestado_aprovado',
                title: 'Atestado Aprovado ✓',
                message: `Seu atestado do período ${new Date(msg.dataInicio).toLocaleDateString('pt-BR')} até ${new Date(msg.dataFim).toLocaleDateString('pt-BR')} foi aprovado.\n\nApresente-se presencialmente no(s) dia(s): ${diasTexto} para a entrega do atestado físico.`,
                date: new Date().toLocaleString('pt-BR'),
                read: false
            });
        }
        
        saveData();
        updateAdminStats();
        loadMessages();
        
        alert('Atestado aprovado com sucesso! O funcionário será notificado.');
        fecharModalMensagem();
    }
}

function rejeitarAtestado(index) {
    const motivo = prompt('Informe o motivo da rejeição:');
    if (motivo) {
        const msg = systemData.messages[index];
        
        msg.status = 'rejeitado';
        msg.statusDate = new Date().toLocaleString('pt-BR');
        msg.motivoRejeicao = motivo;
        
        const employee = systemData.employees.find(e => e.badge === msg.badge);
        if (employee) {
            if (!employee.notifications) employee.notifications = [];
            employee.notifications.push({
                type: 'atestado_rejeitado',
                title: 'Atestado Rejeitado ✕',
                message: `Seu atestado do período ${new Date(msg.dataInicio).toLocaleDateString('pt-BR')} até ${new Date(msg.dataFim).toLocaleDateString('pt-BR')} foi rejeitado. Motivo: ${motivo}`,
                date: new Date().toLocaleString('pt-BR'),
                read: false
            });
        }
        
        saveData();
        updateAdminStats();
        loadMessages();
        
        alert('Atestado rejeitado. O funcionário será notificado.');
        fecharModalMensagem();
    }
}

function responderDuvida(email, assunto) {
    window.location.href = `mailto:${email}?subject=Re: ${encodeURIComponent(assunto)}`;
}

function marcarComoLida(index) {
    alert('Mensagem marcada como lida.');
    fecharModalMensagem();
}

function visualizarAtestado(index) {
    const msg = systemData.messages[index];
    if (msg.arquivoData) {
        if (msg.arquivoType && msg.arquivoType.startsWith('image/')) {
            ampliarImagem(msg.arquivoData);
        } else {
            abrirPDF(msg.arquivoData);
        }
    }
}

function ampliarImagem(imageData) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay image-viewer-modal';
    modal.id = 'image-viewer';
    
    modal.innerHTML = `
        <div class="image-viewer-content">
            <div class="image-viewer-header">
                <h3>📄 Visualizar Atestado</h3>
                <button class="close-modal" onclick="fecharImageViewer()">✕</button>
            </div>
            <div class="image-viewer-body">
                <img src="${imageData}" alt="Atestado" class="full-image" />
            </div>
            <div class="image-viewer-footer">
                <button class="download-btn" onclick="downloadImagem('${imageData}')">⬇️ Baixar</button>
                <button class="zoom-btn" onclick="toggleZoom(event)">🔍 Zoom</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            fecharImageViewer();
        }
    });
}

function fecharImageViewer() {
    const modal = document.getElementById('image-viewer');
    if (modal) {
        modal.remove();
    }
}

function toggleZoom(event) {
    const img = document.querySelector('.full-image');
    if (img) {
        img.classList.toggle('zoomed');
        event.target.textContent = img.classList.contains('zoomed') ? '🔍 Reduzir' : '🔍 Zoom';
    }
}

function downloadImagem(imageData) {
    const link = document.createElement('a');
    link.href = imageData;
    link.download = 'atestado_' + new Date().getTime() + '.jpg';
    link.click();
}

function abrirPDF(pdfData) {
    const newWindow = window.open();
    newWindow.document.write(`
        <html>
            <head>
                <title>Visualizar PDF - Atestado</title>
                <style>
                    body { margin: 0; padding: 0; }
                    iframe { width: 100%; height: 100vh; border: none; }
                </style>
            </head>
            <body>
                <iframe src="${pdfData}"></iframe>
            </body>
        </html>
    `);
}

document.getElementById('add-funcionario-btn').addEventListener('click', () => {
    document.getElementById('add-funcionario-form').classList.remove('hidden');
});

document.getElementById('cancel-funcionario').addEventListener('click', () => {
    document.getElementById('add-funcionario-form').classList.add('hidden');
    document.getElementById('novo-nome').value = '';
    document.getElementById('novo-cracha').value = '';
});

document.getElementById('save-funcionario').addEventListener('click', () => {
    const nome = document.getElementById('novo-nome').value.trim();
    const cracha = document.getElementById('novo-cracha').value.trim();
    const tipo = document.getElementById('novo-tipo').value;
    
    if (!nome || !cracha) {
        alert('Por favor, preencha todos os campos.');
        return;
    }
    
    systemData.employees.push({
        name: nome,
        badge: cracha,
        type: tipo,
        absences: 0,
        notifications: []
    });
    
    saveData();
    
    document.getElementById('add-funcionario-form').classList.add('hidden');
    document.getElementById('novo-nome').value = '';
    document.getElementById('novo-cracha').value = '';
    
    loadFuncionarios();
});

let currentSearchTerm = '';

function loadFuncionarios(searchTerm = '') {
    const list = document.getElementById('funcionarios-list');
    list.innerHTML = '';
    
    currentSearchTerm = searchTerm.toLowerCase();
    
    let filteredEmployees = systemData.employees;
    
    if (currentSearchTerm) {
        filteredEmployees = systemData.employees.filter(emp => {
            const nameMatch = emp.name.toLowerCase().includes(currentSearchTerm);
            const badgeMatch = emp.badge.includes(currentSearchTerm);
            return nameMatch || badgeMatch;
        });
    }
    
    if (filteredEmployees.length === 0) {
        list.innerHTML = '<p class="no-results">Nenhum funcionário encontrado.</p>';
        return;
    }
    
    filteredEmployees.forEach((emp) => {
        const realIndex = systemData.employees.indexOf(emp);
        const item = document.createElement('div');
        item.className = 'funcionario-item';
        
        const nameHighlighted = highlightText(emp.name, currentSearchTerm);
        const badgeHighlighted = highlightText(emp.badge, currentSearchTerm);
        
        item.innerHTML = `
            <div class="funcionario-info">
                <h4>${nameHighlighted}</h4>
                <p>Crachá: ${badgeHighlighted} | Faltas: <span class="faltas-count">${emp.absences}</span></p>
            </div>
            <div class="funcionario-actions">
                ${emp.type === 'admin' ? '<span class="admin-badge">ADMIN</span>' : ''}
                <button class="action-btn edit-btn" onclick="editarFaltas(${realIndex})">✏️ Editar Faltas</button>
            </div>
        `;
        
        list.appendChild(item);
    });
}

function highlightText(text, search) {
    if (!search) return text;
    
    const regex = new RegExp(`(${search})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

document.getElementById('search-funcionario').addEventListener('input', (e) => {
    const searchTerm = e.target.value;
    const clearBtn = document.getElementById('clear-search');
    
    if (searchTerm) {
        clearBtn.classList.remove('hidden');
    } else {
        clearBtn.classList.add('hidden');
    }
    
    loadFuncionarios(searchTerm);
});

document.getElementById('clear-search').addEventListener('click', () => {
    document.getElementById('search-funcionario').value = '';
    document.getElementById('clear-search').classList.add('hidden');
    loadFuncionarios();
});

function editarFaltas(index) {
    const emp = systemData.employees[index];
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'edit-modal';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Editar Faltas - ${emp.name}</h3>
                <button class="close-modal" onclick="fecharModal()">✕</button>
            </div>
            
            <div class="modal-body">
                <p>Crachá: <strong>${emp.badge}</strong></p>
                <p>Faltas atuais: <strong id="current-absences">${emp.absences}</strong></p>
                
                <div class="faltas-controls">
                    <button class="control-btn decrease-btn" onclick="diminuirFalta(${index})">➖</button>
                    <span class="faltas-display" id="faltas-display">${emp.absences}</span>
                    <button class="control-btn increase-btn" onclick="aumentarFalta(${index})">➕</button>
                </div>
                
                <div class="quick-actions">
                    <button class="quick-btn" onclick="zerarFaltas(${index})">🔄 Zerar Faltas</button>
                </div>
            </div>
            
            <div class="modal-footer">
                <button class="save-btn" onclick="salvarFaltas(${index})">Salvar</button>
                <button class="cancel-btn" onclick="fecharModal()">Cancelar</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

let tempAbsences = 0;

function aumentarFalta(index) {
    const emp = systemData.employees[index];
    tempAbsences = parseInt(document.getElementById('faltas-display').textContent);
    tempAbsences++;
    document.getElementById('faltas-display').textContent = tempAbsences;
}

function diminuirFalta(index) {
    const emp = systemData.employees[index];
    tempAbsences = parseInt(document.getElementById('faltas-display').textContent);
    if (tempAbsences > 0) {
        tempAbsences--;
        document.getElementById('faltas-display').textContent = tempAbsences;
    }
}

function zerarFaltas(index) {
    tempAbsences = 0;
    document.getElementById('faltas-display').textContent = 0;
}

function salvarFaltas(index) {
    const novasFaltas = parseInt(document.getElementById('faltas-display').textContent);
    systemData.employees[index].absences = novasFaltas;
    
    saveData();
    
    fecharModal();
    loadFuncionarios();
    
    alert('Faltas atualizadas com sucesso!');
}

function fecharModal() {
    const modal = document.getElementById('edit-modal');
    if (modal) {
        modal.remove();
    }
}

function generateWeekDays() {
    const hoje = new Date();
    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    
    const currentWeek = document.getElementById('current-week');
    const nextWeek = document.getElementById('next-week');
    
    currentWeek.innerHTML = '';
    nextWeek.innerHTML = '';
    
    for (let i = 0; i < 7; i++) {
        const dia = new Date(hoje);
        dia.setDate(hoje.getDate() + i);
        
        const checkbox = createDayCheckbox(dia, diasSemana[dia.getDay()]);
        currentWeek.appendChild(checkbox);
    }
    
    for (let i = 7; i < 14; i++) {
        const dia = new Date(hoje);
        dia.setDate(hoje.getDate() + i);
        
        const checkbox = createDayCheckbox(dia, diasSemana[dia.getDay()]);
        nextWeek.appendChild(checkbox);
    }
}

function createDayCheckbox(date, dayName) {
    const label = document.createElement('label');
    label.className = 'day-checkbox';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = date.toLocaleDateString('pt-BR');
    
    if (systemData.medicalDays && systemData.medicalDays.includes(checkbox.value)) {
        checkbox.checked = true;
        label.classList.add('selected');
    }
    
    checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
            label.classList.add('selected');
            if (!systemData.medicalDays.includes(checkbox.value)) {
                systemData.medicalDays.push(checkbox.value);
            }
        } else {
            label.classList.remove('selected');
            systemData.medicalDays = systemData.medicalDays.filter(d => d !== checkbox.value);
        }
    });
    
    label.appendChild(checkbox);
    
    const text = document.createElement('div');
    text.innerHTML = `<strong>${dayName}</strong><br>${date.getDate()}/${date.getMonth() + 1}`;
    label.appendChild(text);
    
    return label;
}

document.getElementById('save-config').addEventListener('click', () => {
    saveData();
    alert('Configurações salvas com sucesso!');
    console.log('Configurações:', systemData.settings);
    console.log('Dias de atendimento médico:', systemData.medicalDays);
});

document.getElementById('reset-medical-days-btn').addEventListener('click', () => {
    if (confirm('Deseja limpar todos os dias do médico selecionados?')) {
        systemData.medicalDays = [];
        saveData();
        generateWeekDays();
        alert('Dias do médico resetados com sucesso!');
    }
});

function loadSettings() {
    const autoAudioToggle = document.getElementById('auto-audio-toggle');
    const toggleLabel = document.getElementById('toggle-label-text');
    
    autoAudioToggle.checked = systemData.settings.autoPlayAudio;
    toggleLabel.textContent = systemData.settings.autoPlayAudio 
        ? 'Áudio automático ativado' 
        : 'Áudio automático desativado';
    
    autoAudioToggle.addEventListener('change', () => {
        systemData.settings.autoPlayAudio = autoAudioToggle.checked;
        toggleLabel.textContent = autoAudioToggle.checked 
            ? 'Áudio automático ativado' 
            : 'Áudio automático desativado';
    });
}

function apagarMensagem(index) {
    if (confirm('Deseja apagar esta mensagem?')) {
        systemData.messages.splice(index, 1);
        saveData();
        updateAdminStats();
        const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'todas';
        loadMessages(activeFilter);
    }
}

document.getElementById('delete-all-btn').addEventListener('click', () => {
    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'todas';
    
    let confirmMsg = 'Deseja apagar TODAS as mensagens?';
    if (activeFilter === 'atestados') confirmMsg = 'Deseja apagar todos os atestados?';
    if (activeFilter === 'duvidas') confirmMsg = 'Deseja apagar todas as dúvidas?';
    
    if (confirm(confirmMsg)) {
        if (activeFilter === 'todas') {
            systemData.messages = [];
        } else {
            const typeMap = { 'atestados': 'atestado', 'duvidas': 'duvida' };
            systemData.messages = systemData.messages.filter(m => m.type !== typeMap[activeFilter]);
        }
        saveData();
        updateAdminStats();
        loadMessages(activeFilter);
    }
});

document.getElementById('reset-all-absences-btn').addEventListener('click', () => {
    if (confirm('Deseja zerar as faltas de TODOS os funcionários?')) {
        systemData.employees.forEach(emp => { emp.absences = 0; });
        saveData();
        loadFuncionarios();
        alert('Faltas de todos os funcionários zeradas com sucesso!');
    }
});

function checkAutoResetAbsences() {
    const hoje = new Date();
    const lastReset = systemData.lastAbsenceReset;
    
    if (hoje.getDate() === 5) {
        const mesAtual = `${hoje.getMonth()}-${hoje.getFullYear()}`;
        if (lastReset !== mesAtual) {
            const diaCorte = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 26);
            systemData.employees.forEach(emp => {
                emp.absences = 0;
            });
            systemData.lastAbsenceReset = mesAtual;
            saveData();
        }
    }
}

checkAutoResetAbsences();

chatInput.focus();
