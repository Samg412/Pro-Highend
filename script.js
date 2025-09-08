const produtos = [
  {
    id: "mouse-gamer-rgb",
    nome: "Mouse Gamer RGB",
    preco: "R$ 199,90",
    imagens: ["img/mouse1.jpg", "img/mouse2.jpg", "img/mouse3.jpg"],
    pagina: "mouse-gamer-rgb.html"
  },
  {
    id: "teclado-mecanico-pro",
    nome: "Teclado Mecânico Pro",
    preco: "R$ 349,90",
    imagens: ["img/teclado1.jpg", "img/teclado2.jpg", "img/teclado3.jpg"],
    pagina: "teclado-mecanico-pro.html"
  },
  {
    id: "headset-surround-7-1",
    nome: "Headset Surround 7.1",
    preco: "R$ 299,90",
    imagens: ["img/headset1.jpg", "img/headset2.jpg"],
    pagina: "headset-surround-7-1.html"
  },
  {
    id: "cadeira-gamer-ultracomfort",
    nome: "Cadeira Gamer UltraComfort",
    preco: "R$ 1.199,90",
    imagens: ["img/cadeira1.jpg", "img/cadeira2.jpg", "img/cadeira3.jpg"],
    pagina: "cadeira-gamer-ultracomfort.html"
  }
];

const barraPesquisa = document.getElementById("barraPesquisa");
const suggestions = document.getElementById("suggestions");
const containerProdutos = document.getElementById("produtos"); // Este pode ser null na index.html
const formPesquisa = document.getElementById("formPesquisa");
const logoArea = document.querySelector('.logo-area');

// Variáveis para controlar o carrossel automático
let currentImageIndex = {}; // Armazena o índice da imagem atual para cada card
let intervalIds = {}; // Armazena os IDs dos intervalos para poder limpá-los

if (logoArea) {
    logoArea.addEventListener('click', () => {
        window.location.href = 'index.html';
    });
}

function highlightMatch(text, query) {
  if (!query) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')})`, "gi");
  return text.replace(regex, '<span class="highlight">$1</span>');
}

function renderProdutos(lista) {
  // Apenas renderiza os produtos se o containerProdutos existir (ou seja, estamos em produtos.html)
  if (!containerProdutos) return; 

  containerProdutos.innerHTML = "";

  lista.forEach((produto) => {
    const card = document.createElement("div");
    card.className = "card";

    // Adiciona um atributo customizado para guardar a imagem principal original
    card.setAttribute('data-original-image', produto.imagens[0]);
    card.setAttribute('data-product-id', produto.id); // Adiciona ID para controle do carrossel

    card.innerHTML = `
      <img src="${produto.imagens[0]}" alt="${produto.nome}" class="card-main-img" />
      <h3>${produto.nome}</h3>
      <p>${produto.preco}</p>
      <button onclick="window.location.href='${produto.pagina}'">Comprar</button>
      <div class="card-thumbnail-preview">
        </div>
    `;

    const previewContainer = card.querySelector('.card-thumbnail-preview');
    const cardMainImg = card.querySelector('.card-main-img'); // Referência à imagem principal do card

    if (produto.imagens.length > 1) { // Só mostra miniaturas e carrossel se houver mais de uma imagem
        produto.imagens.forEach((imgSrc, index) => {
            const thumb = document.createElement('img');
            thumb.src = imgSrc;
            thumb.alt = `Miniatura de ${produto.nome} ${index + 1}`;
            thumb.classList.add('card-thumb-item');
            if (index === 0) { // A primeira bolinha já começa ativa (estado original)
                thumb.classList.add('active-thumb-catalog');
            }

            // Ao clicar na miniatura, para o carrossel e mostra aquela imagem
            thumb.addEventListener('click', (e) => {
                e.stopPropagation(); // Impede que o clique na miniatura ative o clique do card
                clearInterval(intervalIds[produto.id]); // Para o carrossel
                currentImageIndex[produto.id] = index; // Atualiza o índice
                cardMainImg.src = imgSrc; // Muda a imagem principal
                updateActiveThumbnail(card, index); // Atualiza a bolinha ativa
            });

            previewContainer.appendChild(thumb);
        });
    } else {
        // Se houver apenas uma imagem, não mostra o container de miniaturas
        previewContainer.style.display = 'none';
    }

    // Função para atualizar a bolinha ativa
    function updateActiveThumbnail(cardElement, newIndex) {
        const thumbs = cardElement.querySelectorAll('.card-thumb-item');
        thumbs.forEach((thumb, i) => {
            if (i === newIndex) {
                thumb.classList.add('active-thumb-catalog');
            } else {
                thumb.classList.remove('active-thumb-catalog');
            }
        });
    }

    // Lógica do carrossel automático ao passar o mouse
    card.addEventListener('mouseenter', () => {
        // Apenas se houver mais de uma imagem para o produto
        if (produto.imagens.length > 1) {
            // Limpa qualquer intervalo existente para este produto para evitar múltiplos carrosséis
            clearInterval(intervalIds[produto.id]);
            
            // Define o índice inicial para a segunda imagem (índice 1)
            // Se houver apenas 2 imagens, começará na 2ª e depois voltará para a 1ª
            currentImageIndex[produto.id] = 1 % produto.imagens.length; 
            
            cardMainImg.src = produto.imagens[currentImageIndex[produto.id]];
            updateActiveThumbnail(card, currentImageIndex[produto.id]);

            // Define o intervalo para a troca automática
            intervalIds[produto.id] = setInterval(() => {
                currentImageIndex[produto.id] = (currentImageIndex[produto.id] + 1) % produto.imagens.length;
                cardMainImg.src = produto.imagens[currentImageIndex[produto.id]];
                updateActiveThumbnail(card, currentImageIndex[produto.id]);
            }, 1000); // 1 segundo
        }
    });

    card.addEventListener('mouseleave', () => {
        // Ao sair do card, limpa o intervalo para parar o carrossel
        clearInterval(intervalIds[produto.id]);
        
        // Volta a imagem principal para a imagem original (primeira imagem)
        cardMainImg.src = card.getAttribute('data-original-image');
        
        // Remove a classe 'active-thumb-catalog' de todas as bolinhas e reativa a primeira
        const thumbs = card.querySelectorAll('.card-thumb-item');
        thumbs.forEach((thumb, i) => {
            thumb.classList.remove('active-thumb-catalog');
            if (i === 0 && produto.imagens.length > 0) {
                thumb.classList.add('active-thumb-catalog');
            }
        });
    });


    // Adiciona evento de clique no card para ir para a página de detalhes
    card.addEventListener('click', (e) => {
        // Evita que o clique no botão "Comprar" ou nas miniaturas acione este evento também
        if (!e.target.closest('button') && !e.target.classList.contains('card-thumb-item')) {
            window.location.href = `${produto.pagina}`;
        }
    });

    containerProdutos.appendChild(card);
  });
}

function filtrarProdutos(query) {
  if (!query) return produtos;
  return produtos.filter(p => p.nome.toLowerCase().includes(query.toLowerCase()));
}

function renderSuggestions(query) {
    if (!suggestions) return;

  suggestions.innerHTML = "";
  if (!query) {
    suggestions.style.display = "none";
    return;
  }

  const filtro = filtrarProdutos(query);
  if (filtro.length === 0) {
    suggestions.style.display = "none";
    return;
  }

  filtro.forEach((prod, index) => {
    const div = document.createElement("div");
    div.innerHTML = highlightMatch(prod.nome, query);
    div.classList.add("suggestion-item");
    if (index === indiceSelecionado) div.classList.add("selecionado");
    div.addEventListener("click", () => {
      // Quando clica na sugestão, direciona para a página de produto específica.
      // O script da página de destino deve carregar os detalhes do produto.
      window.location.href = `${prod.pagina}`; 
    });
    suggestions.appendChild(div);
  });

  suggestions.style.display = "block";
}

let indiceSelecionado = -1; // Definido globalmente para controle do teclado na busca

// Esta condição garante que o código relacionado à pesquisa e renderização de produtos
// só será executado se os elementos existirem na página atual.
if (barraPesquisa && formPesquisa) {
    barraPesquisa.addEventListener("input", (e) => {
        const val = e.target.value.trim();
        indiceSelecionado = -1;
        renderSuggestions(val);
        // Não renderizamos produtos na página inicial, apenas sugestões.
        // A lógica de renderProdutos é chamada apenas em produtos.html.
        // Se a barra de pesquisa for usada na página de produtos, ela chamará renderProdutos(filtro).
        if (containerProdutos) { // Verifica se containerProdutos existe
            const filtro = filtrarProdutos(val);
            renderProdutos(filtro);
        }
    });

    barraPesquisa.addEventListener("keydown", (e) => {
        const sugestoes = Array.from(suggestions.children);
        if (sugestoes.length === 0) return; // Não faz nada se não houver sugestões

        if (e.key === "ArrowDown") {
            e.preventDefault();
            indiceSelecionado = (indiceSelecionado + 1) % sugestoes.length;
            atualizarSelecao(sugestoes);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            indiceSelecionado = (indiceSelecionado - 1 + sugestoes.length) % sugestoes.length;
            atualizarSelecao(sugestoes);
        } else if (e.key === "Enter") {
            if (indiceSelecionado >= 0 && sugestoes[indiceSelecionado]) {
                sugestoes[indiceSelecionado].click();
            } else {
                // Se Enter for pressionado e nenhuma sugestão estiver selecionada,
                // pode-se submeter a pesquisa ou ir para o primeiro resultado
                const primeiroResultado = filtrarProdutos(barraPesquisa.value.trim())[0];
                if (primeiroResultado) {
                    window.location.href = primeiroResultado.pagina;
                } else if (containerProdutos) { // Se estiver na página de produtos e não houver resultado, renderiza vazio
                    renderProdutos([]);
                }
            }
        }
    });

    function atualizarSelecao(sugestoes) {
        sugestoes.forEach((s, i) => {
            s.classList.toggle("selecionado", i === indiceSelecionado);
            if (i === indiceSelecionado) {
                s.scrollIntoView({ block: "nearest", inline: "nearest" });
            }
        });
    }

    formPesquisa.addEventListener("submit", (e) => {
        e.preventDefault(); // Impede o envio do formulário padrão
        const query = barraPesquisa.value.trim();
        const resultados = filtrarProdutos(query);
        if (resultados.length > 0) {
            // Pode redirecionar para a página do primeiro resultado ou para uma página de resultados gerais
            window.location.href = resultados[0].pagina;
        } else {
            // Se nenhum produto for encontrado, e estiver na página de produtos, pode limpar os cards.
            if (containerProdutos) {
                renderProdutos([]);
            } else { // Se estiver na página inicial, avisa que não encontrou.
                alert("Nenhum produto encontrado para sua pesquisa.");
            }
        }
    });

    // **NOVA LÓGICA:** Renderiza os produtos apenas se estiver na página "produtos.html"
    // Isso é verificado pela existência do elemento #produtos
    if (containerProdutos) {
        renderProdutos(produtos); // Renderiza os produtos iniciais ao carregar a página de produtos
    }
}


// ----------------------------------------------------
// Funções para GALERIA DE IMAGENS E ABAS (executadas em CADA página de produto)
// ----------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    const mainProductImage = document.getElementById('mainProductImage');
    const thumbnailGallery = document.getElementById('thumbnailGallery');

    // Esta parte do código só deve rodar se estivermos em uma página de detalhes de produto,
    // onde esses elementos de galeria existem.
    if (mainProductImage && thumbnailGallery) {
        const thumbnails = thumbnailGallery.querySelectorAll('.thumbnail');
        thumbnails.forEach(thumb => {
            thumb.addEventListener('click', () => {
                mainProductImage.src = thumb.src;
                thumbnails.forEach(t => t.classList.remove('active-thumb'));
                thumb.classList.add('active-thumb');
            });
        });

        const tabButtons = document.querySelectorAll('.tab-button');
        const tabContents = document.querySelectorAll('.tab-content');

        function showTab(tabId) {
            tabContents.forEach(content => {
                content.style.display = 'none';
            });
            tabButtons.forEach(button => {
                button.classList.remove('active-tab');
            });

            document.getElementById(`tabContent${tabId.charAt(0).toUpperCase() + tabId.slice(1)}`).style.display = 'block';
            document.querySelector(`.tab-button[data-tab="${tabId}"]`).classList.add('active-tab');
        }

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                showTab(button.dataset.tab);
            });
        });

        // Mostra a primeira aba por padrão ao carregar a página de detalhes.
        showTab('description'); 
    }
});