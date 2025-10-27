carregarEstadoJogo();

const telaInicial = document.getElementById('tela-inicial-quiz');

setTimeout(() => {
    // Faz sumir com fade
    telaInicial.style.opacity = 0;
    setTimeout(() => {
        telaInicial.style.display = 'none'; // remove do layout
        iniciarQuiz(); // inicia o quiz só depois da tela sumir
    }, 1000); // tempo do fade
}, 2700); // tempo que a tela inicial fica visível



// Array contendo as perguntas, respostas e a resposta correta para cada pergunta
const perguntas = [
    //MRU

    {
        pergunta: "(Cefet - MG - 2018) Dois amigos, Pedro e Francisco, planejam fazer um passeio de bicicleta e combinam encontrarem-se no meio do caminho. Pedro fica parado no local marcado, aguardando a chegada do amigo. Francisco passa pelo ponto de encontro com uma velocidade constante de 9,0 m/s. No mesmo instante, Pedro começa a se mover com uma aceleração também constante de 0,30 m/s2. A distância percorrida por Pedro até alcançar Francisco, em metros, é igual a",
        respostas: ["270m", "60m", "540m", "30m"],
        correta: "540m"
    },

    {
        pergunta: "(UFMG) Um automóvel viaja a 20 Km/h durante a primeira hora e a 30Km/h nas duas horas seguintes. Sua velocidade média durante as três primeiras horas, em km/h, é aproximadamente:",
        respostas: ["27km/h", "25km/h", "30km/h", "20km/h"],
        correta: "27km/h"
    },

    {
        pergunta: "Um observador percebe que um veículo, inicialmente a uma distância de 30 m, afasta-se com velocidade constante de 90 km/h. Em relação a esse movimento. Em qual instante de tempo esse veículo estará na posição 80 m?",
        respostas: ["2s", "5s", "3s", "6s"],
        correta: "2s"
    },

    {
        pergunta: "(Mackenzie) Uma partícula descreve um movimento retilíneo uniforme, segundo um referencial inercial. A equação horária da posição, com dados no S . I., é x = - 2 + 5 t. Neste caso podemos afirmar que a velocidade escalar da partícula é:",
        respostas: ["- 2 m/s e o movimento é retrógrado", "- 2 m/s e o movimento é progressivo.", "5 m/s e o movimento é progressivo", "5 m/s e o movimento é retrógrado"],
        correta: "5 m/s e o movimento é progressivo"
    },

    //MRUV

    {
        pergunta: "Uma bike speed atingiu uma velocidade final de 30 m/s após 4 segundos, com uma aceleração de 7 m/s2. A partir dessas informações, calcule a sua velocidade inicial.",
        respostas: ["1m/s", "2m/s", "3m/s", "4m/s"],
        correta: "2m/s"
    },

    {
        pergunta: "Em uma competição de corrida, uma pessoa chegou à linha de chegada com uma velocidade de 10 m/s. Considerando que a sua aceleração foi de 0,4 m/s2, qual era o tamanho do percurso?",
        respostas: ["125m", "187m", "203m", "256m"],
        correta: "125m"
    },

    {
        pergunta: "Um carro movia-se, em linha reta, com velocidade de 20 m/s quando o motorista pisou nos freios fazendo o carro parar em 5s. A aceleração do carro nesse intervalo de tempo foi de:",
        respostas: ["4m/s²", "3m/s²", "5m/s²", "1m/s²"],
        correta: "4m/s²"
    },

    {
        pergunta: "(PUC-RS) Muitos acidentes acontecem nas estradas porque o motorista não consegue frear seu carro antes de colidir com o que está à sua frente. Analisando as características técnicas, fornecidas por uma revista especializada, encontra-se a informação de que um determinado carro consegue diminuir sua velocidade, em média, 5,0 m/s a cada segundo. Se a velocidade inicial desse carro for 90,0 km/h (25,0 m/s), a distância necessária para ele conseguir parar será de, aproximadamente,",
        respostas: ["18,5m", "62,5m", "45m.", "31,5m"],
        correta: "62,5m"
    },

];


// Variáveis para armazenar o índice da pergunta atual, a pontuação e as 5 perguntas aleatórias do quiz
let perguntasQuiz = [];
let indicePerguntaAtual = 0;
let pontuacao = 0;

// Selecionando os elementos HTML que serão manipulados pelo JavaScript
const elementoPergunta = document.getElementById("pergunta");
const botoesResposta = document.querySelectorAll(".alternativa");
const botaoProximo = document.getElementById("proxima");
const containerResultado = document.getElementById("resultado");
const elementoPontuacao = document.getElementById("pontuacao");

const containerPergunta = document.querySelector(".pergunta-container");
const containerAlternativas = document.querySelector(".alternativas-container");
const elementoTextoResultado = document.getElementById("texto-resultado");
const botaoRedirecionamento = document.getElementById("btn-redirecionamento");

//Funções para embaralhar o quiz 

/** 
    * @param {Array} array 
    * @returns {Array}
*/


function embaralharArray(array) {

    for (let i = array.length - 1; i > 0; i--) {

        // Escolhe um índice aleatório 'j' entre 0 e 'i'
        const j = Math.floor(Math.random() * (i + 1));

        // Troca o elemento atual (i) com o elemento aleatório (j)
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}



function selecionarPerguntasAleatorias() {

    // Cria uma cópia do array original para não modificá-lo
    const copiaPerguntas = [...perguntas];

    // Embaralha as perguntas originais para facilitar a seleção
    embaralharArray(copiaPerguntas);

    // Seleciona apenas as 5 primeiras NUMERO_DE_PERGUNTAS
    perguntasQuiz = copiaPerguntas.slice(0, 5).map(pergunta => {

        // Para cada pergunta selecionada, cria uma cópia
        const perguntaEmbaralhada = { ...pergunta
        };

        // E embaralha as alternativas dessa cópia
        perguntaEmbaralhada.respostas = embaralharArray([...pergunta.respostas]);
        return perguntaEmbaralhada;
    });
}



// Função para iniciar o quiz, exibindo a primeira pergunta
function iniciarQuiz() {

    selecionarPerguntasAleatorias();

    indicePerguntaAtual = 0;
    pontuacao = 0;
    botaoProximo.style.display = "none";
    containerResultado.style.display = "none";
    exibirPergunta();
}

// Função para exibir a pergunta atual e as respostas
function exibirPergunta() {
    
    resetarEstado(); // Reseta o estado dos botões a cada nova pergunta
    const perguntaAtual = perguntasQuiz[indicePerguntaAtual]; // Obtém a pergunta atual
    elementoPergunta.innerText = perguntaAtual.pergunta; // Exibe a pergunta

    // Exibe as respostas nos botões
    botoesResposta.forEach((botao, index) => {
        botao.innerText = perguntaAtual.respostas[index];

        botao.removeEventListener("click", selecionarResposta); // remove o evento click
        botao.addEventListener("click", selecionarResposta); // Adiciona o evento de clique
    });
}

// Função para resetar o estado dos botões entre as perguntas
function resetarEstado() {
    botaoProximo.style.display = "none"; // Esconde o botão de próxima pergunta
    botoesResposta.forEach(botao => {
        botao.disabled = false; // Habilita os botões de alternativa
        botao.classList.remove("correto", "incorreto"); // Remove as classes de estilo de resposta
    });
}

// Função para processar a resposta selecionada pelo usuário
function selecionarResposta(e) {
    const botaoSelecionado = e.target; // Identifica o botão clicado
    const respostaCorreta = botaoSelecionado.innerText === perguntasQuiz[indicePerguntaAtual].correta; // Verifica se a resposta está correta

    if (respostaCorreta) {
        botaoSelecionado.classList.add("correto"); // Aplica estilo de resposta correta
        pontuacao++; // Incrementa a pontuação
    } else {
        botaoSelecionado.classList.add("incorreto"); // Aplica estilo de resposta incorreta
    }

    // Desativa todos os botões de resposta após a seleção
    botoesResposta.forEach(botao => botao.disabled = true);

    botaoProximo.style.display = "block"; // Exibe o botão para ir para a próxima pergunta
}

// Função para exibir o resultado final do quiz
function exibirResultado() {

    // Atualiza a interface para a tela final

    containerPergunta.style.display = "none"; 
    containerAlternativas.style.display = "none"; 
    botaoProximo.style.display = "none";
    botoesResposta.forEach(botao => botao.style.display = "none");

    containerResultado.style.display = "block"; // Exibe o resultado

    // Verifica se o jogador acertou pelo menos 3 perguntas
    if (pontuacao >= 3) {  // Se acertou 3 ou mais, recupera uma vida
        
        // Chamada para a função em estado_jogo.js para adicionar uma vida
        recuperarVida(); 
        
        elementoTextoResultado.innerText =`Parabéns! Você acertou ${pontuacao} questões de 5 e recuperou uma vida.`;
        
        botaoRedirecionamento.innerText = "Voltar para fase";
        botaoRedirecionamento.classList.add("correto"); // Opcional: Estilo verde para sucesso

        // Define a ação do botão para retornar à fase salva
        botaoRedirecionamento.onclick = () => {
             window.location.href = game.faseAtual; 
        }

    } else { // Se acertou menos de 3, falha no quiz

        elementoTextoResultado.innerText = `Infelizmente, você acertou apenas ${pontuacao} de 5 questões. Você perdeu o jogo.`;
        
        botaoRedirecionamento.innerText = "Ver posição no ranking";
        botaoRedirecionamento.classList.add("incorreto"); // Opcional: Estilo vermelho para falha
        
        // Define a ação do botão para ir para a tela Game Over
        botaoRedirecionamento.onclick = () => {
            salvarResultadoFinalDerrota(); 
        };
    }

    // Exibe o botão de redirecionamento
    botaoRedirecionamento.style.display = "block";

}

// Evento para avançar para a próxima pergunta
botaoProximo.addEventListener("click", () => {
    indicePerguntaAtual++; // Avança para a próxima pergunta
    if (indicePerguntaAtual < 5) {
        exibirPergunta(); // Exibe a próxima pergunta
    } else {
        exibirResultado(); // Exibe o resultado final quando as perguntas acabarem
    }
});

// Inicializa o quiz ao carregar a página
iniciarQuiz();