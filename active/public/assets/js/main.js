/* Sistema de Gestão de Ativos - JavaScript Principal */

document.addEventListener('DOMContentLoaded', function () {
    const matriculaInput = document.getElementById('matricula-input');
    const btnCheckIn = document.getElementById('btn-checkin');
    const btnCheckOut = document.getElementById('btn-checkout');
    const lastActionBox = document.getElementById('last-action-box');
    const modal = document.getElementById('confirmation-modal');
    const modalCloseButton = document.getElementById('close-modal');
    const btnCancel = document.getElementById('btn-cancel');
    const btnConfirm = document.getElementById('btn-confirm');
    const modalMessage = document.getElementById('modal-message');
    const modalSerieInput = document.getElementById('modal-serie-input');
    const funcionarioDisplay = document.getElementById('funcionario-display');
    const scannerInput = matriculaInput;

    let funcionarioAtivo = null;
    let pendingAction = null;

    // Buscar funcionário ao pressionar Enter na matrícula
    matriculaInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            const matricula = matriculaInput.value.trim();
            if (matricula) {
                buscarFuncionario(matricula);
            }
        }
    });

    // Botão Check-in
    btnCheckIn.addEventListener('click', function () {
        if (funcionarioAtivo) {
            showModal('checkin');
        } else {
            showError('Por favor, busque um funcionário primeiro');
        }
    });

    // Botão Check-out
    btnCheckOut.addEventListener('click', function () {
        if (funcionarioAtivo) {
            showModal('checkout');
        } else {
            showError('Por favor, busque um funcionário primeiro');
        }
    });

    function buscarFuncionario(matricula) {
        // Simulação - em produção faria uma requisição AJAX
        fetch('/active/public/index.php?action=buscarFuncionario', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `matricula=${encodeURIComponent(matricula)}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                funcionarioAtivo = data.funcionario;
                exibirFuncionarioInfo();
                showSuccess(`Funcionário ${data.funcionario.nome} encontrado`);
            } else {
                showError(data.message || 'Funcionário não encontrado');
            }
        })
        .catch(error => {
            console.error('Erro:', error);
            showError('Erro ao buscar funcionário');
        });
    }

    function exibirFuncionarioInfo() {
        if (funcionarioAtivo) {
            const infoDiv = document.getElementById('funcionario-info');
            const nomeSpan = document.getElementById('funcionario-nome');
            const matriculaSpan = document.getElementById('funcionario-matricula');

            if (nomeSpan) nomeSpan.textContent = funcionarioAtivo.nome;
            if (matriculaSpan) matriculaSpan.textContent = `Matrícula: ${funcionarioAtivo.matricula}`;
            if (infoDiv) infoDiv.classList.remove('hidden');
        }
    }

    // Modal - Confirmar
    btnConfirm.addEventListener('click', function () {
        if (pendingAction) {
            performAction(pendingAction);
        }
        closeModal();
    });

    modalCloseButton.addEventListener('click', closeModal);
    modal.addEventListener('click', function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    function showModal(action = null) {
        pendingAction = action;
        
        const actionText = action === 'checkin' ? 'Check-in' : 'Check-out';
        modalMessage.textContent = `Digite o código ou série do equipamento para ${actionText}`;
        funcionarioDisplay.textContent = funcionarioAtivo ? `Funcionário: ${funcionarioAtivo.nome}` : 'Funcionário: -';
        
        modal.classList.remove('hidden');
        modalSerieInput.value = '';
        modalSerieInput.focus();
    }

    function closeModal() {
        modal.classList.add('hidden');
        pendingAction = null;
        modalSerieInput.value = '';
    }

    function performAction(action) {
        const serie = modalSerieInput.value.trim();
        if (!serie) {
            showError('Por favor, digite a série do equipamento');
            modalSerieInput.focus();
            return;
        }

        if (!funcionarioAtivo) {
            showError('Funcionário não selecionado');
            return;
        }
        
        const endpoint = action === 'checkin' ? 'checkin' : 'checkout';
        
        fetch(`/active/public/index.php?action=${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `matricula=${encodeURIComponent(funcionarioAtivo.matricula)}&serie=${encodeURIComponent(serie)}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showSuccess(data.message, serie, action);
                closeModal();
            } else {
                showError(data.message);
            }
        })
        .catch(error => {
            console.error('Erro:', error);
            showError('Erro ao processar a solicitação');
        });
    }

    function showSuccess(message, code, action) {
        const actionText = action === 'checkin' ? '✓ Check-in' : '✓ Check-out';
        const className = action === 'checkin' ? 'success' : 'success';
        
        lastActionBox.className = 'status-box ' + className;
        lastActionBox.innerHTML = `
            <strong>${actionText} - ${new Date().toLocaleTimeString('pt-BR')}</strong><br>
            Equipamento: ${code}<br>
            ${message}
        `;
    }

    function showError(message) {
        lastActionBox.className = 'status-box error';
        lastActionBox.innerHTML = `
            <strong>✗ Erro - ${new Date().toLocaleTimeString('pt-BR')}</strong><br>
            ${message}
        `;
    }

    // Focus no scanner input ao carregar
    scannerInput.focus();
});
