# Dai Couto Cosméticos – Controle de Estoque

Sistema web de controle de estoque desenvolvido como **projeto de extensão** para a microempreendedora **Dai Couto**, que vende cosméticos. Antes, o controle dos produtos era feito de forma manual; o sistema substitui isso por telas simples para cadastrar produtos, registrar entradas e saídas e ver o que está acabando.

## Links

| O quê | Endereço |
|---|---|
| **Sistema em produção (Render)** | `PREENCHER: https://SEU-APP.onrender.com` |
| **Repositório (GitHub)** | `PREENCHER: https://github.com/SEU-USUARIO/daicouto-estoque` |
| **Banco de dados (MongoDB Atlas)** | Cluster gratuito M0 (acesso apenas pela string de conexão, veja a seção 6) |

> O sistema é **monolítico**: front-end e back-end são servidos pelo mesmo serviço no Render, então existe **um único link**. Não há CORS nem URL de API separada: o JavaScript das telas chama a API no mesmo endereço (`/api/...`).
>
> No plano gratuito do Render o sistema "dorme" após ~15 minutos sem uso. O primeiro acesso depois disso pode levar de 30 a 60 segundos.

## Funcionalidades

- Cadastro, edição, exclusão e busca de produtos (com foto, preço, marca, categoria e tamanho)
- Entrada de estoque (compras / reposição) e saída de estoque (vendas), com data e motivo
- Bloqueio de saída quando não há quantidade suficiente (o estoque nunca fica negativo)
- Lista de **estoque baixo**, com atalho para registrar a entrada do produto
- Histórico das últimas movimentações
- Página de **acessibilidade** (aumentar/diminuir fonte e alto contraste)
- Proteção opcional por usuário e senha (HTTP Basic)

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | HTML, CSS e JavaScript puro (sem framework), páginas montadas com EJS |
| Back-end | Node.js 18+ e Express 4 (API REST em JSON), padrão MVC |
| Banco de dados | MongoDB, acessado com Mongoose 8 (MongoDB Atlas em produção) |
| Hospedagem | Render (aplicação) e MongoDB Atlas (banco) |

## Estrutura do repositório

Front-end e back-end ficam em pastas separadas dentro do mesmo repositório:

```
daicouto-estoque/
├── server.js                    Inicia o Express, liga rotas e banco
│
│  ── BACK-END ──────────────────────────────────────────────
├── config/                      Conexão com o MongoDB e configurações
├── models/                      Esquemas do banco (Produto, Movimentacao)
├── controllers/                 Regras de negócio
├── routes/                      API (/api/...) e endereços das telas
├── middlewares/autenticacao.js  Login opcional (usuário/senha)
├── utils/tratarErro.js          Mensagens de erro padronizadas
│
│  ── FRONT-END ─────────────────────────────────────────────
├── views/                       As 8 telas (EJS = HTML com partes reaproveitadas)
│   └── partials/                Topo, menu lateral e rodapé
└── public/                      Arquivos que o navegador baixa
    ├── css/estilo.css           Visual (cores no começo do arquivo)
    ├── js/                      Um JavaScript por tela + comum.js
    └── img/
│
│  ── BANCO DE DADOS ────────────────────────────────────────
├── database/
│   ├── produtos.json            Dados de demonstração (MongoDB Extended JSON)
│   └── movimentacoes.json
└── scripts/seed.js              Cria as coleções e popula o banco
```

## Como rodar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou mais novo
- [Git](https://git-scm.com)
- Um MongoDB: instalado no computador **ou** gratuito no MongoDB Atlas (seção 6)

### Passo a passo

```bash
# 1. Baixar o projeto
git clone https://github.com/SEU-USUARIO/daicouto-estoque.git
cd daicouto-estoque

# 2. Instalar as dependências
npm install

# 3. Criar o arquivo de variáveis de ambiente
cp .env.example .env        # no Windows (cmd): copy .env.example .env
# abra o .env e confira/ajuste o MONGODB_URI

# 4. (Opcional) Popular o banco com dados de demonstração
npm run seed

# 5. Iniciar o sistema
npm run dev                 # reinicia sozinho quando o código muda
# ou
npm start
```

Abra **http://localhost:3000**.

### Variáveis de ambiente

Definidas no arquivo `.env` (modelo em [`.env.example`](.env.example)). O `.env` **não é enviado ao GitHub**.

| Variável | Obrigatória | Descrição | Exemplo |
|---|---|---|---|
| `MONGODB_URI` | Sim | String de conexão do MongoDB | `mongodb://127.0.0.1:27017/daicouto-estoque` |
| `PORT` | Não | Porta do servidor (padrão `3000`; o Render define sozinho) | `3000` |
| `ESTOQUE_MINIMO` | Não | Até quantas unidades o produto é considerado "estoque baixo" (padrão `5`) | `5` |
| `USUARIO_ADMIN` | Não | Usuário que protege o sistema | `admin` |
| `SENHA_ADMIN` | Não | Senha que protege o sistema | `troque-esta-senha` |

Se `USUARIO_ADMIN` e `SENHA_ADMIN` estiverem preenchidos, o navegador pede usuário e senha ao abrir qualquer tela. Se ficarem vazios, o sistema abre sem senha. (A rota `/saude` nunca pede senha: é usada pelo Render para verificar se o sistema está no ar.)

## Como popular o banco

O banco é criado automaticamente na primeira gravação, mas para ter dados de teste há duas opções.

### Opção A – Script do projeto (recomendada)

```bash
npm run seed              # cria as coleções e insere os dados, se o banco estiver vazio
npm run seed -- --reset   # APAGA produtos e movimentações e insere tudo de novo
```

O script `scripts/seed.js` cria as coleções `produtos` e `movimentacoes`, cria o índice único do código do produto e insere:

- **15 produtos fictícios** de cosméticos em 5 categorias (Cabelos, Rosto, Corpo, Maquiagem e Perfumaria), alguns deles com estoque baixo ou zerado para testar a tela *Estoque baixo*;
- **13 movimentações** (entradas e saídas) coerentes com as quantidades dos produtos.

### Opção B – `mongoimport` (dump em JSON)

Os arquivos em `database/` estão em *MongoDB Extended JSON*, então também podem ser importados com as [MongoDB Database Tools](https://www.mongodb.com/docs/database-tools/):

```bash
mongoimport --uri "SUA_MONGODB_URI" --collection produtos       --file database/produtos.json       --jsonArray
mongoimport --uri "SUA_MONGODB_URI" --collection movimentacoes  --file database/movimentacoes.json  --jsonArray
```

> Também é possível importar pelo MongoDB Compass (*Add Data → Import JSON or CSV file*) ou pela interface do Atlas (*Browse Collections → Add Data*).

### Coleções

| Coleção | Campos principais |
|---|---|
| `produtos` | `codigo` (único, gerado automaticamente), `nome`, `marca`, `categoria`, `tamanho`, `preco`, `quantidade`, `descricao`, `imagem` (foto reduzida em base64), `createdAt`, `updatedAt` |
| `movimentacoes` | `produto` (referência ao produto), `produtoNome`, `tipo` (`entrada` ou `saida`), `quantidade`, `data`, `motivo`, `createdAt`, `updatedAt` |

## Usuários de teste / credenciais de demonstração

O sistema não tem cadastro de usuários: o acesso é protegido por **um único login**, definido nas variáveis `USUARIO_ADMIN` e `SENHA_ADMIN`.

| Ambiente | Usuário | Senha |
|---|---|---|
| Local (valores do `.env.example`) | `admin` | `troque-esta-senha` |
| Produção (Render) | `PREENCHER` | `PREENCHER` |

> ⚠️ Para o professor testar a produção, crie um login de demonstração (por exemplo, `demo` / `demo2026`) nas variáveis do Render e informe aqui. **Não coloque neste arquivo o login real da cliente**, e use no banco de produção apenas dados fictícios enquanto o repositório for público.

## Como as partes se conectam

1. O navegador abre uma tela (ex.: `/produtos`) e `routes/paginasRoutes.js` entrega o HTML (EJS).
2. O JavaScript da tela (`public/js/produtos.js`) chama a API com `fetch`, usando a função `api()` de `public/js/comum.js`, sempre em endereços relativos (`/api/...`).
3. A rota (`routes/produtoRoutes.js`) chama o *controller*, que usa o *model* (Mongoose) para ler ou gravar no MongoDB.
4. O controller responde em JSON e o JavaScript desenha o resultado na tela.

### API

| Método | Endereço | O que faz |
|---|---|---|
| GET | `/saude` | Verificação de saúde (sem senha) |
| GET | `/api/produtos?busca=&pagina=` | Lista produtos (6 por página) |
| GET | `/api/produtos/estoque-baixo` | Produtos com quantidade ≤ `ESTOQUE_MINIMO` |
| GET | `/api/produtos/opcoes` | Lista leve (nome e quantidade) para os campos de seleção |
| GET | `/api/produtos/:id` | Um produto |
| POST | `/api/produtos` | Cadastra produto |
| PUT | `/api/produtos/:id` | Edita produto |
| DELETE | `/api/produtos/:id` | Exclui produto |
| POST | `/api/movimentacoes/entrada` | Soma ao estoque |
| POST | `/api/movimentacoes/saida` | Desconta do estoque (bloqueia se não houver quantidade) |
| GET | `/api/movimentacoes` | Últimas 50 movimentações |

## Banco de dados no MongoDB Atlas (gratuito)

1. Crie uma conta em https://www.mongodb.com/atlas e crie um cluster **gratuito (M0)**.
2. **Database Access** → *Add New Database User* → crie um usuário e uma senha (anote os dois). Prefira uma senha só com letras e números.
3. **Network Access** → *Add IP Address* → **Allow access from anywhere** (`0.0.0.0/0`). O Render não tem IP fixo, por isso essa liberação é necessária.
4. **Database** → *Connect* → *Drivers* → copie a string de conexão e troque `<password>` pela senha do passo 2.
5. Coloque o **nome do banco** logo antes do `?`:

```
mongodb+srv://USUARIO:SENHA@cluster0.xxxxx.mongodb.net/daicouto-estoque?retryWrites=true&w=majority
```

6. Use essa string como valor de `MONGODB_URI` (no `.env` local e nas variáveis do Render).
7. **Não é preciso criar a coleção manualmente.** O Mongoose cria o banco `daicouto-estoque` e as coleções `produtos` e `movimentacoes` automaticamente, e o `npm run seed` também cria as coleções e já insere os dados de teste. Para conferir, use *Browse Collections* no Atlas.

> Se a string de conexão não tiver o nome do banco (termina em `.mongodb.net/`), os dados vão para o banco padrão `test`.

## Deploy em produção (Render)

1. Envie o projeto para o GitHub (o `.env` não vai: o `.gitignore` já bloqueia).
2. Em https://render.com: **New → Web Service** → conecte o repositório.
3. Preencha:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Em **Environment**, adicione:
   - `MONGODB_URI` = string do Atlas (seção anterior)
   - `USUARIO_ADMIN` e `SENHA_ADMIN` = login que protege o sistema
   - `ESTOQUE_MINIMO` = opcional (padrão 5)
5. Em **Advanced → Health Check Path**, coloque `/saude`.
6. Clique em **Create Web Service**. Ao terminar, o Render mostra o endereço público; copie-o para a tabela de **Links** no topo deste README.

Depois disso, cada `git push` na branch principal publica a nova versão automaticamente.

Para popular o banco de produção com dados de teste, rode **no seu computador** o `npm run seed` com o `MONGODB_URI` do Atlas no `.env`.

## Decisões de projeto

- **Datas:** os campos usam o seletor de data do navegador e já vêm com a data de hoje.
- **Estoque baixo:** quantidade menor ou igual a 5 (configurável em `ESTOQUE_MINIMO`).
- **Código do produto:** gerado automaticamente ao cadastrar.
- **Fotos:** reduzidas no navegador e guardadas no próprio MongoDB (o disco do Render é temporário).
- **Acessibilidade:** a escolha de fonte e contraste fica salva no navegador e vale para todas as telas.
- **Saída de estoque:** a operação é atômica (`$gte` + `$inc`), então o estoque não fica negativo nem com dois pedidos ao mesmo tempo.
- **Banner da tela inicial:** para usar uma foto, salve-a como `public/img/banner.png`.

## Problemas comuns

| Mensagem | O que fazer |
|---|---|
| `Defina MONGODB_URI no arquivo .env` | Crie o `.env` a partir do `.env.example` |
| `ECONNREFUSED 127.0.0.1:27017` | O MongoDB local não está ligado; ligue-o ou use o Atlas |
| `bad auth` / `Authentication failed` | Usuário ou senha do Atlas errados (ou com símbolos; troque por letras e números) |
| Atlas não conecta pelo Render | Confira o *Network Access* (`0.0.0.0/0`) |
| Tela em branco / lenta no primeiro acesso | O Render estava "dormindo"; espere alguns segundos |
| `npm run seed` diz que o banco já possui dados | Use `npm run seed -- --reset` (apaga tudo e recria) |
