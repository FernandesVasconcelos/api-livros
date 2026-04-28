import express, {Response, Request, NextFunction } from "express";

const app = express();
const port = 3000;

interface ApiResponse<T> {
  sucesso: boolean;
  dados?: T;
  erro?: string;
  erros?: string[];
}

interface Livro {
  id: number;
  nome: string;
  autor: string;
  ano: number;
  genero: string;
  disponivel: boolean;
}

let livros: Livro[] = [];
let proximoId = 1;

app.set("view engine", "ejs");
app.set("views", "./src/views");
app.use(express.static("public"));
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Rotas: /livros e /livros/id");
});

app.get("/livros", (req: Request, res: Response) => {
  let resultado = livros;
  const resposta: ApiResponse<Livro[]> = {
    sucesso: true,
    dados: livros,
  };

  res.json(resposta);
});

app.post("/livros", (req: Request, res: Response) => {
  const { nome, autor, ano, genero, disponivel } = req.body;

  if (!nome || !autor || !ano || !genero || disponivel === undefined) {
    res.status(400).json({ error: "Todos os campos são obrigatórios" });
    const resposta: ApiResponse<null> = {
      sucesso: false,
      erro: "Todos os campos são obrigatórios",
    };
    return;
  }

  const novoLivro: Livro = {
    id: proximoId++,
    nome,
    autor,
    ano,
    genero,
    disponivel,
  };
  livros.push(novoLivro);
  res.status(201).json(novoLivro);
  const resposta: ApiResponse<Livro> = {
    sucesso: true,
    dados: novoLivro,
  };
});

app.put("/livros/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { nome, autor, ano, genero, disponivel } = req.body;
  const indexLivros = livros.findIndex((livro) => livro.id === id);

  if (indexLivros == -1) {
    res.json(404).json({ error: "Livro não encontrado" });
    return;
  }

  livros[indexLivros] = {
    ...livros[indexLivros]!,
    nome,
    autor,
    ano,
    genero,
    disponivel,
  };
  res.json(livros[indexLivros]);
});

app.delete("/livros/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const indexLivros = livros.findIndex((a) => a.id === id);

  if (indexLivros === -1) {
    res.json(400).json({
      error: "Livro não encontrado",
    });
  }
  livros.splice(indexLivros, 1);
  res.status(204).json({
    sucesso: true,
    mensagem: "Livro removido com sucesso.",
  });
});

app.use((req: Request, res: Response, next: NextFunction) => {
  const agora = new Date().toLocaleTimeString();
  console.log(`[${agora}] ${req.method} ${req.url}`);
  next();
});

app.listen(3000, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
