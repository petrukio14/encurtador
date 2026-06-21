# Encurtador particular para GitHub Pages

Este projeto cria um encurtador de links estatico, ideal para hospedar no GitHub Pages.

## Como funciona

- Os links ficam no arquivo `links.json`.
- Ao acessar `/codigo`, o GitHub Pages carrega `404.html`, o JavaScript procura o codigo em `links.json` e redireciona.
- A tela inicial ajuda a gerar novas entradas e baixar/copiar o JSON atualizado.

## Publicar no GitHub Pages

1. Crie um repositorio no GitHub.
2. Envie todos os arquivos desta pasta para o repositorio.
3. No GitHub, abra `Settings > Pages`.
4. Em `Build and deployment`, selecione `Deploy from a branch`.
5. Escolha a branch `main` e a pasta `/root`.
6. Acesse a URL publicada pelo GitHub Pages.

## Criar um link

1. Abra o site publicado.
2. Cole a URL original.
3. Escolha ou gere um codigo curto.
4. Copie ou baixe o `links.json` atualizado.
5. Substitua o arquivo `links.json` no repositorio e publique o commit.

Exemplo:

```json
{
  "exemplo": "https://example.com",
  "meulink": "https://seusite.com/pagina-completa"
}
```

Depois de publicado:

```text
https://seuusuario.github.io/seu-repositorio/meulink
```

## Observacao importante

GitHub Pages nao executa backend. Por isso, o site nao consegue salvar novos links sozinho no repositorio. Para criacao totalmente automatica com login e banco de dados, use Vercel, Render, Supabase, Firebase ou uma VPS.
