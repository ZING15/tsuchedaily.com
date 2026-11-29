"""抓 YouTube 頻道數據（訂閱數、影片數），寫入 assets/yt-stats.json。
GitHub Actions 每天執行一次；本機也可以手動跑：python3 _tools/yt_stats.py"""
import json, re, os, sys, datetime, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'yt-stats.json')
HANDLE = 'tsuche_daily'

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en'})
    return urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'ignore')

try:
    old = json.load(open(OUT, encoding='utf-8'))
except Exception:
    old = {}
data = {k: v for k, v in old.items() if k in ('subscribers', 'videos', 'updated')}

# 訂閱數、影片數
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
except Exception as e:
    print('頻道頁讀取失敗，保留舊數據：', e)

if {k: v for k, v in data.items() if k != 'updated'} == {k: v for k, v in old.items() if k != 'updated'}:
    print('數據沒變，不更新'); sys.exit(0)
data['updated'] = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).strftime('%Y/%m/%d')
json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('已更新：', data.get('subscribers'), '訂閱', data.get('videos'), '支影片')
