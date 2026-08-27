const form = document.getElementById('form-financeiro');
const listaLancamentos = document.getElementById('lista-lancamentos');
const corpoTabelaPlanilha = document.getElementById('corpo-tabela-planilha');

let lancamentos = JSON.parse(localStorage.getItem('ifinancas_dados')) || [];

function salvarDados() {
    localStorage.setItem('ifinancas_dados', JSON.stringify(lancamentos));
}

function atualizarCardsTopo() {
    let totalEntradas = 0;
    let totalSaidas = 0;

    lancamentos.forEach(item => {
        if (item.tipo === 'entrada') {
            totalEntradas += item.valor;
        } else if (item.tipo === 'saida') {
            totalSaidas += item.valor;
        }
    });

    const saldoAtual = totalEntradas - totalSaidas;

    document.getElementById('topo-entradas').innerText = `R$ ${totalEntradas.toFixed(2)}`;
    document.getElementById('topo-saidas').innerText = `R$ ${totalSaidas.toFixed(2)}`;
    
    const elementoSaldo = document.getElementById('topo-saldo');
    elementoSaldo.innerText = `R$ ${saldoAtual.toFixed(2)}`;
    elementoSaldo.style.color = saldoAtual >= 0 ? '#ffffff' : '#ffdad6';

    document.getElementById('total-tabela-valor').innerText = `R$ ${saldoAtual.toFixed(2)}`;
}

function renderizarListaSimples() {
    listaLancamentos.innerHTML = '';

    lancamentos.forEach(item => {
        const novoItem = document.createElement('li');
        novoItem.classList.add('item-lancamento');

        const statusIcone = item.status === 'pago' ? '🟢' : '🔴';
        const sinal = item.tipo === 'saida' ? '-' : '';
        const classeValor = item.tipo === 'entrada' ? 'valor-entrada' : 'valor-saida';

        novoItem.innerHTML = `
            <span>${statusIcone} <strong>${item.descricao}</strong></span>
            <span class="${classeValor}">${sinal} R$ ${item.valor.toFixed(2)}</span>
        `;
        listaLancamentos.appendChild(novoItem);
    });
}

function renderizarTabelaPlanilha() {
    corpoTabelaPlanilha.innerHTML = '';

    lancamentos.forEach((item, index) => {
        const tr = document.createElement('tr');

        tr.innerHTML = `
            <td style="padding: 5px;">
                <input type="text" style="width:90%; padding:5px;" value="${item.descricao}" data-index="${index}" data-campo="descricao" class="input-planilha">
            </td>
            <td style="padding: 5px;">
                <input type="number" step="0.01" style="width:90%; padding:5px;" value="${item.valor}" data-index="${index}" data-campo="valor" class="input-planilha">
            </td>
            <td style="padding: 5px;">
                <select style="width:95%; padding:5px;" data-index="${index}" data-campo="tipo" class="input-planilha">
                    <option value="entrada" ${item.tipo === 'entrada' ? 'selected' : ''}>Entrada</option>
                    <option value="saida" ${item.tipo === 'saida' ? 'selected' : ''}>Saída</option>
                </select>
            </td>
            <td style="padding: 5px;">
                <select style="width:95%; padding:5px;" data-index="${index}" data-campo="status" class="input-planilha">
                    <option value="pago" ${item.status === 'pago' ? 'selected' : ''}>🟢 Pago</option>
                    <option value="pendente" ${item.status === 'pendente' ? 'selected' : ''}>🔴 Pendente</option>
                </select>
            </td>
            <td style="padding: 5px; text-align: center;">
                <button data-index="${index}" class="btn-deletar-linha" style="cursor:pointer; background:none; border:none; font-size:16px;">🗑️</button>
            </td>
        `;
        corpoTabelaPlanilha.appendChild(tr);
    });

    configurarEventosTabela();
}

function configurarEventosTabela() {
    document.querySelectorAll('.input-planilha').forEach(elemento => {
        elemento.addEventListener('change', (e) => {
            const index = e.target.getAttribute('data-index');
            const campo = e.target.getAttribute('data-campo');
            let valor = e.target.value;

            if (campo === 'valor') valor = parseFloat(valor) || 0;

            lancamentos[index][campo] = valor;
            salvarDados();
            atualizarCardsTopo();
            renderizarListaSimples();
        });
    });

    document.querySelectorAll('.btn-deletar-linha').forEach(botao => {
        botao.addEventListener('click', (e) => {
            const index = e.target.getAttribute('data-index');
            lancamentos.splice(index, 1);
            salvarDados();
            atualizarCardsTopo();
            renderizarListaSimples();
            renderizarTabelaPlanilha();
        });
    });
}

form.addEventListener('submit', function (event) {
    event.preventDefault();

    const descricao = document.getElementById('descricao').value;
    const valorNum = parseFloat(document.getElementById('valor').value) || 0;
    const tipo = document.getElementById('tipo').value;
    const status = document.getElementById('status').value;

    const item = {
        descricao,
        valor: valorNum,
        tipo,
        status
    };

    lancamentos.push(item);
    salvarDados();

    atualizarCardsTopo();
    renderizarListaSimples();
    renderizarTabelaPlanilha();

    form.reset();
});

atualizarCardsTopo();
renderizarListaSimples();
renderizarTabelaPlanilha();
