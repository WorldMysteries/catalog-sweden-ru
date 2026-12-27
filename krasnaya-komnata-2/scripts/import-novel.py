from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import quote
import json
import re
import sys


SOURCE = 'https://ru.wikisource.org/wiki/' + quote('Красная_комната_(Стриндберг)')
ROOT = Path(__file__).resolve().parents[1]


class BookText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == 'i':
            self.parts.append('<em>')
        elif tag == 'br':
            self.parts.append('<br>')

    def handle_endtag(self, tag):
        if tag == 'i':
            self.parts.append('</em>')
        elif tag == 'p':
            self.parts.append('<br>')

    def handle_data(self, data):
        self.parts.append(escape(re.sub(r'[\n\t\r ]+', ' ', data), quote=False))


def extract(source):
    editions = source[source.index('<h3 id="I">'):source.index('<hr class="hr-custom"')]
    headings = list(re.finditer(r'<h3 id="([^"]+)">.*?</h3>', editions, re.S))
    chapters = []
    for index, heading in enumerate(headings):
        name = heading[1]
        end = headings[index + 1].start() if index + 1 < len(headings) else len(editions)
        if re.fullmatch(r'[IVX]+', name) or name.startswith('Эпилог_'):
            chapters.append([])
        else:
            chapters[-1].append(['heading', name.replace('_', ' ')])

        # The aligned blocks include salutations and signatures outside paragraphs.
        for item in re.finditer(r'<p>(.*?)</p>|<div (class="align-right"|style="[^"]*text-align:[^"]*")>(.*?)</div>', editions[heading.end():end], re.S):
            parser = BookText()
            parser.feed(item[1] if item[1] is not None else item[3])
            text = re.sub(r'<br>\s*<br>', '<br>', ''.join(parser.parts)).strip()
            if text:
                kind = 'text' if item[1] is not None else 'right' if 'align-right' in item[2] else 'center'
                chapters[-1].append([kind, text])

    if len(chapters) != 30 or any(len(chapter) < 20 for chapter in chapters):
        raise ValueError('Expected 29 complete chapters and the epilogue.')
    return chapters


if __name__ == '__main__':
    source = Path(sys.argv[1]).read_text(encoding='utf-8') if len(sys.argv) > 1 else urlopen(SOURCE, timeout=30).read().decode('utf-8')
    chapters = extract(source)
    destination = ROOT / 'src/content/novel.json'
    destination.write_text('[\n' + ',\n'.join('  ' + json.dumps(chapter, ensure_ascii=False) for chapter in chapters) + '\n]\n', encoding='utf-8')
    print(f'Imported {len(chapters)} sections and {sum(len(chapter) for chapter in chapters)} text blocks.')