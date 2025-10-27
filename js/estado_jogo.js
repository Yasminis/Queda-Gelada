// Guarda o estado atual do jogo: vidas, cronômetro e referência do intervalo
const game = {
  vidas: 3,           // número de vidas restantes
  tempo: 0,           // tempo decorrido em segundos
  timerId: null,       // referência do setInterval do cronômetro
  faseAtual: "fase1.html", // rastreia a fase atual para redirecionamento
  nomeJogador: null,   // Nome do jogador para o ranking

  // FASE 1 INVULNERABILIDADE CAMINHÃO
  invulneravel: false,
  invulTempo: 600, // ms
  invulIntervalId: null
};


// CRONÔMETRO

  //Inicia ou continua o cronômetro do jogo. - Chamar no início de cada fase.
  function iniciarCronometro() {

    // Carrega o estado ANTES de iniciar o cronômetro
    game.tempo = carregarEstadoJogo(); 
    atualizarTempo(); // Garante que o tempo carregado seja exibido

    // Se já houver cronômetro rodando, para ele
    if (game.timerId) clearInterval(game.timerId);

    // Inicia um intervalo que incrementa o tempo a cada 100ms
    game.timerId = setInterval(() => {
      game.tempo += 0.1; //soma 1s
      atualizarTempo(); //atualiza na tela

      // Salva o estado a cada 5 segundos para persistência
        if (Math.floor(game.tempo * 10) % 50 === 0) {
             salvarEstadoJogo();
        }
    }, 100);

  }

  // Atualiza a div do cronômetro
  function atualizarTempo() {

      // Seleciona a div com class "timer"
      const divTimer = document.querySelector(".timer");

    if (!divTimer) return;

    const minutos = Math.floor(game.tempo / 60);
    const segundos = Math.floor(game.tempo % 60);
    divTimer.textContent = `${String(minutos).padStart(2,'0')}:${String(segundos).padStart(2,'0')}`;
  }

  // Parar cronômetro
  function pararCronometro() {
    if (game.timerId) {
      clearInterval(game.timerId);
      game.timerId = null;
    }
  }


// VIDAS 

  //Reduz uma vida do jogador - Verifica game over
  function perderVida(caminhaoElement) {

    if (game.invulneravel) return; // Se estiver invulnerável, não perde vida
    
    if (game.vidas > 0) {
      game.vidas--;
      atualizarVidas();  // atualiza visual das vidas
      salvarEstadoJogo(); // Salva o novo estado de vidas
          
      // Efeito de invulnerabilidade e visual (usando o elemento passado)
      game.invulneravel = true;

      if (caminhaoElement) {

        // Limpa qualquer intervalo antigo por segurança
        if (game.invulIntervalId){
          clearInterval(game.invulIntervalId);
          caminhaoElement.style.filter = ''; // Garante que o filtro não fique preso
        } 
        
        let visivel = true;

        // INICIA O PISCAR VISUAL
        game.invulIntervalId = setInterval(() => {
          // Alterna entre o filtro escuro/saturado e o estado normal
          caminhaoElement.style.filter = visivel 
            ? 'brightness(0.5) saturate(0.6)' 
            : '';
          visivel = !visivel; // Inverte o estado
        }, 200); // Pisca a cada 200ms
      }
        
      // PARA A INVULNERABILIDADE E O PISCAR APÓS O TEMPO TOTAL 🚨
      setTimeout(() => { 
        game.invulneravel = false; // Fim da invulnerabilidade LÓGICA
            
        // Fim da invulnerabilidade VISUAL:
        if (game.invulIntervalId) {
          clearInterval(game.invulIntervalId); // Para o intervalo
          game.invulIntervalId = null;
        }
            
        // Garante que o caminhão volte ao estado normal (sem filtro)
        if (caminhaoElement) {
          caminhaoElement.style.filter = '';
          caminhaoElement.style.transition = ''; // Remove transições de filtro se houver
        }
      }, game.invulTempo); // Tempo total de 1000ms

      if (game.vidas === 0) {
        fimDoJogo();
      }
    }
  }

  // Adiciona uma vida (chamado no quiz se o jogador vencer)
  function recuperarVida() {
    if (game.vidas < 3) { 
        game.vidas++;
        atualizarVidas(); 
        
        // Salva o novo estado de vidas antes de redirecionar!
        salvarEstadoJogo();
    }

    // Para o cronômetro do quiz, caso ele esteja rodando
    if (game.timerId) clearInterval(game.timerId); 
  }

  //Game Over (chama a tela de escolha para o quiz)
  function fimDoJogo() {
      // Pausa o cronômetro do jogo
      if (game.timerId) clearInterval(game.timerId); 
      
      // Redireciona para a tela de escolha (quiz ou game over final)
      window.location.href = "recuperar_vida.html";
  }

  // Atualiza a div das vidas
    // 3 imagens <img> com ids: vida1, vida2, vida3

  function atualizarVidas() {
    for (let i = 1; i <= 3; i++) {
      const img = document.getElementById(`vida${i}`);
      if (!img) continue;

      img.src = i <= game.vidas
        ? "img/vida1.png" // vida restante
        : "img/vida0.png";   // vida perdida
    }
  }


// SALVAR E CARREGAR ESTADO

  // Salva o estado atual do jogo no localStorage
  function salvarEstadoJogo() {
      localStorage.setItem("estadoJogo", JSON.stringify({
          vidas: game.vidas,
          tempo: game.tempo,
          faseAtual: game.faseAtual,
          nomeJogador: game.nomeJogador
      }));
  }

  // Carrega o estado salvo (vidas e tempo) do localStorage
  function carregarEstadoJogo() {
    const estadoSalvo = localStorage.getItem("estadoJogo");
      
    // Tenta carregar o nome do usuário logado (ponte entre login e jogo)
    const emailLogado = localStorage.getItem("usuarioLogado");
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || {};
      
    if (estadoSalvo) {
      const estado = JSON.parse(estadoSalvo);
          
      // Carrega os valores no objeto game
      game.vidas = estado.vidas;
      game.tempo = estado.tempo;
      game.faseAtual = estado.faseAtual;
      game.nomeJogador = estado.nomeJogador || (emailLogado && usuarios[emailLogado] ? usuarios[emailLogado].username : null); // Carrega o nome se foi salvo antes
          
      // Atualiza o visual das vidas (se achou estado salvo)
      atualizarVidas(); 
          
      // Retorna o tempo carregado (para iniciarCronometro usar)
      return estado.tempo; 
    }

      // Se não houver estado salvo, mas houver login, usa o nome do login
    if (emailLogado && usuarios[emailLogado]) {
        game.nomeJogador = usuarios[emailLogado].username;
    }

    return 0; // Se não houver estado, retorna 0
  }

// VITÓRIA e DERROTA --- RANKING 

  const chave_resultado_final = 'resultadoFinal'; // Chave usada pelo ranking.js

  /**
   * Salva o resultado final (nome e tempo) no localStorage e redireciona para o ranking.
   * Chamada quando o jogador VENCE a última fase (fase3.html).
   */
  function salvarResultadoFinalVitoria() {
      // Garante que o estado mais recente está carregado
      carregarEstadoJogo(); 
      
      // Pausa o cronômetro
      if (game.timerId) clearInterval(game.timerId); 
      
      // Calcula o tempo total em segundos (arredonda para baixo)
      const tempoTotalEmSegundos = Math.floor(game.tempo); // Seu 'game.tempo' já está em segundos/decimal
      
      const estadoFinal = {
          nome: game.nomeJogador || "Convidado", 
          tempoTotal: tempoTotalEmSegundos,
          status: "vitoria"
      };

      localStorage.setItem(chave_resultado_final, JSON.stringify(estadoFinal));

      // Limpa o estado do jogo e o login (prepara para um novo jogador/jogo)
      localStorage.removeItem('estadoJogo'); 
      localStorage.removeItem('usuarioLogado'); 
      
      // Redireciona para o ranking
      window.location.href = "ranking.html";
  }

  function salvarResultadoFinalDerrota() {
 // Certifica-se de que o objeto 'game' está com o nome do jogador carregado
    carregarEstadoJogo();
    
    // Pausa o cronômetro (caso ainda estivesse rodando)
    pararCronometro();

    // Cria o objeto de estado de derrota
    const estadoDerrota = {
        nome: game.nomeJogador || "Convidado",
        status: "derrota", // Status de derrota
    };
    
    // Salva o resultado temporário para ser lido pelo ranking.js
    localStorage.setItem("resultadoFinal", JSON.stringify(estadoDerrota));

    // Limpa o estado do jogo (para começar um novo jogo limpo)
    localStorage.removeItem('estadoJogo');

    // Redireciona para o ranking
    window.location.href = "ranking.html";
  }
