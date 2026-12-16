"""Sanity checks for riders.json: python3 test_riders.py (exit 1 on any problem).

Looks for unfilled {braces}, doubled words (except the cheery 'hi hi'), blank or padded lines,
duplicate lines inside one group and lines too long for a speech toast.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_LEN = 80


def groups(x, path=''):
    if isinstance(x, dict):
        for k, v in x.items():
            yield from groups(v, path + '/' + k)
    else:
        yield path, x


def problems(data):
    out = []
    for path, lines in groups(data):
        seen = set()
        for l in lines:
            if not l or l != l.strip(): out.append((path, l, 'blank or padded'))
            if len(l) > MAX_LEN: out.append((path, l, 'longer than %d' % MAX_LEN))
            if re.search(r'[{}]', l): out.append((path, l, 'unfilled brace'))
            if re.search(r'\b(?!hi\b)(\w+) \1\b', l): out.append((path, l, 'doubled word'))
            if l in seen: out.append((path, l, 'duplicate in group'))
            seen.add(l)
    return out


if __name__ == '__main__':
    bad = problems(json.load(open(os.path.join(HERE, 'riders.json'))))
    for p, l, why in bad: print('%s: %s: %r' % (why, p, l))
    print('riders.json: %s' % ('%d problems' % len(bad) if bad else 'ok'))
    sys.exit(1 if bad else 0)
