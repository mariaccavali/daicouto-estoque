# Dai Couto Cosméticos – Controle de Estoque

Sistema web de controle de estoque desenvolvido como **projeto de extensão** para a microempreendedora **Dai Couto**, que vende cosméticos. Antes, o controle dos produtos era feito de forma manual. O sistema substitui isso por telas simples para cadastrar produtos, registrar entradas e saídas de estoque e ver quais produtos estão acabando.

**Funcionalidades:** cadastro, edição, exclusão e busca de produtos; entrada e saída de estoque (a saída é bloqueada se não houver quantidade suficiente); lista de estoque baixo; histórico de movimentações; página de acessibilidade (tamanho da fonte e alto contraste); login opcional por usuário e senha.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | HTML, CSS e JavaScript puro, com páginas montadas em EJS |
| Back-end | Node.js 18+ e Express 4 (API REST em JSON), padrão MVC |
| Banco de dados | MongoDB, acessado com Mongoose 8 (MongoDB Atlas em produção) |

## Como configurar e rodar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou mais novo
- [Git](https://git-scm.com)
- Um MongoDB: instalado no computador **ou** gratuito no MongoDB Atlas (veja a seção [Banco de dados](#banco-de-dados))

### Passo a passo

```bash
# 1. Baixar o projeto
git clone <URL-DO-REPOSITORIO>
cd daicouto-estoque

# 2. Instalar as dependências
npm install

# 3. Criar o arquivo de variáveis de ambiente a partir do modelo
cp .env.example .env        # no Windows (cmd): copy .env.example .env
# abra o .env e ajuste o MONGODB_URI

# 4. (Opcional) Popular o banco com dados de demonstração
npm run seed

# 5. Iniciar o sistema
npm run dev                 # reinicia sozinho quando o código muda
# ou
npm start
```

Abra **http://localhost:3000**.

### Variáveis de ambiente

Ficam no arquivo `.env` (modelo em [`.env.example`](.env.example)). O `.env` contém dados secretos e **não é enviado ao GitHub**.

| Variável | Obrigatória | Descrição | Exemplo |
|---|---|---|---|
| `MONGODB_URI` | Sim | String de conexão do MongoDB | `mongodb://127.0.0.1:27017/daicouto-estoque` |
| `PORT` | Não | Porta do servidor (padrão `3000`) | `3000` |
| `ESTOQUE_MINIMO` | Não | Quantidade a partir da qual o produto é considerado "estoque baixo" (padrão `5`) | `5` |
| `USUARIO_ADMIN` | Não | Usuário de login do sistema | `admin` |
| `SENHA_ADMIN` | Não | Senha de login do sistema | `troque-esta-senha` |

Se `USUARIO_ADMIN` e `SENHA_ADMIN` estiverem preenchidos, o navegador pede usuário e senha ao abrir o sistema. Se ficarem vazios, o sistema abre sem senha.

## Banco de dados

O sistema usa **MongoDB**, um banco **não relacional** que guarda os dados em *coleções* de documentos (parecidos com JSON), em vez de tabelas. O projeto tem duas coleções:

| Coleção | Campos principais |
|---|---|
| `produtos` | `codigo` (único, gerado automaticamente), `nome`, `marca`, `categoria`, `tamanho`, `preco`, `quantidade`, `descricao`, `imagem`, `createdAt`, `updatedAt` |
| `movimentacoes` | `produto` (referência ao produto), `produtoNome`, `tipo` (`entrada` ou `saida`), `quantidade`, `data`, `motivo`, `createdAt`, `updatedAt` |

Não é preciso criar as coleções manualmente: o Mongoose as cria sozinho na primeira gravação, e o script de seed também.

### Como criar o banco no MongoDB Atlas e ajustar a string de conexão

1. Crie uma conta em https://www.mongodb.com/atlas e crie um cluster **gratuito (M0)**.
2. Em **Database Access**, clique em *Add New Database User* e crie um usuário e uma senha (anote os dois). Prefira uma senha só com letras e números.
3. Em **Network Access**, clique em *Add IP Address* e escolha **Allow access from anywhere** (`0.0.0.0/0`). Isso é necessário porque o servidor de hospedagem não tem IP fixo.
4. Em **Database → Connect → Drivers**, copie a string de conexão e troque `<password>` pela senha criada no passo 2.
5. Coloque o **nome do banco** logo antes do `?`:

```
mongodb+srv://USUARIO:SENHA@cluster0.xxxxx.mongodb.net/daicouto-estoque?retryWrites=true&w=majority
```

6. Use essa string como valor de `MONGODB_URI` no seu `.env`. Para conferir os dados depois, use *Browse Collections* no Atlas.

> Se a string não tiver o nome do banco (terminar em `.mongodb.net/`), os dados vão para o banco padrão `test`.

## Como popular o banco

**Opção A – Script do projeto (recomendada)**

```bash
npm run seed              # cria as coleções e insere os dados, se o banco estiver vazio
npm run seed -- --reset   # APAGA produtos e movimentações e insere tudo de novo
```

O script `scripts/seed.js` cria as coleções `produtos` e `movimentacoes`, cria o índice único do código do produto e insere **15 produtos fictícios** (em 5 categorias, alguns com estoque baixo ou zerado) e **13 movimentações** de entrada e saída.

**Opção B – Importar o dump em JSON**

Os arquivos da pasta `database/` (`produtos.json` e `movimentacoes.json`) podem ser importados com o `mongoimport`:

```bash
mongoimport --uri "SUA_MONGODB_URI" --collection produtos      --file database/produtos.json      --jsonArray
mongoimport --uri "SUA_MONGODB_URI" --collection movimentacoes --file database/movimentacoes.json --jsonArray
```

Também é possível importá-los pelo MongoDB Compass (*Add Data → Import JSON*) ou pelo Atlas (*Browse Collections → Add Data*).

## Usuários de teste / credenciais de demonstração

O sistema não tem cadastro de usuários: o acesso é protegido por **um único login**, definido em `USUARIO_ADMIN` e `SENHA_ADMIN`.

| Ambiente | Usuário | Senha |
|---|---|---|
| Local (valores do `.env.example`) | `admin` | `troque-esta-senha` |
| Produção | `PREENCHER` | `PREENCHER` |

## Deploy (produção)

**Endereço do sistema na Web:** `PREENCHER: https://SEU-APP.onrender.com`

> O sistema está hospedado no plano gratuito do Render, que "dorme" após ~15 minutos sem uso. O primeiro acesso depois disso pode levar de 30 a 60 segundos.
