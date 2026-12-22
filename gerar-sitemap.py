"""
Gera sitemap.xml e robots.txt, e ajusta o endereço da imagem de compartilhamento nas páginas.

Rode de novo quando cadastrar produtos ou quando o site mudar de endereço:
    python gerar-sitemap.py                                    (mantém o endereço atual)
    python gerar-sitemap.py https://feferferramentas.com.br/   (troca o endereço)
"""
import glob, json, os, re, sys, time
from urllib.parse import quote
from xml.sax.saxutils import escape

os.chdir(os.path.dirname(os.path.abspath(__file__)))
IMG = re.compile(r'(<meta property="og:image" content=")(https?://.*?/)(assets/compartilhar\.jpg">)')
atual = IMG.search(open('index.html', encoding='utf-8').read()).group(2)
base = (sys.argv[1].rstrip('/') + '/') if len(sys.argv) > 1 else atual

for arq in glob.glob('*.html'):
    with open(arq, encoding='utf-8', newline='') as f:
        txt = f.read()
    novo = IMG.sub(lambda m: m.group(1) + base + m.group(3), txt)
    if novo != txt:
        with open(arq, 'w', encoding='utf-8', newline='') as f:
            f.write(novo)

def ler(nome):
    txt = open(f'assets/{nome}', encoding='utf-8').read()
    return json.loads(txt[txt.index('=', txt.index('window.')) + 1:].strip().rstrip(';'))

produtos, site = ler('products.js'), ler('content.js')
urls = ['', 'catalogo.html', 'maquinas.html', 'sobre.html', 'contato.html']
urls += [f'catalogo.html?cat={c}' for c in site['categorias'] if c != 'maquinas']
urls += [f"produto.html?p={quote(p['slug'])}" for p in produtos if p.get('slug')]
hoje = time.strftime('%Y-%m-%d')
with open('sitemap.xml', 'w', encoding='utf-8', newline='\n') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    f.writelines(f'<url><loc>{escape(base + u)}</loc><lastmod>{hoje}</lastmod></url>\n' for u in urls)
    f.write('</urlset>\n')
with open('robots.txt', 'w', encoding='utf-8', newline='\n') as f:
    f.write(f'User-agent: *\nAllow: /\n\nSitemap: {base}sitemap.xml\n')
print(f'sitemap.xml com {len(urls)} links em {base}')
