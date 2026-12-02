#!/usr/bin/env python3
"""Gera as versões de idioma (en/, es/, fr/, ru/) a partir do index.html da raiz.

Uso:  python3 tools/build-langs.py
Rode sempre que alterar o index.html. O workflow do GitHub Pages verifica se as pastas estão em dia.
Powered by Pantheon Team.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
LANGS = {
    'en': 'Infobox emulator for alliances and supranational organizations, with a full visual editor. Powered by Pantheon Team.',
    'es': 'Emulador de infoboxes de alianzas y organizaciones supranacionales, con editor visual completo. Powered by Pantheon Team.',
    'fr': "Émulateur d'infobox d'alliances et d'organisations supranationales, avec éditeur visuel complet. Powered by Pantheon Team.",
    'ru': 'Эмулятор инфобоксов союзов и наднациональных организаций с полноценным визуальным редактором. Powered by Pantheon Team.',
}


def build():
    src = (ROOT / 'index.html').read_text(encoding='utf-8')
    for lang, desc in LANGS.items():
        out = src
        out = out.replace('<html lang="pt-BR">', f'<html lang="{lang}">')
        out = re.sub(r'(href|src)="(assets|vendor)/', r'\1="../\2/', out)
        out = out.replace("window.WBX_LANG = 'pt'; window.WBX_BASE = '';", f"window.WBX_LANG = '{lang}'; window.WBX_BASE = '../';")
        out = re.sub(r'(<meta name="description" content=")[^"]*(">)', lambda m: m.group(1) + desc + m.group(2), out)
        out = re.sub(r'(<meta property="og:description" content=")[^"]*(">)', lambda m: m.group(1) + desc + m.group(2), out)
        out = out.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Arquivo gerado por tools/build-langs.py — edite o index.html da raiz. -->', 1)
        d = ROOT / lang
        d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(out, encoding='utf-8')
        print('ok', lang)


if __name__ == '__main__':
    build()
