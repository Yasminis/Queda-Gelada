game.faseAtual = "fase3.html"; 
// Cronômetro será iniciado após a contagem regressiva

// Estado da Fase 3
const fase3 = {
    cestaPosicaoX: 50, // Posição inicial da cesta em % (centro)
    cestaVelocidade: 0.7, // Velocidade lenta de movimento
    limiteEsquerdo: 13.3, // Limite esquerdo baseado do mapeamento (45px de 1280px = ~3.5%)
    limiteDireito: 86.4, // Limite direito baseado no mapeamento (1232px de 1280px = ~96.2%)
    teclasPress: {},
    sorvetes: [], // Array de sorvetes caindo
    sorvetesNaCesta: [], // Array de sorvetes coletados na cesta
    sorvetesNecessarios: 15, // Quantidade necessária para passar de fase
    proximoSorvete: 1, // Próximo ID de sorvete a ser gerado
    intervaloChuva: null, // Intervalo para gerar sorvetes
    animacao: null, // Intervalo de animação
    proximaCorVerde: true, // Alterna entre verde e rosa
    bolasImagems: {
        rosa: ['bola_rosa1.png', 'bola_rosa2.png', 'bola_rosa3.png', 'bola_rosa4.png', 'bola_rosa5.png'],
        verde: ['bola_verde1.png', 'bola_verde2.png', 'bola_verde3.png', 'bola_verde4.png', 'bola_verde5.png']
    }
};

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    console.log('Iniciando Fase 3');
    carregarEstadoJogo();
    atualizarVidas();
    atualizarContadorSorvetes();
    posicionarCesta();
    iniciarContagemRegressiva();
});

function iniciarContagemRegressiva() {
    const instrucoes = document.getElementById('instrucoes');
    let contador = 3;
    
    // Cria elemento da contagem regressiva no centro da tela
    const contagemElement = document.createElement('div');
    contagemElement.id = 'contagem-regressiva';
    contagemElement.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: white;
        font-size: 48px;
        font-weight: bold;
        text-align: center;
        z-index: 100;
        text-shadow: 3px 3px 6px rgba(0,0,0,0.8);
        background: rgba(0,0,0,0.6);
        padding: 20px 40px;
        border-radius: 15px;
    `;
    document.getElementById('areaJogo').appendChild(contagemElement);
    
    // Atualiza a contagem no centro da tela
    function atualizarContagem() {
        if (contador > 0) {
            contagemElement.textContent = contador;
        } else {
            contagemElement.textContent = 'COMEÇAR!';
        }
        
        contador--;
        
        if (contador >= -1) {
            setTimeout(atualizarContagem, 1000);
        } else {
            // Remove a contagem e as instruções, inicia o jogo E o cronômetro
            contagemElement.remove();
            if (instrucoes) {
                instrucoes.style.display = 'none';
            }
            iniciarCronometro(); // Inicia o cronômetro AGORA
            configurarControles();
            iniciarChuvaDeSorvetes();
            console.log('Jogo iniciado!');
        }
    }
    
    // Inicia a contagem
    atualizarContagem();
}

function posicionarCesta() {
    const cestaContainer = document.getElementById('cestaContainer');
    
    if (cestaContainer) {
        cestaContainer.style.left = fase3.cestaPosicaoX + '%';
        console.log('Cesta posicionada em:', fase3.cestaPosicaoX + '%');
    }
}

function configurarControles() {
    // Detecta teclas pressionadas
    document.addEventListener('keydown', function(event) {
        fase3.teclasPress[event.key] = true;
        console.log('Tecla pressionada:', event.key);
    });
    
    // Detecta teclas soltas
    document.addEventListener('keyup', function(event) {
        fase3.teclasPress[event.key] = false;
    });
    
    // Loop de movimento da cesta (~60 FPS)
    setInterval(moverCesta, 16);
}

function iniciarChuvaDeSorvetes() {
    // Gera um sorvete a cada 2-3 segundos
    fase3.intervaloChuva = setInterval(gerarSorvete, 2500);
    
    // Inicia a animação de queda dos sorvetes (~60 FPS)
    fase3.animacao = setInterval(animarSorvetes, 16);
}

function gerarSorvete() {
    // Define margem de segurança (8% de cada lado)
    const margemSeguranca = 8;
    const limiteEsquerdoComMargem = fase3.limiteEsquerdo + margemSeguranca;
    const limiteDireitoComMargem = fase3.limiteDireito - margemSeguranca;
    
    // Posição X aleatória dentro da área de jogo com margem de segurança
    const posX = Math.random() * (limiteDireitoComMargem - limiteEsquerdoComMargem) + limiteEsquerdoComMargem;
    
    // Alterna entre verde e rosa
    const corEscolhida = fase3.proximaCorVerde ? 'verde' : 'rosa';
    fase3.proximaCorVerde = !fase3.proximaCorVerde; // Alterna para a próxima
    
    // Cria elemento do sorvete
    const sorvete = document.createElement('img');
    sorvete.id = 'sorvete-' + fase3.proximoSorvete;
    sorvete.src = 'img/' + fase3.bolasImagems[corEscolhida][0]; // Começa com estágio 1
    sorvete.style.cssText = `
        position: absolute;
        top: -50px;
        left: ${posX}%;
        width: 80px;
        height: auto;
        z-index: 10;
        transform: translateX(-50%);
    `;
    
    // Insere no container de sorvetes em vez do areaJogo
    const containerSorvetes = document.getElementById('sorvetes');
    if (containerSorvetes) {
        containerSorvetes.appendChild(sorvete);
    } else {
        document.getElementById('areaJogo').appendChild(sorvete);
    }
    
    // Adiciona ao array de sorvetes ativos
    const novoSorvete = {
        id: fase3.proximoSorvete,
        elemento: sorvete,
        posX: posX,
        posY: -50,
        estagio: 1,
        cor: corEscolhida,
        velocidade: 8,
        naCesta: false,
        offsetNaCesta: 0 // Offset relativo à posição da cesta
    };
    
    fase3.sorvetes.push(novoSorvete);
    fase3.proximoSorvete++;
}

function animarSorvetes() {
    // Loop reverso para evitar problemas com splice
    for (let i = fase3.sorvetes.length - 1; i >= 0; i--) {
        const sorvete = fase3.sorvetes[i];
        
        if (!sorvete.naCesta) {
            // Move o sorvete para baixo
            sorvete.posY += sorvete.velocidade;
            sorvete.elemento.style.top = sorvete.posY + 'px';
            
            // Verifica colisão com a cesta
            if (verificarColisaoComCesta(sorvete)) {
                capturarSorvete(sorvete);
                console.log('Sorvete capturado na posição Y:', sorvete.posY);
            }
            
            // Remove sorvetes que saíram da tela e reduz vida
            if (sorvete.posY > 650) {
                console.log('Sorvete perdido! Perdendo vida...'); // Debug
                sorvete.elemento.remove();
                fase3.sorvetes.splice(i, 1);
                perderVidaPorSorvete();
            }
        } else {
            // Move sorvete junto com a cesta
            const novaPosX = fase3.cestaPosicaoX + sorvete.offsetNaCesta;
            sorvete.elemento.style.left = novaPosX + '%';
        }
        
        // Atualiza estágio do sorvete baseado na posição Y
        if (fase3.sorvetes[i]) { // Verifica se ainda existe após possível splice
            atualizarEstagioSorvete(fase3.sorvetes[i]);
        }
    }
}

function verificarColisaoComCesta(sorvete) {
    // Converte posição da cesta de % para pixels
    const cestaCentroXPixels = (fase3.cestaPosicaoX / 100) * 1280;
    const sorveteXPixels = (sorvete.posX / 100) * 1280;
    
    // Área de colisão mais difícil: menor que a cesta real
    const cestaEsquerdaX = cestaCentroXPixels - 90; // Área mais restrita horizontalmente
    const cestaDireitaX = cestaCentroXPixels + 90;  // 180px total em vez de 250px
    const cestaTopoY = 530; // Área mais restrita verticalmente
    const cestaFundoY = 570; // 40px de altura em vez de 80px
    
    // Verifica se o sorvete está dentro da área restrita da cesta
    return (sorveteXPixels >= cestaEsquerdaX && 
            sorveteXPixels <= cestaDireitaX && 
            sorvete.posY >= cestaTopoY && 
            sorvete.posY <= cestaFundoY);
}

function capturarSorvete(sorvete) {
    sorvete.naCesta = true;
    sorvete.offsetNaCesta = sorvete.posX - fase3.cestaPosicaoX; // Calcula offset relativo
    
    // Remove o sorvete do local atual
    sorvete.elemento.remove();
    
    // Cria novo elemento dentro do container da cesta
    const sorveteCapturado = document.createElement('img');
    sorveteCapturado.src = 'img/' + fase3.bolasImagems[sorvete.cor][4]; // Estágio 5
    // Posiciona o sorvete relativo ao container da cesta
    const offsetXPixels = sorvete.offsetNaCesta * 12.8; // Converte % para pixels
    
    sorveteCapturado.style.cssText = `
        position: absolute;
        top: 30px;
        left: calc(50% + ${offsetXPixels}px);
        width: 80px;
        height: auto;
        transform: translateX(-50%);
        pointer-events: none;
    `;
    
    // Insere no container específico dos sorvetes capturados
    document.getElementById('sorvetesCapturados').appendChild(sorveteCapturado);
    
    // Atualiza referência
    sorvete.elemento = sorveteCapturado;
    sorvete.estagio = 5;
    
    // Adiciona à lista de sorvetes capturados
    fase3.sorvetesNaCesta.push(sorvete);
    
    // Atualiza o contador na tela
    atualizarContadorSorvetes();
    
    console.log('Sorvete capturado! Total:', fase3.sorvetesNaCesta.length);
    
    // Verifica condição de vitória (15 sorvetes)
    if (fase3.sorvetesNaCesta.length >= fase3.sorvetesNecessarios) {
        jogadorVenceuFase3();
    }
}

function atualizarEstagioSorvete(sorvete) {
    if (!sorvete.naCesta) {
        // Durante a queda: animação vai do estágio 1 ao 4
        const progressoY = Math.max(0, sorvete.posY + 50) / 700; // Normaliza de 0 a 1
        const novoEstagio = Math.min(4, Math.max(1, Math.ceil(progressoY * 4)));
        
        if (novoEstagio !== sorvete.estagio) {
            sorvete.estagio = novoEstagio;
            sorvete.elemento.src = 'img/' + fase3.bolasImagems[sorvete.cor][novoEstagio - 1];
        }
    }
}

function moverCesta() {
    let novaPosicao = fase3.cestaPosicaoX;
    
    // Movimento para esquerda
    if (fase3.teclasPress['ArrowLeft'] || fase3.teclasPress['a'] || fase3.teclasPress['A']) {
        novaPosicao -= fase3.cestaVelocidade;
    }
    
    // Movimento para direita
    if (fase3.teclasPress['ArrowRight'] || fase3.teclasPress['d'] || fase3.teclasPress['D']) {
        novaPosicao += fase3.cestaVelocidade;
    }
    
    // Limita dentro da área mapeada
    if (novaPosicao < fase3.limiteEsquerdo) {
        novaPosicao = fase3.limiteEsquerdo;
    } else if (novaPosicao > fase3.limiteDireito) {
        novaPosicao = fase3.limiteDireito;
    }
    
    // Atualiza posição se houve mudança
    if (novaPosicao !== fase3.cestaPosicaoX) {
        fase3.cestaPosicaoX = novaPosicao;
        posicionarCesta();
    }
}

function jogadorVenceuFase3() {
    // Para a chuva de sorvetes e animações
    if (fase3.intervaloChuva) {
        clearInterval(fase3.intervaloChuva);
    }
    if (fase3.animacao) {
        clearInterval(fase3.animacao);
    }
    
    // Mostra mensagem de vitória
    const mensagemVitoria = document.createElement('div');
    mensagemVitoria.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: white;
        font-size: 36px;
        font-weight: bold;
        text-align: center;
        z-index: 100;
        text-shadow: 3px 3px 6px rgba(0,0,0,0.8);
        background: rgba(0,150,0,0.8);
        padding: 30px 50px;
        border-radius: 15px;
    `;
    mensagemVitoria.textContent = `PARABÉNS!\nVocê coletou ${fase3.sorvetesNecessarios} sorvetes!`;
    document.getElementById('areaJogo').appendChild(mensagemVitoria);
    
    // Aguarda 3 segundos antes de ir para o ranking
    setTimeout(() => {
        salvarResultadoFinalVitoria(); // Chama a função para salvar o resultado e ir para o ranking
    }, 3000);
}

function atualizarContadorSorvetes() {
    let contador = document.getElementById('contador-sorvetes');
    if (!contador) {
        // Cria o contador se não existir
        contador = document.createElement('div');
        contador.id = 'contador-sorvetes';
        document.getElementById('areaJogo').appendChild(contador);
    }
    
    contador.textContent = `Sorvetes: ${fase3.sorvetesNaCesta.length}/${fase3.sorvetesNecessarios}`;
}

function perderVidaPorSorvete() {
    console.log('Função perderVidaPorSorvete chamada!'); // Debug
    
    // Reduz vida quando um sorvete cai no chão
    if (game.vidas > 0) {
        game.vidas--;
        atualizarVidas();
        salvarEstadoJogo();
        
        console.log('Vida perdida! Vidas restantes:', game.vidas);
        
        // Verifica se perdeu todas as vidas
        if (game.vidas <= 0) {
            console.log('Game Over!'); // Debug
            gameOver();
        }
    } else {
        console.log('Já sem vidas!'); // Debug
    }
}