const produtos = JSON.parse(localStorage.getItem("Produtos")) || []
const lista = document.getElementById("lista-produtos")
const moeda = valor => Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
const favoritos = JSON.parse(localStorage.getItem("Favoritos")) || []

// Escreve na tela => componente
function escreveNaTela(produtos) {
    lista.innerHTML = produtos.length ? produtos.map(produto => `
        <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
            <article class="card product-card">
                <div class="product-icon" aria-hidden="true">M</div>
                <div class="card-body">
                    <span class="badge rounded-pill category-badge mb-3">${produto.categoria}</span>
                    <h2 class="h5 fw-bold mb-3">${produto.nome}</h2>
                    <p class="product-price mb-0">${moeda(produto.preco)}</p>
                </div>
                <button class="btn btn-brand m-2" onclick="adicionarAoCarrinho(${produto.id})" >Adicionar ao Carrinho</button>
                <button class="btn btn-brand m-2" onclick="adicionarAosFavoritos(${produto.id})" >Adicionar aos Favoritos ${favoritos.includes(produto.id) ? "❤️" : "🤍"}</button>
            </article>
        </div>
    `).join("") : '<div class="col-12"><div class="empty-state">Nenhum produto cadastrado ainda.</div></div>'
}
escreveNaTela(produtos)

function adicionarAosFavoritos(id) {
    const index = favoritos.findIndex(itemID => itemID == id)

    if (index == -1) {
        // não tem tenho que colocoar
        favoritos.push(id)
    } else {
        // ja tem, tenho que retirar
        favoritos.splice(index, 1)
    }

    escreveNaTela(produtos)
    localStorage.setItem("Favoritos", JSON.stringify(favoritos))
}

// passo 1 pegar o select do html
const filtroCategoria = document.getElementById("filtroCategoria")
// passo 2 pegar as categorias e transforma-las em unicas
const categorias = produtos.map((produto) => produto.categoria)
const categoriasUnicas = [...new Set(categorias)]

// passo 3 escrever as categorias na tela
filtroCategoria.innerHTML += categoriasUnicas.map(categoria => `
    <option>${categoria}</option>
`).join("")


filtroCategoria.addEventListener("change", () =>{
    const categoriaSelecionada = filtroCategoria.value
    let produtosFiltrados = []

    if (categoriaSelecionada == "Todas") {
        produtosFiltrados = produtos
    } else if (categoriaSelecionada == "Favoritos") {
        produtosFiltrados = produtos.filter(produto => favoritos.includes(produto.id))
    } else {
        produtosFiltrados = produtos.filter((produto) => 
            produto.categoria == categoriaSelecionada
        )
    }
    console.log(produtosFiltrados)
    escreveNaTela(produtosFiltrados)
})

const carrinho = JSON.parse(localStorage.getItem("carrinho")) || []

function adicionarAoCarrinho(id) {
    // 1 - Pegar o produto da lista principal
    const produto = produtos.find(produto => produto.id === id)
    console.log(produto)
    // 2 - Verificar se ja tem no carrinho
    const item = carrinho.find(produto => produto.id == id)
    if(item) {
        // Se tiver aumenta a quantidade
        item.quantidade++
    } else {
        // Se não tiver Adiciona com quantidade 1
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: 1
        })
    }

    // 3 - Salvar no localStorage
    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    console.table(carrinho)
    desenhaCarrinho()
}

function retirarDoCarrinho(id) {
    const index = carrinho.findIndex(item => item.id == id)
    const item = carrinho[index]

    if (item.quantidade > 1) {
        item.quantidade--
    } else {
        carrinho.splice(index, 1)
    }

    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function apagarDoCarrinho(id) {
    const index = carrinho.findIndex(item => item.id == id)

    carrinho.splice(index, 1)

    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function limparCarrinho() {
    carrinho.length = 0
    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function desenhaCarrinho() {
    let linhas = ""
    let unidades = 0
    let totalCentavos = 0

    for (let index = 0; index < carrinho.length; index++) {
        const item = carrinho[index];
        unidades += item.quantidade
        const precoCentavos = Math.round(item.preco * 100)
        totalCentavos += precoCentavos * item.quantidade

        linhas += `
            <div>
                <strong>${item.nome}</strong>
                <div>${item.quantidade} x ${moeda(item.preco)}</div>
                <button class="btn btn-sm btn-outline-success" onclick="adicionarAoCarrinho(${item.id})">+</button>
                <button class="btn btn-sm btn-outline-secondary" onclick="retirarDoCarrinho(${item.id})">-</button>
                <button class="btn btn-sm btn-outline-danger" onclick="apagarDoCarrinho(${item.id})">X</button>
            </div>
        `
    }

    document.getElementById("itens-carrinho").innerHTML = linhas
    document.getElementById("contador-carrinho").innerHTML = unidades
    document.getElementById("total-carrinho").innerHTML = moeda(totalCentavos / 100)
}
desenhaCarrinho()

const btnCarrinho = document.getElementById("btn-carrinho")
const carrinhoLateral = document.getElementById("meu-carrinho")

btnCarrinho.addEventListener("click", () => {
    carrinhoLateral.hidden = !carrinhoLateral.hidden
})