"""Fill missing album metadata and artist portraits using exact catalog matches."""
import concurrent.futures
import json
import re
import time
import urllib.parse
import urllib.request
from importlib import import_module

lib=import_module("import-music")
data=lib.DATA
path=data/"downloads.json"
tracks=json.loads(path.read_text(encoding="utf8"))
def fetch(url):
    for attempt in range(2):
        try:
            with urllib.request.urlopen(url,timeout=7) as response:return response.read()
        except OSError:
            if not attempt:time.sleep(.5)
    return b""
def search(kind,query):
    try:return json.loads(fetch("https://api.deezer.com/search/"+kind+"?"+urllib.parse.urlencode(dict(q=query,limit=5)))).get("data",[])
    except (ValueError,AttributeError):return []
def titlekey(s):return lib.norm(re.split(r"\s*[\[(]",s)[0])
def trackmeta(t):
    if t["art"] and t["album"]!="Unfiled recordings":return
    if t["artist"]=="Unknown artist":return
    hits=search("track",t["artist"]+" "+t["title"])
    for hit in hits:
        if lib.norm(hit["artist"]["name"])!=lib.norm(t["artist"]) or titlekey(hit["title"])!=titlekey(t["title"]):continue
        album=hit["album"]
        if t["album"]=="Unfiled recordings":t["album"]=album["title"]
        if not t["art"] and lib.norm(t["album"])==lib.norm(album["title"]) and album.get("cover_medium"):
            try:t["art"]=lib.cover(fetch(album["cover_medium"]))
            except (OSError,ValueError):pass
        break
known={lib.norm(t["name"]):t["art"] for t in json.loads((data/"listening.json").read_text(encoding="utf8"))}
def portrait(name):
    if lib.norm(name) in known:return name,known[lib.norm(name)]
    for a in search("artist",name):
        if lib.norm(name)==lib.norm(a["name"]) and a.get("picture_medium") and a.get("picture") and 'artist//' not in a['picture_medium']:
            try:return name,lib.cover(fetch(a["picture_medium"]))
            except (OSError,ValueError):break
    return name,""
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    portraits=dict(pool.map(portrait,sorted(set(t["artist"] for t in tracks)-{"Unknown artist"})))
    (data/"artist-art.json").write_text(json.dumps({k:v for k,v in portraits.items() if v},ensure_ascii=False,indent=1),encoding="utf8")
    print("portraits",sum(bool(v) for v in portraits.values()),len(portraits),flush=True)
    list(pool.map(trackmeta,tracks))
covers={(lib.norm(t["album"]),lib.norm(t["artist"])):t["art"] for t in tracks if t["art"] and t["album"]!="Unfiled recordings"}
for t in tracks:t["art"]=t["art"] or covers.get((lib.norm(t["album"]),lib.norm(t["artist"])),"") or "/images/record-sleeve.svg"
path.write_text(json.dumps(tracks,ensure_ascii=False,indent=1),encoding="utf8")
print("album artwork",sum(t["art"]!="/images/record-sleeve.svg" for t in tracks),len(tracks))
