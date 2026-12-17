"""Gera dados.js a partir de itens.tsv e imagens.json.
Uso: python ferramentas/gerar.py   (rodar na pasta do projeto)"""
import json, re, unicodedata, os
from pathlib import Path

base = Path(__file__).resolve().parent
raiz = base.parent
imagens = json.loads((base / "imagens.json").read_text(encoding="utf8"))

def slug(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

def loja(url):
    if not url: return ""
    for chave, nome in [("meli.la", "Mercado Livre"), ("mercadolivre", "Mercado Livre"),
                        ("shp.ee", "Shopee"), ("shopee", "Shopee"),
                        ("madeiramadeira", "MadeiraMadeira"), ("riachuelo", "Riachuelo"),
                        ("oxford", "Oxford Porcelanas")]:
        if chave in url: return nome
    return "Loja"

itens, vistos = [], {}
for linha in (base / "itens.tsv").read_text(encoding="utf8").splitlines():
    if not linha.strip(): continue
    cat, nome, url, temos = (linha.split("\t") + ["", "", "", ""])[:4]
    s = slug(cat + "-" + nome)
    vistos[s] = vistos.get(s, 0) + 1
    if vistos[s] > 1: s += f"-{vistos[s]}"
    itens.append({"id": s, "categoria": cat, "nome": nome, "link": url.strip(),
                  "loja": loja(url), "imagem": imagens.get(url.strip(), ""),
                  "temos": temos.strip().lower() == "x"})

(raiz / "dados.js").write_text("// Gerado por ferramentas/gerar.py — edite ferramentas/itens.tsv\nwindow.PRESENTES = "
    + json.dumps(itens, ensure_ascii=False, indent=1) + ";\n", encoding="utf8")
print(len(itens), "itens;", sum(1 for i in itens if i["imagem"]), "com foto")
