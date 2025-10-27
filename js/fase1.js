game.faseAtual = "fase1.html"; 
iniciarCronometro();

// Configurações iniciais

const cenario = document.getElementById('cenario');
const areaJogo = document.getElementById('areaJogo');
const caminhao = document.getElementById('caminhao');
const obstaculosContainer = document.getElementById('obstaculos');

const limiteEsquerda = 285;
const limiteDireita = 995;

// Define a posição inicial do caminhão (no meio da rua)
let posX = 640; // posição horizontal inicial
const velocidadeCaminhao = 12; // pixels por movimento

// Escuta as teclas pressionadas
document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
        moverEsquerda();
    } else if (event.key === "ArrowRight") {
        moverDireita();
    }
});

// Função para mover para a esquerda
function moverEsquerda() {
    posX -= velocidadeCaminhao;
    if (posX < limiteEsquerda) {
        posX = limiteEsquerda; // impede sair da área
    }
    atualizarPosicao();
}

// Função para mover para a direita
function moverDireita() {
    posX += velocidadeCaminhao;
    if (posX + caminhao.width > limiteDireita) {
        posX = limiteDireita - caminhao.width; // impede sair da área
    }
    atualizarPosicao();
}

// Atualiza a posição visual do caminhão
function atualizarPosicao() {
    caminhao.style.left = posX + "px";
}

// iniciar quando a imagem do cenário carregar (para ter naturalWidth)
if (cenario.complete) start();
else cenario.addEventListener('load', start);

// Loop das casas (apenas movimento vertical / reciclagem)
(() => {
    const velocidadeCasas = 160; // px/s
    let casas = []; // { el, y, height }
    let tempoUltimaCasa = performance.now();

    function inicializarLoopCasas() {
        const casasEsquerda = Array.from(document.querySelectorAll('.casa-left'));
        const casasDireita = Array.from(document.querySelectorAll('.casa-right'));

        // se houver pares, posiciona segundo acima do primeiro para loop contínuo
        if (casasEsquerda.length >= 2) {
            const h = casasEsquerda[0].clientHeight || 800;
            casasEsquerda[0].style.top = '0px';
            casasEsquerda[1].style.top = (-h) + 'px';
        }
        if (casasDireita.length >= 2) {
            const h = casasDireita[0].clientHeight || 800;
            casasDireita[0].style.top = '0px';
            casasDireita[1].style.top = (-h) + 'px';
        }

        casas = Array.from(document.querySelectorAll('.casa')).map(el => {
            const top = parseFloat(getComputedStyle(el).top) || 0;
            return { el, y: top, height: el.clientHeight || 800 };
        });

        tempoUltimaCasa = performance.now();
    }

    function loopCasas(now) {
        const dt = Math.min((now - tempoUltimaCasa) / 1000, 0.05);
        tempoUltimaCasa = now;

        const containerH = areaJogo.clientHeight || window.innerHeight;

        for (const c of casas) {
            c.y += velocidadeCasas * dt;
            // quando sair totalmente para baixo, recicla subtraindo duas alturas (duas imagens por coluna)
            if (c.y > containerH + 50) {
                c.y -= c.height * 2;
            }
            c.el.style.top = Math.round(c.y) + 'px';
        }

        requestAnimationFrame(loopCasas);
    }

    // inicia o loop após a imagem do cenário estar pronta (não altera outros handlers)
    if (cenario.complete) {
        inicializarLoopCasas();
        requestAnimationFrame(loopCasas);
    } else {
        cenario.addEventListener('load', () => {
            inicializarLoopCasas();
            requestAnimationFrame(loopCasas);
        });
    }
})();

// Loop dos obstáculos (spawn aleatório alternando tipos)
(() => {
    const velocidadeObstaculos = 180; // px/s
    let obstaculos = []; // { el, y, height, speed }
    let tempoUltimoObstaculo = performance.now();
    let intervaloSpawn = 2000; // tempo entre spawns (ms)
    let proximoSpawn = 0;
    let ultimoTipo = 0; // 0 = buraco, 1 = poca

    function criarObstaculo() {
        // alterna tipo
        ultimoTipo = 1 - ultimoTipo;
        const img = document.createElement('img');
        img.className = 'obstaculo';
        img.src = ultimoTipo === 0 ? 'img/buraco.png' : 'img/poca.png';
        
        // Posições fixas: 2 na esquerda, 2 na direita
        const posicoesFixas = [
            limiteEsquerda + 10,  // esquerda 1
            limiteEsquerda + 180, // esquerda 2
            limiteDireita - 310,  // direita 1
            limiteDireita - 180   // direita 2
        ];
        
        // Escolhe aleatoriamente uma das 4 posições fixas
        const posicaoIndex = Math.floor(Math.random() * posicoesFixas.length);
        const x = posicoesFixas[posicaoIndex];
        
        img.style.left = x + 'px';
        img.style.top = (-200) + 'px'; // começa acima da tela
        obstaculosContainer.appendChild(img);

        // velocidade aleatória (+/- 20% da base)
        const speed = velocidadeObstaculos * (0.8 + Math.random() * 0.4);
        
        obstaculos.push({
            el: img,
            y: -200,
            height: 150,
            speed: speed
        });
    }

    function loopObstaculos(now) {
        const dt = Math.min((now - tempoUltimoObstaculo) / 1000, 0.05);
        tempoUltimoObstaculo = now;

        // spawn timer
        proximoSpawn -= dt * 1000;
        if (proximoSpawn <= 0) {
            criarObstaculo();
            // intervalo aleatório entre 1.5s e 3s
            proximoSpawn = intervaloSpawn * (0.75 + Math.random() * 0.75);
        }

        // move obstáculos existentes
        const containerH = areaJogo.clientHeight || window.innerHeight;
        
        for (let i = obstaculos.length - 1; i >= 0; i--) {
            const obs = obstaculos[i];
            obs.y += obs.speed * dt;
            obs.el.style.top = Math.round(obs.y) + 'px';

            // checa colisão com o caminhão (caixas com folga para tornar justo)
            try {
                const rectObs = obs.el.getBoundingClientRect();
                const rectTruck = caminhao.getBoundingClientRect();

                // reduzimos levemente as caixas para evitar "colisões já na borda"
                const shrink = 8; // px
                const obsRect = {
                    left: rectObs.left + shrink,
                    right: rectObs.right - shrink,
                    top: rectObs.top + shrink,
                    bottom: rectObs.bottom - shrink
                };
                const truckRect = {
                    left: rectTruck.left + shrink,
                    right: rectTruck.right - shrink,
                    top: rectTruck.top + shrink,
                    bottom: rectTruck.bottom - shrink
                };

                const colidiu = !(truckRect.left > obsRect.right ||
                                truckRect.right < obsRect.left ||
                                truckRect.top > obsRect.bottom ||
                                truckRect.bottom < obsRect.top);

                if (colidiu) {
                    // colidiu: remove o obstáculo e aplica dano
                    obs.el.remove();
                    obstaculos.splice(i, 1);

                    // Se game.vidas <= 0, ela fará o redirecionamento para recuperar_vida.html
                    perderVida(caminhao); // Passamos o caminhão para o efeito visual
                    
                    // continue (já removemos esse obstáculo)
                    continue;
                }
            } catch (e) {
                // se der erro com getBoundingClientRect (elemento não no DOM), ignore
            }

            // remove quando sair da tela
            if (obs.y > containerH + 200) {
                obs.el.remove();
                obstaculos.splice(i, 1);
            }
        }
        requestAnimationFrame(loopObstaculos);
    }

    // inicia junto com o resto do jogo
    if (cenario.complete) {
        requestAnimationFrame(loopObstaculos);
    } else {
        cenario.addEventListener('load', () => {
            requestAnimationFrame(loopObstaculos);
        });
    }
})();

// Loop das decorações (spawn alternado entre lados)
(() => {
    const velocidadeDecoracoes = 140; // px/s
    let decoracoes = []; // { el, y, speed }
    let tempoUltimaDecoracao = performance.now();
    let intervaloSpawn = 3000; // tempo entre spawns (ms)
    let proximoSpawn = 1500; // começa após 1.5s
    let ladoAtual = 'left'; // alterna entre 'left' e 'right'

    function criarDecoracao() {
        // alterna entre placa e hidrante baseado no lado
        const tipo = ladoAtual === 'left' ? 'placa' : 'hidrante';
        const template = document.getElementById(tipo);
        if (!template) return;

        const img = document.createElement('img');
        img.src = template.src;
        img.className = 'decoracao';
        
        // Posições fixas para cada lado
        let x;
        if (ladoAtual === 'left') {
            x = limiteEsquerda - 110; // posição fixa na esquerda
        } else {
            x = limiteDireita + 45; // posição fixa na direita
        }
        
        img.style.position = 'absolute';
        img.style.left = x + 'px';
        img.style.top = (-100) + 'px';
        img.style.width = tipo === 'placa' ? '80px' : '60px';
        img.style.display = 'block';
        areaJogo.appendChild(img);

        // alterna lado para próximo spawn
        ladoAtual = ladoAtual === 'left' ? 'right' : 'left';

        decoracoes.push({
            el: img,
            y: -100,
            speed: velocidadeDecoracoes * (0.9 + Math.random() * 0.2)
        });
    }

    function loopDecoracoes(now) {
        const dt = Math.min((now - tempoUltimaDecoracao) / 1000, 0.05);
        tempoUltimaDecoracao = now;

        // spawn timer
        proximoSpawn -= dt * 1000;
        if (proximoSpawn <= 0) {
            criarDecoracao();
            // intervalo entre 2.5s e 3.5s
            proximoSpawn = intervaloSpawn * (0.83 + Math.random() * 0.34);
        }

        // move decorações existentes
        const containerH = areaJogo.clientHeight || window.innerHeight;
        
        for (let i = decoracoes.length - 1; i >= 0; i--) {
            const dec = decoracoes[i];
            dec.y += dec.speed * dt;
            dec.el.style.top = Math.round(dec.y) + 'px';

            // remove quando sair da tela
            if (dec.y > containerH + 100) {
                dec.el.remove();
                decoracoes.splice(i, 1);
            }
        }

        requestAnimationFrame(loopDecoracoes);
    }

    // inicia junto com o resto do jogo
    if (cenario.complete) {
        requestAnimationFrame(loopDecoracoes);
    } else {
        cenario.addEventListener('load', () => {
            requestAnimationFrame(loopDecoracoes);
        });
    }
})();

// Função de inicialização
function start() {
    const caminhaoW = caminhao.clientWidth || parseInt(getComputedStyle(caminhao).width) || 190;
    posX = Math.round((limiteEsquerda + limiteDireita - caminhaoW) / 2);
    atualizarPosicao();
}