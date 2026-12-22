# Site FeFER

## Abrir no computador

```bash
python server.py
```

- Site: http://localhost:5510
- Admin: http://localhost:5510/admin.html
- Senha inicial do admin: `fefer2026`. Troque na aba **Segurança** logo no primeiro acesso.

## Onde fica cada coisa

| Arquivo | O que é |
|---|---|
| `assets/content.js` | Textos, banners, categorias, marcas, contatos e chamadas finais. Editado pelo admin. |
| `assets/products.js` | Os produtos. Editado pelo admin. |
| `admin.html` | Página de administração. |
| `server.py` | Servidor para uso no computador (salva as alterações do admin). |
| `api.php` | Mesma função do `server.py`, para hospedagem com PHP. |
| `assets/fotos/` | Fotos dos produtos, categorias, banners e logo. Os arquivos terminados em `-300`, `-700` e `-1100` são cópias menores usadas no celular: não apague. |
| `404.html` | Página mostrada quando o link não existe. |
| `gerar-sitemap.py` | Atualiza `sitemap.xml` e `robots.txt`, que ajudam o Google a achar os produtos. |
| `config/admin.json` | Senha do admin (criptografada). Não apague. |
| `backups/` | Cópia automática da versão anterior a cada vez que você salva no admin. |
| `uploads/` | Imagens enviadas pelo admin. |

## Publicar na hospedagem

Envie a pasta inteira para uma hospedagem com PHP. O admin passa a salvar pelo `api.php`.
As pastas `config` e `backups` ficam protegidas automaticamente.

Quando o site ganhar o endereço definitivo, rode uma vez (troque pelo endereço certo):

```bash
python gerar-sitemap.py https://feferferramentas.com.br/
```

Isso ajusta o sitemap e a imagem que aparece ao compartilhar o link. Rode sem endereço sempre que cadastrar produtos novos.

## Como o catálogo se organiza sozinho

- **Ordem "Em destaque"**: primeiro os destaques da página inicial, depois um item de cada categoria por vez.
- **Campanhas com data**: produtos com "Black November" ou "Black Friday" na descrição vão para o fim da lista. Tirando esse texto no admin, eles voltam para a posição normal.
- **Ficha técnica**: linhas da descrição no formato `Peso: 18kg` viram uma tabela na página do produto.
- **Filtro de marca**: aparece para as marcas cadastradas no admin que estiverem no nome do produto.
- **Atendendo agora**: calculado pelo horário cadastrado no admin, no formato "Segunda a sexta, das 08:00 às 12:00 e das 13:30 às 18:00".
