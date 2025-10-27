        

        // PARTE DOS PIXELS NA TELA 

        // Pega a "caixa" invisível onde os quadradinhos vão aparecer
        const container = document.querySelector(".pixel-container");

        // Função que escolhe um número aleatório entre o valor mínimo e máximo
        function random(min, max) {
            return Math.random() * (max - min) + min;
        }

        // Função que escolhe um ponto aleatório numa "faixa" ao redor do centro da tela
        function getRandomPointAroundCenter(centerX, centerY, minDist, maxDist) {
            // Escolhe um ângulo aleatório para a direção (de 0 a 360 graus)
            const angle = random(0, 2 * Math.PI);

            // Escolhe uma distância aleatória entre o mínimo e máximo da faixa
            const distance = random(minDist, maxDist);

            // Calcula a posição horizontal (x) usando o ângulo e distância
            const x = centerX + distance * Math.cos(angle);

            // Calcula a posição vertical (y) usando o ângulo e distância
            const y = centerY + distance * Math.sin(angle);

            // Retorna o ponto escolhido (x e y)
            return { x, y };
        }

        // Função que cria um quadradinho e o faz se mexer na tela
        function createPixel() {
            // Cria um quadradinho novo na página
            const pixel = document.createElement("div");

            // Aplica a classe para que o quadradinho tenha estilo e animação
            pixel.classList.add("pixel");

            // Escolhe um tamanho aleatório para o quadradinho (entre 5 e 35 pixels)
            const size = random(5, 35);

            // Define a largura do quadradinho com o tamanho escolhido
            pixel.style.width = `${size}px`;

            // Define a altura do quadradinho com o tamanho escolhido
            pixel.style.height = `${size}px`;

            // Cores possíveis que o quadradinho pode ter
            const colors = ["#FFA3A5", "#C4274D", "#EEFF9F", "#798F13"];

            // Escolhe uma cor aleatória para o quadradinho
            pixel.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

            // Pega o ponto central da tela (meio da janela)
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;

            // Escolhe um dos quatro lados da tela para o quadradinho começar
            const side = Math.floor(Math.random() * 4);

            // Variáveis para guardar a posição inicial do quadradinho
            let x, y;

            // Define a posição inicial do quadradinho, um pouco fora da tela, dependendo do lado escolhido
            switch (side) {
                case 0: // Começa no topo, com posição horizontal aleatória
                    x = random(0, window.innerWidth);
                    y = -size;  // Um pouco acima da tela
                    break;
                case 1: // Começa no lado direito, com posição vertical aleatória
                    x = window.innerWidth + size; // Um pouco fora da tela à direita
                    y = random(0, window.innerHeight);
                    break;
                case 2: // Começa no fundo (parte de baixo), posição horizontal aleatória
                    x = random(0, window.innerWidth);
                    y = window.innerHeight + size; // Um pouco fora da tela embaixo
                    break;
                case 3: // Começa no lado esquerdo, posição vertical aleatória
                    x = -size; // Um pouco fora da tela à esquerda
                    y = random(0, window.innerHeight);
                    break;
            }

            // Define o mínimo e máximo da distância que o quadradinho vai chegar longe do centro
            // Assim eles não ficam todos juntinhos no meio
            const minDistanceFromCenter = 150;
            const maxDistanceFromCenter = 400;

            // Pega um ponto aleatório nessa área ao redor do centro da tela
            const target = getRandomPointAroundCenter(centerX, centerY, minDistanceFromCenter, maxDistanceFromCenter);

            // Calcula a distância que o quadradinho vai se mexer na horizontal
            const dx = `${target.x - x}px`;

            // Calcula a distância que o quadradinho vai se mexer na vertical
            const dy = `${target.y - y}px`;

            // Coloca o quadradinho na posição inicial (fora da tela)
            pixel.style.left = `${x}px`;
            pixel.style.top = `${y}px`;

            // Diz para o quadradinho para onde ele deve se mexer, usando variáveis CSS
            pixel.style.setProperty('--dx', dx);
            pixel.style.setProperty('--dy', dy);

            // Define quanto tempo a animação dura, entre 5 e 9 segundos
            const duration = random(5, 9);
            pixel.style.animationDuration = `${duration}s`;

            // Coloca o quadradinho dentro da "caixa invisível" para aparecer na tela
            container.appendChild(pixel);

            // Depois que a animação termina, remove o quadradinho da página para não ficar pesado
            setTimeout(() => {
                pixel.remove();
            }, duration * 1000);
        }

        // Cria 3 quadradinhos novos a cada 400 milissegundos para manter a animação viva
        setInterval(() => {
            for (let i = 0; i < 3; i++) {
                createPixel();
            }
        }, 400);