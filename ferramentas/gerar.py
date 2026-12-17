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

# Itens sem anúncio: foto ilustrativa (id → arquivo) e, se houver, busca sugerida no Mercado Livre
ilustrativas = {}
for linha in (base / "ilustrativas.tsv").read_text(encoding="utf8").splitlines():
    if linha.strip():
        iid, _img, busca = (linha.split("\t") + ["", ""])[:3]
        ilustrativas[iid] = {"imagem": f"fotos/il-{iid}.jpg", "busca": busca.strip()}

itens, vistos = [], {}
for linha in (base / "itens.tsv").read_text(encoding="utf8").splitlines():
    if not linha.strip(): continue
    cat, nome, url, temos = (linha.split("\t") + ["", "", "", ""])[:4]
    s = slug(cat + "-" + nome)
    vistos[s] = vistos.get(s, 0) + 1
    if vistos[s] > 1: s += f"-{vistos[s]}"
    item = {"id": s, "categoria": cat, "nome": nome, "link": url.strip(),
            "loja": loja(url), "imagem": imagens.get(url.strip(), ""),
            "temos": temos.strip().lower() == "x"}
    il = ilustrativas.get(s)
    if not item["link"] and il:
        item["imagem"], item["ilustrativa"] = il["imagem"], True
        if il["busca"]:
            item["busca"] = "https://lista.mercadolivre.com.br/" + il["busca"]
    itens.append(item)

(raiz / "dados.js").write_text("// Gerado por ferramentas/gerar.py — edite ferramentas/itens.tsv\nwindow.PRESENTES = "
    + json.dumps(itens, ensure_ascii=False, indent=1) + ";\n", encoding="utf8")
print(len(itens), "itens;", sum(1 for i in itens if i["imagem"]), "com foto")
