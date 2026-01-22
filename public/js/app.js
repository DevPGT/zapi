// ==================== CONFIGURAÇÕES ====================
const API_BASE = 'http://localhost:3000/api';

// ==================== ESTADO GLOBAL ====================
const state = {
    currentPage: 'dashboard',
    comprovantes: [],
    usuarios: [],
    selectedFiles: []
};

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    loadDashboardData();
});

// ==================== EVENTOS ====================
function initializeEventListeners() {
    // Navegação
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(item.dataset.page);
        });
    });

    // Atualizar dados
    document.getElementById('btn-refresh').addEventListener('click', () => {
        loadDashboardData();
        showToast('Dados atualizados!', 'info');
    });

    // Upload
    setupUploadListeners();

    // Filtros
    document.getElementById('filter-usuario').addEventListener('input', filterComprovantes);
    document.getElementById('filter-status').addEventListener('change', filterComprovantes);

    // Relatórios
    document.getElementById('btn-gerar-relatorio').addEventListener('click', gerarRelatorio);
    document.getElementById('btn-enviar-whatsapp').addEventListener('click', enviarWhatsApp);

    // Modal
    document.querySelector('.modal-close').addEventListener('click', () => {
        closeModal();
    });
    document.getElementById('modal-detalhes').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modal-detalhes')) {
            closeModal();
        }
    });
}

// ==================== NAVEGAÇÃO ====================
function navigateTo(page) {
    // Atualizar nav ativo
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });

    // Mostrar página
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');

    // Atualizar título
    const titles = {
        'dashboard': 'Dashboard',
        'comprovantes': 'Comprovantes',
        'usuarios': 'Usuários',
        'upload': 'Upload Manual',
        'relatorios': 'Relatórios'
    };
    document.getElementById('page-title').textContent = titles[page] || 'Dashboard';

    state.currentPage = page;

    // Carregar dados da página
    switch(page) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'comprovantes':
            loadComprovantes();
            break;
        case 'usuarios':
            loadUsuarios();
            break;
    }
}

// ==================== DASHBOARD ====================
async function loadDashboardData() {
    try {
        const response = await fetch(`${API_BASE}/data/comprovantes?limit=100`);
        const data = await response.json();

        if (!data.success) throw new Error('Erro ao carregar dados');

        state.comprovantes = data.data;

        // Calcular estatísticas
        const stats = calculateStats(state.comprovantes);

        // Atualizar cards
        document.getElementById('stat-total-comprovantes').textContent = stats.total;
        document.getElementById('stat-total-valor').textContent = `R$ ${stats.valor.toFixed(2)}`;
        document.getElementById('stat-processados').textContent = stats.concluidos;
        document.getElementById('stat-erros').textContent = stats.erros;

        // Atualizar tabela de últimos
        updateRecentTable(state.comprovantes.slice(0, 10));
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro ao carregar dados', 'error');
    }
}

function calculateStats(comprovantes) {
    let total = 0;
    let valor = 0;
    let concluidos = 0;
    let erros = 0;

    comprovantes.forEach(comp => {
        total++;
        valor += comp.extractedData?.valor || 0;
        if (comp.status === 'concluído') concluidos++;
        if (comp.status === 'erro') erros++;
    });

    return { total, valor, concluidos, erros };
}

function updateRecentTable(comprovantes) {
    const tbody = document.getElementById('recent-comprovantes');
    
    if (comprovantes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Nenhum comprovante encontrado</td></tr>';
        return;
    }

    tbody.innerHTML = comprovantes.map(comp => `
        <tr>
            <td>${comp.fileName || 'N/A'}</td>
            <td>${comp.phoneNumber || 'N/A'}</td>
            <td>R$ ${(comp.extractedData?.valor || 0).toFixed(2)}</td>
            <td>${comp.extractedData?.data ? new Date(comp.extractedData.data).toLocaleDateString('pt-BR') : 'N/A'}</td>
            <td><span class="badge badge-${getStatusColor(comp.status)}">${comp.status}</span></td>
            <td>
                <button class="btn-secondary" style="padding: 6px 12px; font-size: 12px;" onclick="viewDetails('${comp._id}')">Ver</button>
            </td>
        </tr>
    `).join('');
}

// ==================== COMPROVANTES ====================
async function loadComprovantes() {
    try {
        const response = await fetch(`${API_BASE}/data/comprovantes`);
        const data = await response.json();

        if (!data.success) throw new Error('Erro ao carregar comprovantes');

        state.comprovantes = data.data;
        updateComprovantesTable(state.comprovantes);
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro ao carregar comprovantes', 'error');
    }
}

function updateComprovantesTable(comprovantes) {
    const tbody = document.getElementById('comprovantes-list');
    
    if (comprovantes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">Nenhum comprovante encontrado</td></tr>';
        return;
    }

    tbody.innerHTML = comprovantes.map(comp => `
        <tr>
            <td>${comp._id.substring(0, 8)}...</td>
            <td>${comp.fileName || 'N/A'}</td>
            <td>${comp.userName || comp.phoneNumber}</td>
            <td>R$ ${(comp.extractedData?.valor || 0).toFixed(2)}</td>
            <td>${comp.extractedData?.data ? new Date(comp.extractedData.data).toLocaleDateString('pt-BR') : 'N/A'}</td>
            <td>${comp.extractedData?.tipo || 'N/A'}</td>
            <td><span class="badge badge-${getStatusColor(comp.status)}">${comp.status}</span></td>
            <td>${comp.processedAt ? new Date(comp.processedAt).toLocaleDateString('pt-BR') : 'Pendente'}</td>
            <td>
                <button class="btn-secondary" style="padding: 6px 12px; font-size: 12px;" onclick="viewDetails('${comp._id}')">Ver</button>
                <button class="btn-danger" style="padding: 6px 12px; font-size: 12px;" onclick="deleteComprovante('${comp._id}')">Del</button>
            </td>
        </tr>
    `).join('');
}

function filterComprovantes() {
    const usuario = document.getElementById('filter-usuario').value.toLowerCase();
    const status = document.getElementById('filter-status').value;

    const filtrados = state.comprovantes.filter(comp => {
        const matchUsuario = !usuario || comp.phoneNumber.toLowerCase().includes(usuario) || 
                            (comp.userName && comp.userName.toLowerCase().includes(usuario));
        const matchStatus = !status || comp.status === status;
        return matchUsuario && matchStatus;
    });

    updateComprovantesTable(filtrados);
}

async function deleteComprovante(id) {
    if (!confirm('Deseja deletar este comprovante?')) return;

    try {
        const response = await fetch(`${API_BASE}/data/comprovantes/${id}`, {
            method: 'DELETE'
        });
        const data = await response.json();

        if (!data.success) throw new Error('Erro ao deletar');

        showToast('Comprovante deletado!', 'success');
        loadComprovantes();
    } catch (error) {
        showToast('Erro ao deletar comprovante', 'error');
    }
}

// ==================== USUÁRIOS ====================
async function loadUsuarios() {
    try {
        const response = await fetch(`${API_BASE}/data/comprovantes?limit=1000`);
        const data = await response.json();

        if (!data.success) throw new Error('Erro ao carregar usuários');

        // Agrupar por telefone
        const usuariosMap = {};
        data.data.forEach(comp => {
            const phone = comp.phoneNumber;
            if (!usuariosMap[phone]) {
                usuariosMap[phone] = {
                    phoneNumber: phone,
                    comprovantes: 0,
                    valor: 0,
                    lastUpdate: null
                };
            }
            usuariosMap[phone].comprovantes++;
            usuariosMap[phone].valor += comp.extractedData?.valor || 0;
            if (!usuariosMap[phone].lastUpdate || new Date(comp.updatedAt) > new Date(usuariosMap[phone].lastUpdate)) {
                usuariosMap[phone].lastUpdate = comp.updatedAt;
            }
        });

        state.usuarios = Object.values(usuariosMap);
        updateUsuariosTable(state.usuarios);
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro ao carregar usuários', 'error');
    }
}

function updateUsuariosTable(usuarios) {
    const tbody = document.getElementById('usuarios-list');
    
    if (usuarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">Nenhum usuário encontrado</td></tr>';
        return;
    }

    tbody.innerHTML = usuarios.map(user => `
        <tr>
            <td>${user.phoneNumber}</td>
            <td>${user.comprovantes}</td>
            <td>R$ ${user.valor.toFixed(2)}</td>
            <td>${user.lastUpdate ? new Date(user.lastUpdate).toLocaleDateString('pt-BR') : 'N/A'}</td>
            <td>
                <button class="btn-secondary" style="padding: 6px 12px; font-size: 12px;" onclick="viewUsuarioDetalhes('${user.phoneNumber}')">Ver Detalhes</button>
            </td>
        </tr>
    `).join('');
}

async function viewUsuarioDetalhes(phoneNumber) {
    try {
        const response = await fetch(`${API_BASE}/data/resumo/${phoneNumber}`);
        const data = await response.json();

        if (!data.success) throw new Error('Erro ao carregar detalhes');

        const { resumo } = data;
        const modalBody = document.getElementById('modal-body');

        let html = `<h3>Resumo - ${phoneNumber}</h3>
                   <p><strong>Total de Comprovantes:</strong> ${resumo.totalComprovantes}</p>
                   <p><strong>Valor Total:</strong> R$ ${resumo.totalValor.toFixed(2)}</p>`;

        if (resumo.dataRange.primeira) {
            html += `<p><strong>Período:</strong> ${new Date(resumo.dataRange.primeira).toLocaleDateString('pt-BR')} a ${new Date(resumo.dataRange.ultima).toLocaleDateString('pt-BR')}</p>`;
        }

        html += '<h4>Por Tipo:</h4><ul>';
        for (const [tipo, valor] of Object.entries(resumo.porTipo)) {
            html += `<li>${tipo}: R$ ${valor.toFixed(2)}</li>`;
        }
        html += '</ul>';

        html += '<h4>Por Banco:</h4><ul>';
        for (const [banco, valor] of Object.entries(resumo.porBanco)) {
            html += `<li>${banco}: R$ ${valor.toFixed(2)}</li>`;
        }
        html += '</ul>';

        modalBody.innerHTML = html;
        openModal();
    } catch (error) {
        showToast('Erro ao carregar detalhes', 'error');
    }
}

// ==================== UPLOAD ====================
function setupUploadListeners() {
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    const uploadForm = document.getElementById('upload-form');

    uploadZone.addEventListener('click', () => fileInput.click());

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--color-primary)';
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.style.borderColor = 'var(--color-border)';
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--color-border)';
        state.selectedFiles = Array.from(e.dataTransfer.files);
        updateFileList();
    });

    fileInput.addEventListener('change', (e) => {
        state.selectedFiles = Array.from(e.target.files);
        updateFileList();
    });

    uploadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processUpload();
    });
}

function updateFileList() {
    let html = '<ul style="text-align: left; margin-top: 10px;">';
    state.selectedFiles.forEach(file => {
        html += `<li>${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</li>`;
    });
    html += '</ul>';
    document.getElementById('upload-zone').innerHTML += html;
}

async function processUpload() {
    const phoneNumber = document.getElementById('upload-phone').value;
    const userName = document.getElementById('upload-name').value;

    if (!phoneNumber) {
        showToast('Informe o número de telefone', 'error');
        return;
    }

    if (state.selectedFiles.length === 0) {
        showToast('Selecione pelo menos um arquivo', 'error');
        return;
    }

    const progressDiv = document.getElementById('upload-progress');
    const progressFill = document.getElementById('progress-fill');
    progressDiv.style.display = 'block';

    for (let i = 0; i < state.selectedFiles.length; i++) {
        const file = state.selectedFiles[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('phoneNumber', phoneNumber);
        formData.append('userName', userName || 'Usuário Anônimo');

        try {
            const response = await fetch(`${API_BASE}/webhook/upload`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            
            if (!data.success) throw new Error(data.error);

            progressFill.style.width = `${((i + 1) / state.selectedFiles.length * 100)}%`;
        } catch (error) {
            showToast(`Erro ao processar ${file.name}: ${error.message}`, 'error');
        }
    }

    showToast('Todos os arquivos foram processados!', 'success');
    progressDiv.style.display = 'none';
    progressFill.style.width = '0%';
    state.selectedFiles = [];
    document.getElementById('upload-form').reset();
}

// ==================== RELATÓRIOS ====================
async function gerarRelatorio() {
    const phoneNumber = document.getElementById('relatorio-phone').value;
    const format = document.getElementById('relatorio-format').value;

    if (!phoneNumber) {
        showToast('Informe o número de telefone', 'error');
        return;
    }

    try {
        window.open(`${API_BASE}/report/${format}/${phoneNumber}`, '_blank');
        showToast('Relatório gerado com sucesso!', 'success');
    } catch (error) {
        showToast('Erro ao gerar relatório', 'error');
    }
}

async function enviarWhatsApp() {
    const phoneNumber = document.getElementById('whatsapp-phone').value;
    const format = document.getElementById('whatsapp-format').value;

    if (!phoneNumber) {
        showToast('Informe o número de telefone', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/report/enviar-whatsapp/${phoneNumber}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ format })
        });

        const data = await response.json();
        if (!data.success) throw new Error(data.error);

        showToast('Relatório enviado via WhatsApp!', 'success');
    } catch (error) {
        showToast('Erro ao enviar relatório', 'error');
    }
}

// ==================== DETALHES ====================
async function viewDetails(id) {
    try {
        const response = await fetch(`${API_BASE}/data/comprovantes/${id}`);
        const data = await response.json();

        if (!data.success) throw new Error('Erro ao carregar detalhes');

        const comp = data.data;
        const extractedData = comp.extractedData || {};

        let html = `
            <h3>${comp.fileName || 'Comprovante'}</h3>
            <p><strong>Usuário:</strong> ${comp.userName || comp.phoneNumber}</p>
            <p><strong>Status:</strong> <span class="badge badge-${getStatusColor(comp.status)}">${comp.status}</span></p>
            <p><strong>Processado em:</strong> ${comp.processedAt ? new Date(comp.processedAt).toLocaleDateString('pt-BR') : 'Pendente'}</p>
            
            <h4 style="margin-top: 20px;">Dados Extraídos:</h4>
            <table class="table">
                <tr><th>Campo</th><th>Valor</th></tr>
                <tr><td>Valor</td><td>R$ ${(extractedData.valor || 0).toFixed(2)}</td></tr>
                <tr><td>Data</td><td>${extractedData.data ? new Date(extractedData.data).toLocaleDateString('pt-BR') : 'N/A'}</td></tr>
                <tr><td>Tipo</td><td>${extractedData.tipo || 'N/A'}</td></tr>
                <tr><td>Banco</td><td>${extractedData.banco || 'N/A'}</td></tr>
                <tr><td>Conta</td><td>${extractedData.conta || 'N/A'}</td></tr>
                <tr><td>Descrição</td><td>${extractedData.descricao || 'N/A'}</td></tr>
                <tr><td>ID Comprovante</td><td>${extractedData.comprovante_id || 'N/A'}</td></tr>
            </table>
        `;

        if (extractedData.rawText) {
            html += `<h4 style="margin-top: 20px;">Texto Bruto (OCR):</h4>
                    <pre style="background: var(--color-light); padding: 12px; border-radius: 6px; overflow-x: auto;">${extractedData.rawText}</pre>`;
        }

        document.getElementById('modal-body').innerHTML = html;
        openModal();
    } catch (error) {
        showToast('Erro ao carregar detalhes', 'error');
    }
}

// ==================== MODAL ====================
function openModal() {
    document.getElementById('modal-detalhes').classList.add('active');
}

function closeModal() {
    document.getElementById('modal-detalhes').classList.remove('active');
}

// ==================== UTILIDADES ====================
function getStatusColor(status) {
    const colors = {
        'concluído': 'success',
        'processando': 'warning',
        'erro': 'danger',
        'pendente': 'warning'
    };
    return colors[status] || 'info';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Atualizar dados a cada 30 segundos
setInterval(() => {
    if (state.currentPage === 'dashboard') {
        loadDashboardData();
    }
}, 30000);
