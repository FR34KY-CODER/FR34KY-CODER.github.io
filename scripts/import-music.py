"""Import playable MP3s, preserving audio quality. Requires mutagen and Pillow."""
import argparse
import hashlib
import io
import json
import re
import shutil
import unicodedata
from pathlib import Path


from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "public/music/downloads"
COVERS = ROOT / "public/images/record-library"
DATA = ROOT / "src/data"

def clean(value):
    value = re.sub(r"(?i)\[?\s*(?:www\.)?(?:my[- ]?free[- ]?mp3|getmp3|fazmusic|pagalworld|songs?spk)[^\s\]]*\]?","",str(value))
    value = re.sub(r"(?i)\s*\(\d+\)$|\s*\[(?:www\.|https?:)[^\]]*\]", "", value)
    return re.sub(r"\s+", " ", value).strip(" ._-")

def norm(value):
    return "".join(c for c in unicodedata.normalize("NFKD",value.casefold()) if c.isalnum())

def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f,"sha256").hexdigest()

def cover(data):
    filename=hashlib.sha256(data).hexdigest()[:20]+".webp"
    target=COVERS/filename
    if not target.exists():
        image=ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
        image.thumbnail((600,600))
        image.save(target,quality=85)
    return "/images/record-library/"+filename

def run(source):
    from mutagen.mp3 import MP3
    MEDIA.mkdir(parents=True,exist_ok=True)
    COVERS.mkdir(parents=True,exist_ok=True)
    seeds=json.loads((DATA/"playback.json").read_text(encoding="utf8"))
    aliases={norm(a["name"]):a["name"] for a in json.loads((DATA/"listening.json").read_text(encoding="utf8"))}
    existing={digest(ROOT/"public"/t["src"].lstrip("/")):t for t in seeds if t["src"].startswith("/music/")}
    tracks=[];seen=set();duplicates=0
    for file in sorted(source.rglob("*")):
        if file.suffix.lower()!=".mp3" or not file.stat().st_size:continue
        audio=MP3(file);tags=audio.tags or {}
        fingerprint=digest(file)
        if fingerprint in seen:
            duplicates+=1
            continue
        seen.add(fingerprint)
        tag=lambda k:clean(tags.get(k,""))
        filename=clean(re.sub(r"^\d{1,2}[. _-]+(?=\D)", "",file.stem))
        label=tag("TIT2") or filename
        credit=tag("TPE1")
        inferred,label_from_name=(filename.split(" - ",1)+[""])[:2]
        if not credit or credit.lower().startswith("unknown"):
            credit=inferred if label_from_name else tag("TPE2")
        if " - " in label:
            suggested,label=label.split(" - ",1)
            if not credit or credit.lower().startswith("unknown"):credit=suggested
        if not credit or credit.lower().startswith("unknown"):credit="Unknown artist"
        credit=clean(credit)
        artist=re.split(r"(?i)\s+feat(?:uring)?\.?\s+|,\s+|;\s*",credit)[0]
        artist=aliases.setdefault(norm(artist),artist)
        title=clean(label) or filename
        album=tag("TALB")
        if album.lower().startswith("unknown"):album=""
        year=tag("TDRC") or tag("TYER")
        track=dict(title=title,artist=artist,credit=credit,album=album or "Unfiled recordings",year=year[:4],art="",url="",kind="Library",seconds=round(audio.info.length))
        old=existing.get(fingerprint)
        if old:
            track.update(old)
        else:
            name=fingerprint[:24]+".mp3"
            target=MEDIA/name
            if not target.exists() or target.stat().st_size!=file.stat().st_size:
                tmp=target.with_suffix(".tmp")
                shutil.copyfile(file,tmp);tmp.replace(target)
            track["src"]="/music/downloads/"+name
        for pic in sorted((v for k,v in tags.items() if k.startswith("APIC")),key=lambda v:v.type!=3):
            try:track["art"]=cover(pic.data);break
            except (OSError,ValueError):continue
        disc=tag("TPOS").split("/")[0];number=tag("TRCK").split("/")[0]
        track.update(disc=int(disc) if disc.isdigit() else 1,number=int(number) if number.isdigit() else 0)
        tracks.append(track)
    path=DATA/"downloads.json";tmp=path.with_suffix(".tmp")
    tmp.write_text(json.dumps(tracks,ensure_ascii=False,indent=1),encoding="utf8");tmp.replace(path)
    print(f"{len(tracks)} unique MP3 files, {duplicates} byte-identical duplicates",flush=True)

if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("source",type=Path);run(parser.parse_args().source)
