"""抓 YouTube 頻道數據（訂閱數、影片數、頭像、最新 6 支長影片），寫入 assets/yt-stats.json。
GitHub Actions 每天執行一次；本機也可以手動跑：python3 _tools/yt_stats.py"""
import json, re, os, sys, datetime, urllib.request, xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'yt-stats.json')
HANDLE = 'tsuche_daily'
CHANNEL = 'UC59fw6oJCNuQE8skTFlDynA'
LONG_FORM = 'UULF' + CHANNEL[2:]   # 頻道「影片」清單，不含 Shorts

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en'})
    return urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'ignore')

try:
    old = json.load(open(OUT, encoding='utf-8'))
except Exception:
    old = {}
data = dict(old)

# 訂閱數、影片數、頭像
try:
    html = get(f'https://www.youtube.com/@{HANDLE}?hl=en')
    def num(label):
        m = re.search(r'"content":"([0-9.,]+)(K?) ' + label + '"', html)
        if not m: return None
        n = float(m.group(1).replace(',', ''))
        return int(round(n * 1000)) if m.group(2) else int(n)
    subs, videos = num('subscribers'), num('videos')
    if subs is not None: data['subscribers'] = subs
    if videos is not None: data['videos'] = videos
    m = re.search(r'<meta property="og:image" content="([^"]+)"', html)
    if m: data['avatar'] = m.group(1).split('=')[0] + '=s176-c-k-c0x00ffffff-no-rj'
except Exception as e:
    print('頻道頁讀取失敗，保留舊數據：', e)

# 最新 6 支長影片
try:
    ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}
    root = ET.fromstring(get(f'https://www.youtube.com/feeds/videos.xml?playlist_id={LONG_FORM}'))
    latest = []
    for e in root.findall('a:entry', ns)[:6]:
        latest.append({
            'id': e.find('yt:videoId', ns).text,
            'title': e.find('a:title', ns).text,
            'date': e.find('a:published', ns).text[:10].replace('-', '/'),
        })
    if latest: data['latest'] = latest
except Exception as e:
    print('影片清單讀取失敗，保留舊清單：', e)

if {k: v for k, v in data.items() if k != 'updated'} == {k: v for k, v in old.items() if k != 'updated'}:
    print('數據沒變，不更新'); sys.exit(0)
data['updated'] = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).strftime('%Y/%m/%d')
json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('已更新：', data.get('subscribers'), data.get('videos'), len(data.get('latest', [])), '支影片')
