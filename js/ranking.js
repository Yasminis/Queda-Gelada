const chave_ranking= 'quedaGeladaRanking';
const chave_resultado_final = 'resultadoFinal'; // Usada para a transição temporária após a vitória.

// Chaves de login/usuário (usadas para o destaque)
const chave_usuarios = 'usuarios';
const chave_usuario_logado = 'usuarioLogado';


// FUNÇÕES DE UTILIDADE

/**
 * Função auxiliar para formatar segundos em MM:SS.
 * É essencial que esta função seja a mesma usada em estado_jogo.js ou esteja no escopo.
 * @param {number} totalSegundos - O tempo total em segundos.
 * @returns {string} O tempo formatado como "MM:SS".
 */

function formatarTempo(totalSegundos) {
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = Math.floor(totalSegundos % 60); // Usa floor para evitar dízimas no display
    
    const minStr = String(minutos).padStart(2, '0');
    const segStr = String(segundos).padStart(2, '0');
    
    return `${minStr}:${segStr}`;
}


// FUNÇÕES DE GERENCIAMENTO DE DADOS

/*Carrega o ranking existente do localStorage.*/

function carregarRanking() {
    const rankingSalvo = localStorage.getItem(CHAVE_RANKING);
    return rankingSalvo ? JSON.parse(rankingSalvo) : [];
}

/* Salva o ranking (Array) no localStorage. */
function salvarRanking(ranking) {
    localStorage.setItem(chave_ranking, JSON.stringify(ranking));
}

/* Atualiza o ranking com o novo tempo de um jogador, mantendo apenas o melhor (menor) tempo.*/
function atualizarRanking(nome, novoTempoSegundos) {
    let ranking = carregarRanking();
    
    // Converte o tempo para o formato display
    const novoTempoFormatado = formatarTempo(novoTempoSegundos);

    // Tenta encontrar o jogador pelo nome
    const indiceJogadorExistente = ranking.findIndex(jogador => jogador.nome === nome);
    
    if (indiceJogadorExistente > -1) {

        // Jogador EXISTENTE: Verifica se o novo tempo é MELHOR (menor)
        const jogador = ranking[indiceJogadorExistente];
        if (novoTempoSegundos < jogador.tempo) {
            jogador.tempo = novoTempoSegundos;
            jogador.tempoFormatado = novoTempoFormatado;
        }

    } else {
        // NOVO Jogador: Adiciona ao ranking
        ranking.push({
            nome: nome,
            tempo: novoTempoSegundos,
            tempoFormatado: novoTempoFormatado
        });
    }
    
    // Ordena o ranking pelo tempo (do menor para o maior)
    ranking.sort((a, b) => a.tempo - b.tempo);
    
    salvarRanking(ranking);
    
    return ranking;
}


// FUNÇÃO DE EXIBIÇÃO (DOM)


/*Lógica principal para exibir o ranking na tela.*/
function exibirRankingNaTela() {
    
    // OBTÉM O NOME DO JOGADOR ATUALMENTE LOGADO
    const emailLogado = localStorage.getItem(chave_usuario_logado);
    let nomeJogadorLogado = null;
    let nomeParaSaudacao = "Jogador";
    
    if (emailLogado) {
        const usuarios = JSON.parse(localStorage.getItem(chave_usuarios)) || {};
        nomeJogadorLogado = usuarios[emailLogado]?.username; // Usa optional chaining para segurança
        nomeParaSaudacao = nomeJogadorLogado;
    }

    // PROCESSA O ÚLTIMO RESULTADO (Se o usuário acabou de vencer o jogo)
    const resultadoFinal = JSON.parse(localStorage.getItem(chave_resultado_final)); 

    const elementoListaRanking = document.getElementById('lista-ranking'); 
    const elementoParabens = document.getElementById('parabens-mensagem'); // Opcional: para exibir a mensagem de vitória
    const elementoTituloH1 = document.getElementById('titulo-saudacao');

    if (!elementoListaRanking || !elementoParabens || !elementoTituloH1) {
        console.error("Elemento com ID 'lista-ranking' não encontrado no HTML.");
        return;
    }
    elementoListaRanking.innerHTML = ''; 

    let ranking = carregarRanking();
    resultadoFinal = JSON.parse(localStorage.getItem(chave_resultado_final));
    
    // 3. Lógica de Mensagens Contextuais
    if (resultadoFinal && resultadoFinal.status) {
        
        // CENÁRIO 1: VITÓRIA 
        if (resultadoFinal.status === "vitoria") {
            ranking = atualizarRanking(resultadoFinal.nome, resultadoFinal.tempoTotal);
            
            elementoParabens.innerHTML = `Você completou os desafios em ${formatarTempo(resultadoFinal.tempoTotal)}! Seu tempo foi registrado!`;
            elementoTituloH1.textContent = `Parabéns, ${resultadoFinal.nome}!`;

        //  CENÁRIO 2: DERROTA (Fim de Jogo/Falha no Quiz) 
        } else if (resultadoFinal.status === "derrota") {
           // NUNCA atualiza o ranking permanente em caso de derrota.
            
            // Mensagem secundária simplificada (sem pontuação do quiz)
            elementoParabens.innerHTML = `Veja sua posição atual no ranking.`;

            // Mensagem principal: Game Over
            elementoTituloH1.textContent = `Game Over, ${nomeParaSaudacao}.`; 
        }

        
        // Limpa o resultado temporário (após a exibição, para que não apareça na próxima visita)
        localStorage.removeItem(chave_resultado_final); 

    // CENÁRIO 3: ACESSO DIRETO (sem ter acabado de jogar)
    } else {
        elementoParabens.innerHTML = `Veja sua posição atual no ranking:`; 
        elementoTituloH1.textContent = `Olá, ${nomeParaSaudacao}!`;
    }


  
    // Renderiza o Ranking na tela
    ranking.forEach((jogador, indice) => {
        const posicao = indice + 1;
        
        const item = document.createElement('li');
        item.classList.add('item-ranking');
        
        //  Destaca o jogador atualmente logado
        if (jogador.nome === nomeJogadorLogado) { 
            item.classList.add('jogador-logado-destaque');
        }

        // Ícones de troféu
        let iconeTrofeu = '';
        if (posicao === 1) iconeTrofeu = '🥇';
        else if (posicao === 2) iconeTrofeu = '🥈';
        else if (posicao === 3) iconeTrofeu = '🥉';

        item.innerHTML = `
            <span class="posicao">${iconeTrofeu} ${posicao} -</span> 
            <span class="nome">${jogador.nome}</span> 
            <span class="tempo">(${jogador.tempoFormatado})</span>
        `;
        elementoListaRanking.appendChild(item);
    });
}

//Inicia a exibição do ranking
exibirRankingNaTela();