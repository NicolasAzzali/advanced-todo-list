const tarefa = document.querySelector(".tarefa");
const tarefas = document.querySelector(".areaTarefas");
const botaoAdicionar = document.querySelector(".btn-add");
const botaoLimparFiltros = document.querySelector(".limpar-filtros");

//  DIALOG

const janelaAdd = document.querySelector("#janela-tarefa");
const botaoSalvar = document.querySelector("#btn-salvar");
const botaoCancelar = document.querySelector("#btn-cancelar");

const descricaoTarefa = document.querySelector("#descricao-tarefa");
const prioridadeTarefa = document.querySelector("#prioridade-tarefa");
const categoriaTarefa = document.querySelector("#categoria-tarefa");

const painelTotal = document.querySelector(".painel-total");
const painelPendings = document.querySelector(".painel-pending");
const painelCompleteds = document.querySelector(".painel-completed");

//   DIALOG


//   FILTROS

const filtroStatusTarefas = document.querySelector("#select-tarefas");
const filtroPrioridades = document.querySelector("#select-prioridades");
const filtroCategorias = document.querySelector("#select-categorias");
const filtroPesquisa = document.querySelector(".input-search");

//   FILTROS


// TEMA

const botoesTema = document.querySelectorAll(".tema-opcao");

//

// CONFIGURAÇOES

const janelaConfig = document.querySelector(".janela-config");
const btnConfig = document.querySelector(".btn-config");
const btnFechar = document.querySelector(".btn-fechar");
const ocultarConcluidas = document.querySelector("#ocultar-concluidas");

const confirmarExclusao = document.querySelector("#confirmar-exclusao"); 
confirmarExclusao.checked = true;


const ocultarindicadores = document.querySelector("#ocultar-indicadores");

const btnExcluirTudo = document.querySelector(".btn-excluir-tudo");

// CONFIGURAÇOES

const listaTarefas = [];


let tarefaEmEdicao = null;

let acaoExclusao = "";

let tarefaParaExcluir = null;

const contadorTotalTarefas = document.querySelector(".contador-total");
const contadorCompletedTarefas = document.querySelector(".contador-completed");
const contadorPendingTarefas = document.querySelector(".contador-pending");

//start aplication 
recuperarTarefas();
carregarConfigurações();
atualizaPainel();
aplicarFiltros();


function atualizaPainel () {
    contadorTotalTarefas.textContent = listaTarefas.length;
    
    let contador = 0;

    listaTarefas.forEach((novaTarefa) => {
        if (novaTarefa.concluida === true) {
            contador++;
        }
    });

    contadorCompletedTarefas.textContent = contador;

    contadorPendingTarefas.textContent = listaTarefas.length - contador;
}

function escondePainel() {
    if (ocultarindicadores.checked) {
        painelTotal.classList.add("oculto");
        painelPendings.classList.add("oculto");
        painelCompleteds.classList.add("oculto");
    } else {
        painelTotal.classList.remove("oculto");
        painelPendings.classList.remove("oculto");
        painelCompleteds.classList.remove("oculto");
    }
}

ocultarindicadores.addEventListener("change", () => {
    
    escondePainel();
    salvarConfiguracoes();
})

function fecharJanela(janela) {
    janela.classList.add("fechando");

    setTimeout(() => {
        janela.close();
        janela.classList.remove("fechando")
    }, 200);
}

botaoAdicionar.addEventListener("click", () => {
    if(tarefa.value.trim() === "") {
        alert('Escreva alguma tarefa.')
        return;
    }

    janelaAdd.showModal();
})

botaoCancelar.addEventListener("click", () => {
    
    fecharJanela(janelaAdd);
})

btnFechar.addEventListener("click", () => {
    
    fecharJanela(janelaConfig);
})

btnConfig.addEventListener("click", () => {
    janelaConfig.showModal();
});


janelaConfig.addEventListener("click", (evento) => {
    const areaConfig = janelaConfig.getBoundingClientRect();

    if(
        evento.clientX < areaConfig.left ||
        evento.clientX > areaConfig.right ||
        evento.clientY < areaConfig.top ||
        evento.clientY > areaConfig.bottom
    ) {
        fecharJanela(janelaConfig);
    }
});

function aplicarTema(tema) {
    botoesTema.forEach((botao) => {
        botao.classList.remove("selecionado");

        if (botao.dataset.tema === tema) {
            botao.classList.add("selecionado");
        }
    })

    const preferenciaSistema = window.matchMedia("(prefers-color-scheme:light)");

    if(tema === "claro") {
        document.body.classList.add("tema-claro");
    } else if (tema === "escuro") {
        document.body.classList.remove("tema-claro");
    } else if (tema === "automatico"){
        document.body.classList.toggle(
        "tema-claro",
        preferenciaSistema.matches
    )};
}

botoesTema.forEach((botao) => {
    botao.addEventListener("click", () => {

        aplicarTema(botao.dataset.tema);
        salvarConfiguracoes();
    });

});


btnExcluirTudo.addEventListener("click", () => {
    if (listaTarefas.length === 0) {
        return;
    }

    acaoExclusao = "todas";

    const paragrafoJanelaSouN = janelaSimOuNao.querySelector("p");
    paragrafoJanelaSouN.textContent = "Tem certeza de que deseja excluir todas as tarefas?";

    janelaSimOuNao.showModal();
})

botaoLimparFiltros.addEventListener("click", () => {
    filtroStatusTarefas.value = "todas-tarefas";
    filtroPrioridades.value = "todas-prioridades";
    filtroCategorias.value = "todas-categorias";
    filtroPesquisa.value = "";

    aplicarFiltros();
})

botaoSalvar.addEventListener("click", () => {
    if (prioridadeTarefa.value === "todas-prioridades") {
        alert('Selecione uma prioridade!')
        return;
    }

    if(categoriaTarefa.value === "todas-categorias") {
        alert('Selecione uma categoria!')
        return;
    }

    if (tarefaEmEdicao != null) {
        tarefaEmEdicao.descricao = descricaoTarefa.value;
        tarefaEmEdicao.prioridade = prioridadeTarefa.value;
        tarefaEmEdicao.categoria = categoriaTarefa.value;

        aplicarFiltros();
        fecharJanela(janelaAdd);
        salvarTarefas(listaTarefas);

        return;
    };


    const novaTarefa = {
        nome: tarefa.value.trim(),
        descricao: descricaoTarefa.value,
        prioridade: prioridadeTarefa.value,
        categoria: categoriaTarefa.value,
        concluida: false
    }

    listaTarefas.push(novaTarefa);

    atualizaPainel();
    salvarTarefas(listaTarefas);

    filtroStatusTarefas.value = "todas-tarefas";
    filtroPrioridades.value = "todas-prioridades";
    filtroCategorias.value = "todas-categorias";
    filtroPesquisa.value = "";
    
    aplicarFiltros();

    fecharJanela(janelaAdd);
})


// JANELA SIM OU NAO //

const janelaSimOuNao = document.createElement("dialog");  
janelaSimOuNao.classList.add("janela-sim-nao");

const mensagemConfirma = document.createElement("p");
mensagemConfirma.classList.add("msg-confirma");
mensagemConfirma.textContent = "Deseja excluir essa tarefa?"

const buttonSim = document.createElement("button");
buttonSim.classList.add("button-sim");
buttonSim.textContent = "Sim";

const buttonNao = document.createElement("button");
buttonNao.classList.add("button-nao");
buttonNao.textContent = "Não";

const divButtonsSouN = document.createElement("div");
divButtonsSouN.classList.add("div-sim-nao");
            
divButtonsSouN.appendChild(buttonSim);
divButtonsSouN.appendChild(buttonNao);

janelaSimOuNao.appendChild(mensagemConfirma);
janelaSimOuNao.appendChild(divButtonsSouN);

document.body.appendChild(janelaSimOuNao);


buttonNao.addEventListener("click", () => {
    fecharJanela(janelaSimOuNao);
               
    acaoExclusao = "";
    tarefaParaExcluir = null;
})

buttonSim.addEventListener("click", () => {

    if (acaoExclusao === "individual") {
        const indice = listaTarefas.indexOf(tarefaParaExcluir); // Pega o indice da listaTarefas da tarefaAtual
        listaTarefas.splice(indice, 1); // remove o elemento recebendo como parametro a posição de onde começara e a quantidade que sera removida

    } else if (acaoExclusao === "todas") {
        listaTarefas.length = 0;

    }

salvarTarefas(listaTarefas);
atualizaPainel();
aplicarFiltros();

fecharJanela(janelaSimOuNao);
})

// JANELA SIM OU NAO //


function renderizarTarefas(lista) {
    tarefas.innerHTML = "";

    if (lista.length === 0) {
        const estadoVazio = document.createElement("div");
        estadoVazio.classList.add("estado-vazio");

        const mensagem = document.createElement("p"); // paragrafo PARA INFORMAR QUE AINDA NÃO HÁ TAREFAS
        mensagem.classList.add("mensagem-vazia");
        mensagem.textContent = "nenhuma tarefa encontrada"

        const iconePrancheta = document.createElement("i"); // ICONE DA PRANCHETA
        iconePrancheta.classList.add("fa-solid", "fa-clipboard-list", "icone-prancheta");

        estadoVazio.appendChild(mensagem);
        estadoVazio.appendChild(iconePrancheta);

        tarefas.appendChild(estadoVazio);
        
        return;
    }

    for(let i = 0; i < lista.length; i++) {
        const tarefaAtual = lista[i];

        if ( ocultarConcluidas.checked && tarefaAtual.concluida) {
            continue;
        }

        const novoItem = document.createElement("li"); // LISTA
        novoItem.classList.add("item-tarefa");

        const checkBox = document.createElement("input"); // CHECKBOX PRA DEFINIR TAREFA COMO FEITA OU NÃO
        checkBox.type = "checkbox";
        checkBox.classList.add("input-checkbox");
        checkBox.checked = tarefaAtual.concluida; // VERIFICA SE O CHECKBOX ESTAVA MARCADO OU NÃO

        checkBox.addEventListener("change", () => {
        tarefaAtual.concluida = checkBox.checked; // MARCA/ DESMARCA O CHECKBOX
        salvarTarefas(listaTarefas);
        atualizaPainel();

        aplicarFiltros();
        })

        const nomeSpan = document.createElement("span"); // SPAN PRA GUARDAR O NOME DA TAREFA
        nomeSpan.classList.add("nome-span");
        nomeSpan.classList.toggle("concluida", tarefaAtual.concluida)

        const opcoesTarefa = document.createElement("div"); // DIV PARA GUARDAR, PRIORIDADE, EDICAO E LIXEIRA
        opcoesTarefa.classList.add("opcoes-tarefa");

        const prioridadeSpan = document.createElement("span"); // SPAN PRA GUARDAR A PRIORIDADE DA TAREFA
        prioridadeSpan.classList.add("prioridade-span");
        prioridadeSpan.setAttribute("aria-label", "Prioridade da Tarefa")
        prioridadeSpan.classList.add(tarefaAtual.prioridade);

        const botaoEditar = document.createElement("button"); // BUTTON EDITAR
        botaoEditar.type = "button";
        botaoEditar.setAttribute("aria-label", "Editar tarefa");
        botaoEditar.classList.add("button-editar");

        botaoEditar.addEventListener("click", () => {
            tarefaEmEdicao = tarefaAtual;

            tarefa.value = tarefaAtual.nome;
            descricaoTarefa.value = tarefaAtual.descricao;
            prioridadeTarefa.value = tarefaAtual.prioridade; 
            categoriaTarefa.value =  tarefaAtual.categoria;

            janelaAdd.showModal();
        })

        const botaoLixeira = document.createElement("button"); // BUTTON LIXEIRA
        botaoLixeira.type = "button";
        botaoLixeira.setAttribute("aria-label", "Excluir tarefa")
        botaoLixeira.classList.add("button-lixeira");

        botaoLixeira.addEventListener("click", () => {
            acaoExclusao = "individual";
            tarefaParaExcluir = tarefaAtual;

            if (confirmarExclusao.checked === false) {
                const indice = listaTarefas.indexOf(tarefaAtual); // Pega o indice da listaTarefas da tarefaAtual
                listaTarefas.splice(indice, 1); // remove o elemento recebendo como parametro a posição de onde começara e a quantidade que sera removida

                salvarTarefas(listaTarefas);
                atualizaPainel();
                aplicarFiltros();

                
            } else {
                janelaSimOuNao.showModal();
            }
        })

        const iconeLixeira = document.createElement("i"); // ICONE LIXEIRA
        iconeLixeira.classList.add("fa-regular", "fa-trash-can");

        const iconeEditar = document.createElement("i"); // ICONE EDITAR
        iconeEditar.classList.add("fa-regular", "fa-pen-to-square");

        botaoLixeira.appendChild(iconeLixeira);
        botaoEditar.appendChild(iconeEditar);

        nomeSpan.textContent = tarefaAtual.nome;
        prioridadeSpan.textContent = tarefaAtual.prioridade;

        opcoesTarefa.appendChild(prioridadeSpan);
        opcoesTarefa.appendChild(botaoEditar);
        opcoesTarefa.appendChild(botaoLixeira);

        novoItem.appendChild(checkBox);
        novoItem.appendChild(nomeSpan);
        novoItem.appendChild(opcoesTarefa);

        tarefas.appendChild(novoItem);
    }
}


janelaAdd.addEventListener("close" , () => {
    prioridadeTarefa.value = "todas-prioridades";
    categoriaTarefa.value = "todas-categorias";
    descricaoTarefa.value = "";
    tarefa.value = "";

    tarefaEmEdicao = null;
})


function aplicarFiltros () {
    const tarefasFiltradas = listaTarefas.filter((tarefa) => {
        const statusCorrespondente = 
        (filtroStatusTarefas.value === "todas-tarefas") ||
        (filtroStatusTarefas.value === "concluida" && tarefa.concluida === true) ||
        (filtroStatusTarefas.value === "pendente" && tarefa.concluida === false);

        const prioridadeCorrespondente = 
        filtroPrioridades.value === "todas-prioridades" ||
        tarefa.prioridade === filtroPrioridades.value;

        const categoriaCorrespondente = 
        filtroCategorias.value === "todas-categorias" ||
        tarefa.categoria === filtroCategorias.value

        const pesquisaCorrespondente = 
        tarefa.nome.toLowerCase().includes(filtroPesquisa.value.toLowerCase());

        return statusCorrespondente && prioridadeCorrespondente && categoriaCorrespondente
        && pesquisaCorrespondente;
    })

    renderizarTarefas(tarefasFiltradas);
    
}

aplicarFiltros()

filtroStatusTarefas.addEventListener("change", aplicarFiltros);
filtroPrioridades.addEventListener("change", aplicarFiltros);
filtroCategorias.addEventListener("change", aplicarFiltros);

filtroPesquisa.addEventListener("input", aplicarFiltros);

ocultarConcluidas.addEventListener("change", () => {
    aplicarFiltros();
    salvarConfiguracoes();
});

confirmarExclusao.addEventListener("change", salvarConfiguracoes);


// LOCAL STORAGE 

function salvarTarefas(lista) {
    localStorage.setItem("lista", JSON.stringify(lista));
}



function recuperarTarefas() {
    const listaSalva = localStorage.getItem("lista");

    if (listaSalva) {
        const listObject = JSON.parse(listaSalva);

        listaTarefas.length = 0;
        listaTarefas.push(...listObject);
    } 
}


function salvarConfiguracoes() {

    localStorage.setItem("ConfirmarExclusao", JSON.stringify(confirmarExclusao.checked));
    localStorage.setItem("OcultarConcluidas", JSON.stringify(ocultarConcluidas.checked));
    localStorage.setItem("OcultarIndicadores", JSON.stringify(ocultarindicadores.checked));

    botoesTema.forEach((botao) => {
        if(botao.classList.contains("selecionado")) {
            const temaEscolhido = botao;

            localStorage.setItem("TemaEscolhido", (temaEscolhido.dataset.tema));
        }
    })
}   

// salvarConfiguracoes()

// localStorage.clear()

function carregarConfigurações() {
    const opcaoConfirmarExclusao = localStorage.getItem("ConfirmarExclusao");
    const opcaoOcultarConcluidas = localStorage.getItem("OcultarConcluidas");
    const opcaoOcultarindicadores = localStorage.getItem("OcultarIndicadores");
    const opcaoTema = localStorage.getItem("TemaEscolhido");


    const confirmarExclusaoSalva = JSON.parse(opcaoConfirmarExclusao) ?? true;
    const ocultarConcluidasSalva = JSON.parse(opcaoOcultarConcluidas) ?? false;
    const ocultarindicadoresSalva = JSON.parse (opcaoOcultarindicadores) ?? false;
    const temaAtual = opcaoTema ?? "escuro";

    aplicarTema(temaAtual);

    confirmarExclusao.checked = confirmarExclusaoSalva;
    ocultarConcluidas.checked = ocultarConcluidasSalva;
    ocultarindicadores.checked = ocultarindicadoresSalva;

    escondePainel();
}
