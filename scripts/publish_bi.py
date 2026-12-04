"""Business Intelligence '사이트 게시' 표시 글 → data/bi-reports.json

사용: python3 scripts/publish_bi.py <BI에서 받은 pb 문서 JSON 파일>
- 입력: BI 저장소의 _k='pb' 문서 목록(JSON 배열, 또는 {"docs":[...]})
- 출력: data/bi-reports.json (사이트 리포트 목록·보기 화면이 읽는 파일)
        data/bi-infographics.json (Infographic 그래프 — id가 bi-ix- 로 시작하는 표시)
- 표시가 해제된 글은 입력에 없으므로 사이트에서도 빠짐
- 자동 실행 없음: 사용자가 "게시해줘"라고 요청할 때만 Claude가 실행하고 커밋함
"""
import json, math, re, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'bi-reports.json'
OUT_IX = ROOT / 'data' / 'bi-infographics.json'
IX_RE = re.compile(r'^bi-ix-[a-z0-9-]+$')
ID_RE = re.compile(r'^bi-[a-z0-9-]+$')
DROP = re.compile(r'배당|자사주|자기주식|주주환원')
KEEP = ('id', 'title', 'category', 'date', 'status', 'summary', 'md')


def load(path):
    d = json.load(open(path, encoding='utf-8'))
    if isinstance(d, dict):
        d = d.get('docs') or d.get('items') or []
    out = []
    for x in d:
        if isinstance(x, dict) and 'data' in x and isinstance(x['data'], dict):
            x = x['data']
        out.append(x)
    return out


def ix_item(x):
    """Infographic 표시 → 사이트용 항목. 값은 숫자 또는 null만, 라벨 수와 값 수가 같아야 함"""
    c = x.get('chart') or {}
    lab = [str(v) for v in (c.get('lab') or [])]
    ser = []
    for s in c.get('ser') or []:
        d = s.get('d') or []
        if len(d) != len(lab) or not all(v is None or (isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)) for v in d):
            return None
        ser.append({'n': str(s.get('n') or ''), 'd': d})
    if not lab or len(lab) > 60 or not ser or not str(x.get('title') or '').strip() or len(str(x.get('title'))) > 120 or not str(c.get('src') or '').strip():
        return None
    return {'id': str(x['id']), 'title': str(x['title']), 'category': str(x.get('category') or 'Infographic'), 'date': str(x.get('date') or ''),
            'chart': {'lab': lab, 'ser': ser, 'unit': str(c.get('unit') or ''), 'sub': str(c.get('sub') or ''), 'src': str(c.get('src') or ''), 'tags': [str(t) for t in c.get('tags') or []]}}


def main():
    if len(sys.argv) != 2:
        sys.exit('사용: python3 scripts/publish_bi.py <pb 문서 JSON>')
    rows, seen, skipped, igs = [], set(), [], []
    for x in load(sys.argv[1]):
        if not isinstance(x, dict) or x.get('_k', 'pb') != 'pb':
            continue
        if IX_RE.match(str(x.get('id') or '')):
            g = ix_item(x)
            if g and g['id'] not in seen:
                seen.add(g['id']); igs.append(g)
            elif not g:
                skipped.append(str(x.get('id')))
            continue
        r = {k: str(x.get(k) or '') for k in KEEP}
        r['status'] = 'published'
        if not ID_RE.match(r['id']) or not r['md'].strip() or not r['title']:
            skipped.append(r['id'] or '(id 없음)')
            continue
        if r['id'] in seen:
            continue
        # 주주환원 문장이 남아 있으면 그 줄을 뺌(BI에서 이미 빼지만 한 번 더 확인)
        r['md'] = '\n'.join(l for l in r['md'].split('\n') if not DROP.search(l) and not re.search(r'(?i)(javascript|vbscript|data):', l))
        r['summary'] = '' if DROP.search(r['summary']) else r['summary']
        seen.add(r['id'])
        rows.append(r)
    rows.sort(key=lambda r: r['date'], reverse=True)
    doc = {
        'updated': datetime.date.today().isoformat(),
        'source': 'Business Intelligence',
        'note': '재무 숫자·주주환원 내용 제외, 근거 링크 포함',
        'reports': rows,
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{len(rows)}건 게시 파일 작성' + (f' · 건너뜀 {len(skipped)}건: {", ".join(skipped)}' if skipped else ''))
    for r in rows:
        print(f"- {r['date']} {r['title']} ({r['id']})")
    igs.sort(key=lambda r: r['date'], reverse=True)
    OUT_IX.write_text(json.dumps({'updated': datetime.date.today().isoformat(), 'source': 'Business Intelligence Infographic', 'items': igs}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'Infographic {len(igs)}건 게시 파일 작성')
    for g in igs:
        print(f"- {g['date']} {g['title']} ({g['id']})")


if __name__ == '__main__':
    main()
