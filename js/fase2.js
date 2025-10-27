game.faseAtual = "fase2.html"; 
iniciarCronometro();

// Estado da Fase 2
const fase2 = {
    bolasEmpilhadas: 0,
    bolasNecessarias: 8,
    casquinhaVelocidade: 1,
    casquinhaMovimentoId: null,
    casquinhaMovendoDireita: true,
    casquinhaPosicaoX: 50, // Posição inicial em % (horizontal)
    casquinhaPosicaoY: 82, // Posição fixa vertical em %
    casquinhaLimiteMin: 16.5, // Limite esquerdo em % (baseado na área mapeada)
    casquinhaLimiteMax: 84, // Limite direito em % (baseado na área mapeada)
    alavancaAtiva: true,
    proximaCorVerde: true, // Alterna entre verde e rosa
    bolasImagems: {
        rosa: ['bola_rosa1.png', 'bola_rosa2.png', 'bola_rosa3.png', 'bola_rosa4.png', 'bola_rosa5.png'],
        verde: ['bola_verde1.png', 'bola_verde2.png', 'bola_verde3.png', 'bola_verde4.png', 'bola_verde5.png']
    }
};

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    iniciarFase2();
});

function iniciarFase2() {
    carregarEstadoJogo();
    atualizarVidas();
    posicionarCasquinha();
    iniciarMovimentoCasquinha();
    configurarAlavanca();
    atualizarContador();
    criarElementosFeedback();
}

function posicionarCasquinha() {
    const casquinha = document.getElementById('casquinha');
    if (casquinha) {
        casquinha.style.top = fase2.casquinhaPosicaoY + '%';
        casquinha.style.left = fase2.casquinhaPosicaoX + '%';
        casquinha.style.transform = 'translateX(-50%)';
    }
}

function moverBolasEmpilhadas() {
    const containerEmpilhadas = document.getElementById('sorveteRecolhido');
    if (!containerEmpilhadas) return;
    
    // Pega todas as bolas empilhadas e move elas para a posição atual da casquinha
    const bolasEmpilhadas = containerEmpilhadas.querySelectorAll('.bola-empilhada');
    bolasEmpilhadas.forEach(bola => {
        bola.style.left = fase2.casquinhaPosicaoX + '%';
    });
}

function iniciarMovimentoCasquinha() {
    const casquinha = document.getElementById('casquinha');
    if (!casquinha) return;
    
    fase2.casquinhaMovimentoId = setInterval(() => {
        // Atualiza posição horizontal
        if (fase2.casquinhaMovendoDireita) {
            fase2.casquinhaPosicaoX += fase2.casquinhaVelocidade;
            if (fase2.casquinhaPosicaoX >= fase2.casquinhaLimiteMax) {
                fase2.casquinhaMovendoDireita = false;
            }
        } else {
            fase2.casquinhaPosicaoX -= fase2.casquinhaVelocidade;
            if (fase2.casquinhaPosicaoX <= fase2.casquinhaLimiteMin) {
                fase2.casquinhaMovendoDireita = true;
            }
        }
        
        casquinha.style.left = fase2.casquinhaPosicaoX + '%';
        
        // Move todas as bolas empilhadas junto com a casquinha
        moverBolasEmpilhadas();
    }, 50);
}

function configurarAlavanca() {
    const alavanca = document.getElementById('alavanca');
    if (!alavanca) return;
    
    alavanca.addEventListener('click', function() {
        if (!fase2.alavancaAtiva) return;
        ativarAlavanca();
        criarBolaECair();
    });
}

function ativarAlavanca() {
    const alavanca = document.getElementById('alavanca');
    if (!alavanca) return;
    fase2.alavancaAtiva = false;
    alavanca.src = 'img/alavanca_ligada.png';
    setTimeout(() => {
        alavanca.src = 'img/alavanca_desligada.png';
        fase2.alavancaAtiva = true;
    }, 1000);
}

function criarBolaECair() {
    const containerBolas = document.getElementById('bolasSorvete');
    if (!containerBolas) return;
    
    // Alterna entre verde e rosa
    const corEscolhida = fase2.proximaCorVerde ? 'verde' : 'rosa';
    fase2.proximaCorVerde = !fase2.proximaCorVerde; // Inverte para a próxima
    
    // Cria elemento da bola
    const bola = document.createElement('img');
    bola.className = 'bola-sorvete bola-caindo';
    bola.src = 'img/' + fase2.bolasImagems[corEscolhida][0]; // Começa sempre com a primeira imagem (bola_X1.png)
    bola.style.left = '50%';
    bola.style.transform = 'translateX(-50%)';
    bola.style.top = '20%';
    
    // Adiciona dados sobre a cor da bola para usar na animação
    bola.dataset.cor = corEscolhida;
    bola.dataset.estagio = '0'; // Começa no estágio 0 (primeira imagem)
    
    containerBolas.appendChild(bola);
    
    // Anima a queda da bola
    animarQuedaBola(bola);
}

function animarQuedaBola(bola) {
    let posicaoY = 20;
    const velocidade = 4;
    const posicaoXBola = 50; // Bola cai sempre no centro (50%)
    const cor = bola.dataset.cor;
    let estagioAtual = parseInt(bola.dataset.estagio);
    
    // Calcula quando mudar a imagem (divide a queda em 4 estágios - do 0 ao 3)
    const distanciaTotal = 80; // De 20% até 100% = 80% de distância
    const distanciaPorEstagio = distanciaTotal / 4;
    
    const animacao = setInterval(() => {
        posicaoY += velocidade;
        bola.style.top = posicaoY + '%';
        
        // Atualiza a imagem da bola conforme a posição (apenas estágios 0-3)
        const distanciaPercorrida = posicaoY - 20;
        const novoEstagio = Math.min(3, Math.floor(distanciaPercorrida / distanciaPorEstagio));
        
        if (novoEstagio !== estagioAtual && novoEstagio >= 0) {
            estagioAtual = novoEstagio;
            bola.src = 'img/' + fase2.bolasImagems[cor][estagioAtual];
            bola.dataset.estagio = estagioAtual.toString();
        }
        
        // Colisão super simples: 10 pixels (1%) de tolerância para todos os lados
        const casquinhaY = fase2.casquinhaPosicaoY;
        const casquinhaX = fase2.casquinhaPosicaoX;
        const alturaParada = casquinhaY - (fase2.bolasEmpilhadas * 5);
        
        // Verifica colisão: tolerância mais generosa para facilitar o jogo
        
        const dentroEsquerda = posicaoXBola >= (casquinhaX - 8);
        const dentroDireita = posicaoXBola <= (casquinhaX + 8);
        const dentroCima = posicaoY >= (alturaParada - 2);
        const dentroBaixo = posicaoY <= (alturaParada + 4);
        
        if (dentroEsquerda && dentroDireita && dentroCima && dentroBaixo) {
            // Acertou! Para a animação e empilha
            bola.src = 'img/' + fase2.bolasImagems[cor][4];
            clearInterval(animacao);
            acertouCasquinha(bola);
            return;
        }

        // SÓ remove quando a bola realmente sair da tela (muito além de 100%)
        if (posicaoY > 180) {
            // A bola saiu da tela, agora pode remover e dar feedback
            clearInterval(animacao);
            bola.remove();
            mostrarFeedback('erro');
            // Reduz vida e verifica game over
            if (game.vidas > 0) {
                game.vidas--;
                atualizarVidas();
                salvarEstadoJogo();
                
                // Verifica se perdeu todas as vidas
                if (game.vidas <= 0) {
                    gameOver();
                }
            }
            return;
        }
    }, 50);
}

function acertouCasquinha(bola) {
    // Transforma a bola que caiu em uma bola empilhada
    adicionarBolaEmpilhada(bola);
    
    // Incrementa contador
    fase2.bolasEmpilhadas++;
    atualizarContador();
    
    // Mostra feedback de acerto
    mostrarFeedback('acerto');
    
    // Verifica vitória
    if (fase2.bolasEmpilhadas >= fase2.bolasNecessarias) {
        vitoria();
    }
}

function errouCasquinha(bola) {
    // Move a bola para o container de derrubadas
    const containerDerrubadas = document.getElementById('sorveteDerrubado');
    if (containerDerrubadas) {
        bola.className = 'bola-derrubada';
        containerDerrubadas.appendChild(bola);
    } else {
        bola.remove();
    }
    
    // Reduz vida
    if (game.vidas > 0) {
        game.vidas--;
        atualizarVidas();
        salvarEstadoJogo();
    }
}

function adicionarBolaEmpilhada(bolaOriginal) {
    const containerEmpilhadas = document.getElementById('sorveteRecolhido');
    if (!containerEmpilhadas) return;
    
    // Remove a bola que estava caindo
    bolaOriginal.remove();
    
    // Cria nova bola empilhada
    const bolaEmpilhada = document.createElement('img');
    bolaEmpilhada.className = 'bola-empilhada';
    bolaEmpilhada.src = bolaOriginal.src;
    
    // Posição mais alta para o primeiro sorvete, empilhando para cima
    const alturaEmpilhada = (fase2.casquinhaPosicaoY - 8) - (fase2.bolasEmpilhadas * 5); // -8% = primeiro sorvete mais alto
    bolaEmpilhada.style.top = alturaEmpilhada + '%';
    bolaEmpilhada.style.left = fase2.casquinhaPosicaoX + '%';
    
    containerEmpilhadas.appendChild(bolaEmpilhada);
}

function atualizarContador() {
    let contador = document.getElementById('contador-bolas');
    if (!contador) {
        // Cria o contador se não existir
        contador = document.createElement('div');
        contador.id = 'contador-bolas';
        document.getElementById('areaJogo').appendChild(contador);
    }
    
    contador.textContent = `Bolas: ${fase2.bolasEmpilhadas}/${fase2.bolasNecessarias}`;
}

// Arrays de mensagens alternadas
const mensagensAcerto = ['Perfeito!', 'Sucesso!', 'Mandou bem!', 'Isso aí!'];
const mensagensErro = ['Quase!', 'Por pouco!', 'Passou perto!'];
let indiceAcerto = 0;
let indiceErro = 0;

function mostrarFeedback(tipo) {
    // Remove feedback anterior se existir
    const feedbackAnterior = document.getElementById('feedback-mensagem');
    if (feedbackAnterior) {
        feedbackAnterior.remove();
    }
    
    // Seleciona mensagem alternada
    let mensagem;
    let cor;
    if (tipo === 'acerto') {
        mensagem = mensagensAcerto[indiceAcerto];
        console.log(`Acerto ${indiceAcerto + 1}: ${mensagem}`); // Debug
        indiceAcerto = (indiceAcerto + 1) % mensagensAcerto.length;
        cor = '#00FF00'; // Verde puro
    } else {
        mensagem = mensagensErro[indiceErro];
        console.log(`Erro ${indiceErro + 1}: ${mensagem}`); // Debug
        indiceErro = (indiceErro + 1) % mensagensErro.length;
        cor = '#FF0000'; // Vermelho puro
    }
    
    // Cria novo elemento de feedback simples
    const feedback = document.createElement('div');
    feedback.id = 'feedback-mensagem';
    feedback.textContent = mensagem;
    feedback.style.cssText = `
        position: absolute;
        top: 40%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: ${cor};
        font-size: 32px;
        font-weight: bold;
        z-index: 100;
        text-align: center;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
        pointer-events: none;
    `;
    
    document.getElementById('areaJogo').appendChild(feedback);
    
    // Remove após 1.5 segundos
    setTimeout(() => {
        if (feedback) {
            feedback.remove();
        }
    }, 1500);
}

function vitoria() {
    // Para o movimento da casquinha
    if (fase2.casquinhaMovimentoId) {
        clearInterval(fase2.casquinhaMovimentoId);
    }
    
    // Desativa a alavanca
    fase2.alavancaAtiva = false;
    
    // Mostra mensagem de vitória
    mostrarMensagemEspecial('Parabéns! Fase 2 Completa!', '#00FF00');
    
    // Aguarda 3 segundos e vai para a fase 3
    setTimeout(() => {
        pararCronometro();
        salvarEstadoJogo();
        window.location.href = 'fase3.html';
    }, 3000);
}

function gameOver() {
    // Para o movimento da casquinha
    if (fase2.casquinhaMovimentoId) {
        clearInterval(fase2.casquinhaMovimentoId);
    }
    
    // Desativa a alavanca
    fase2.alavancaAtiva = false;
    
    // Mostra mensagem de game over
    mostrarMensagemEspecial('Não foi dessa vez!', '#FF0000');
    
    // Aguarda 3 segundos e vai para recuperar vida
    setTimeout(() => {
        pararCronometro();
        salvarEstadoJogo();
        window.location.href = 'recuperar_vida.html';
    }, 3000);
}

function mostrarMensagemEspecial(mensagem, cor) {
    // Remove feedback anterior se existir
    const feedbackAnterior = document.getElementById('feedback-mensagem');
    if (feedbackAnterior) {
        feedbackAnterior.remove();
    }
    
    // Cria elemento para mensagem especial
    const feedback = document.createElement('div');
    feedback.id = 'feedback-mensagem';
    feedback.textContent = mensagem;
    feedback.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: ${cor};
        font-size: 36px;
        font-weight: bold;
        z-index: 100;
        text-align: center;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
        pointer-events: none;
    `;
    
    document.getElementById('areaJogo').appendChild(feedback);
}

// Limpa intervalos quando sair da página
window.addEventListener('beforeunload', function() {
    if (fase2.casquinhaMovimentoId) {
        clearInterval(fase2.casquinhaMovimentoId);
    }
});