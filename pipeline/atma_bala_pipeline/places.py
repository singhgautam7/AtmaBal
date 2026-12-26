"""Build data/<city>/places.json (v2 shape).

    python -m atma_bala_pipeline.places fetch        # OSM (Overpass) raw cache, two queries per city
    python -m atma_bala_pipeline.places build        # offline: seed + cache + pipeline/official/*.json
    python -m atma_bala_pipeline.places fetch --force

The seed (pipeline/cache/legacy.json) is a snapshot of the police/women/OSC records taken from
data/*/places.json the first time `build` runs, so later rebuilds never lose or resurrect records.
Without a cache (fresh clone) the current data files are the seed.
"""

from __future__ import annotations

import json
import math
import re
import sys
import time
import unicodedata
from collections import Counter
from datetime import date
from difflib import SequenceMatcher
from itertools import product
from pathlib import Path

import httpx

from .ingest.stations_osm import BBOX, OVERPASS, WOMEN_RE

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data"
CACHE = ROOT / "pipeline" / "cache"
OFFICIAL = ROOT / "pipeline" / "official"
CHANGES = ROOT / "specs" / "research" / "places-changes.json"

MIRRORS = [OVERPASS, "https://overpass.kumi.systems/api/interpreter"]
UA = "AtmaBala-places/1.0 (static women-safety reference; build-time)"
TYPES = ["women", "police", "osc", "hospital", "washroom", "pharmacy"]
FIELDS = ["id", "type", "name", "addr", "phone", "lat", "lng", "hours", "status", "source",
          "sourceUrl", "lastChecked"]
MERGE_M = 250
# STD codes per city: tells a landline from a mobile (both can be 10 digits).
STD = {
    "bengaluru": "80", "ahmedabad": "79", "chennai": "44", "coimbatore": "422", "delhi": "11 120 124 129",
    "ghaziabad": "120 11", "hyderabad": "40", "indore": "731", "jaipur": "141", "kanpur": "512",
    "kochi": "484 478", "kolkata": "33", "kozhikode": "495 496 483 494", "lucknow": "522",
    "mumbai": "22", "nagpur": "712", "patna": "612", "pune": "20", "surat": "261",
}

# ---------------------------------------------------------------- police noise / names

NOISE = [
    ("prison/jail", r"\bprisons?\b|\bjail\b|correctional"),
    ("headquarters", r"head ?qu?a?r?t[ea]?rs?\b|headqua"),
    ("senior officer / district office",
     r"comm?iss?ion+er|comiss|commision|\b(dcp|acp|dsp|addl?\.? cp)\b|superintendent of police|"
     r"director general|inspector general|district police (office|chief)"),
    ("CID / crime branch / specialist bureau",
     r"\b(cid|ccb)\b|crime branch|special branch|anti[- ]corruption|economic offences|"
     r"records bureau|computer communication|police research|dog squad|radio"),
    ("armed reserve / battalion / paramilitary",
     r"armed (reserve|police)|state reserve|\b(car|dar|ksrp|crpf|cisf)\b|reserve (police|line)|"
     r"batt?all?ion|central (reserve|industrial)|parade ground"),
    ("training / academy", r"training|academy"),
    ("residential / camp / lines",
     r"\bqu?a?rters?\b|quaters|residential|residence|police (line|camp)s?\b|transit camp"),
    ("unstaffed check post / kiosk / control point",
     r"check ?(post|point)|\bpolice point\b|cabin|watch ?tower|kiosk|signal control|control room"),
    ("not a police station",
     r"passport|no entry|prepaid auto|public facilitation|cerebtec|\bcustoms\b|fisheries|"
     r"nishkam seva|sabzi mandi$|^metro walk$|^karan gate$|^hvf$|^digital printer$|^suvidha seva$|\bRPF\b"),
]
NOISE = [(why, re.compile(rx, re.I)) for why, rx in NOISE]
TRAFFIC_RE = re.compile(r"traff?ic", re.I)
WOMEN_PLUS = re.compile(WOMEN_RE.pattern + r"|\bAWPS\b|woman|महिला|மகளிர்|মহিলা|మహిళ|ಮಹಿಳಾ|വനിത", re.I)


# "Whitefield Police Station -Office of the Deputy Commissioner": a real station
# that shares its building with an office. Keep it, under the station's name.
SHARED_STATION = re.compile(r"^(?P<name>[^-,(]+ police station)\s*[-,(]\s*office of", re.I)


def station_name(name: str) -> str:
    m = SHARED_STATION.match(name.strip())
    return m["name"] if m else name.strip()


def noise_reason(name: str) -> str | None:
    """Why this is not a place she can walk into for police help, or None."""
    if SHARED_STATION.match(name.strip()):
        return None
    return next((why for why, rx in NOISE if rx.search(name.strip())), None)


def is_women(name: str, tags: dict | None = None) -> bool:
    if re.search(r"booth", name, re.I):  # a help booth is not a women's police station
        return False
    return bool(WOMEN_PLUS.search(name)) or (tags or {}).get("police") == "women"


def norm(name: str) -> str:
    n = name.lower()
    if "unnamed in osm" in n:
        return ""
    n = re.sub(r"\bp\.\s?s\.?", " ps ", n)
    n = re.sub(r"poll?ice|poice", "police", n)
    n = re.sub(r"police ?(station|sation|staion|strion|stn|thana)s?|\b(ps|thana)\b", " ", n)
    return "".join(c for c in n if unicodedata.category(c)[0] in "LMN")


def metres(a: dict, b: dict) -> float:
    dy = (a["lat"] - b["lat"]) * 111_320
    dx = (a["lng"] - b["lng"]) * 111_320 * math.cos(math.radians(a["lat"]))
    return math.hypot(dx, dy)


def _kind(name: str) -> tuple:
    low = name.lower()
    return (bool(TRAFFIC_RE.search(low)), "booth" in low, bool(re.search(r"ch[ao]wk|chou?ki", low)),
            "post" in low, tuple(re.findall(r"\d+", low)))


def similar(a: str, b: str) -> bool:
    if _kind(a) != _kind(b):
        return False
    x, y = norm(a), norm(b)
    return x == y or (bool(x and y) and SequenceMatcher(None, x, y).ratio() >= 0.88)


def richness(p: dict) -> tuple:
    return (p["status"] == "verified", sum(bool(p[k]) for k in ("phone", "addr", "hours")),
            "unnamed" not in p["name"].lower(), " old " not in p["name"].lower(), "/way/" in p["sourceUrl"], len(p["name"]))


# ---------------------------------------------------------------- hospitals

# Not a general hospital she could go to in an emergency. Whole words.
def _words(rx: str) -> re.Pattern:
    return re.compile(rf"\b(?:{rx})\b", re.I)


NEVER_HOSPITAL = [(why, _words(rx)) for why, rx in [
    ("animal hospital", r"vet[a-z]{0,4}n[a-z]?ry|vet|animals?|pets?"),
    ("AYUSH / naturopathy / yoga",
     r"ayur\w*|aayur\w*|arya vaidya\w*|homoeo\w*|homoep\w*|homeo\w*|unani|siddha|"
     r"naturopath\w*|prakritik|yoga|acupunct\w*"),
    ("dental", r"(?:general|multi[- ]?spe?ci?ali?ty) dental|dental venue"),
    ("closed", r"disused|abandoned|closed|under construction"),
    ("office or part of a campus",
     r"office|canteen|hostel|(?<!head )quarters|parking|mortuary|department|dept|medical room|"
     r"nursing (?:school|college)"),
    ("health sub-centre / primary health centre",
     r"sub[- ]?cent(?:re|er)|primary health cent(?:re|er)|health post"),
]]
# One speciality. Kept anyway when the name also says it is general (GENERAL_HOSPITAL).
ONE_SPECIALITY = [(why, _words(rx)) for why, rx in [
    ("dental", r"dental|dentist(?:ry)?"),
    ("eye", r"eyes?|eyecare|op?h?thal\w*|netr\w*|neth?ralaya\w*|retina|lasik|vision (?:care|cent(?:re|er))"),
    ("hair / skin / cosmetic", r"hair|skin|derma\w*|cosmetic\w*|aesthetics?"),
    ("fertility", r"(?:in)?fertility|ivf"),
    ("physiotherapy", r"physiotherapy|physio"),
    ("rehabilitation / de-addiction", r"rehab|rehabilitation|de[- ]?addiction"),
    ("diagnostics / lab / blood bank",
     r"diagnostics?|scan(?:ning)? (?:centre|center)|laborator(?:y|ies)|blood bank"),
    ("cancer", r"cancer|canser|onco\w*"),
    ("mental health", r"mental|psychiatr\w*"),
    ("TB / leprosy / piles", r"tb|tuberculosis|leprosy|piles"),
]]
GENERAL_HOSPITAL = _words(r"general|multi[- ]?spe?ci?ali?ty|multispecial\w*|maternity|children'?s?|"
                          r"women'?s?|medical (?:and|&) dental")
# "X Hospital and Dental Care" is a hospital with an extra; "X Eye Hospital and ..." is not.
HOSPITAL_PLUS = re.compile(r"hospitals?\s*(?:&|\band\b)", re.I)
# Animal / AYUSH / eye / dental in local scripts (no \b: it is unreliable with vowel signs).
LOCAL_EXCLUDED = re.compile(
    r"पशु|ಪಶು|పశు|পশু|પશુ|கால்நடை|മൃഗാശുപത്രി|आयुर्वे|होम्यो|ಆಯುರ್ವೇದ|ఆయుర్వేద|আয়ুর্বেদ|આયુર્વેદ|ஆயுர்வேத|"
    r"ആയുർവേദ|ആയൂർവേദ|ഹോമിയോ|नेत्र|दंत")
# OSM here tags clinics, single doctors and medical shops as hospitals too, so the name has to
# say hospital (or be a kind of public or teaching hospital). emergency=yes also counts.
HOSPITAL_WORD = re.compile(
    r"h[aio]?[sp]+[a-z]{0,3}ital|\bhosp\b|nursing home|maternity|medical college|medical sciences|"
    r"\baiims\b|community health cent|\bchc\b|prasuti|rugnalaya|chikitsalaya|aspatal|"
    r"अस्पताल|चिकित्सालय|रुग्णालय|हॉस्पिटल|ಆಸ್ಪತ್ರೆ|மருத்துவமனை|হাসপাতাল|ആശുപത്രി|ఆసుపత్రి|ఆస్పత్రి|હોસ્પિટલ", re.I)
# A tag alone is not enough: some are a doctor's own name, a ward or an area.
FACILITY_WORD = re.compile(r"hospital|institut|cent(?:re|er)|medi|health|heart|emergency block", re.I)
NOT_EMERGENCY_SPECIALITY = {
    "ophthalmology", "dentistry", "dental", "dermatology", "plastic_surgery", "cosmetic",
    "fertility", "physiotherapy", "rehabilitation", "radiology", "ayurveda", "homeopathy",
    "veterinary", "oncology", "psychiatry",
}


def excluded_name(name: str) -> str | None:
    """Why the name itself rules it out, or None."""
    why = next((w for w, rx in NEVER_HOSPITAL if rx.search(name)), None)
    if why or GENERAL_HOSPITAL.search(name):
        return why
    plus = HOSPITAL_PLUS.search(name)
    head = name[:plus.start()] if plus else name
    return next((w for w, rx in ONE_SPECIALITY if rx.search(head)), None)


def hospital_reason(name: str, tags: dict) -> str | None:
    """Why this OSM hospital is not listed, or None."""
    if tags.get("emergency") == "no":
        return "tagged emergency=no"
    if tags.get("disused") == "yes" or tags.get("abandoned") == "yes" or \
            tags.get("opening_hours") in ("closed", "off"):
        return "closed"
    names = " ".join([name, tags.get("name", "")]).replace("_", " ")
    why = excluded_name(name) or excluded_name(tags.get("name", "").replace("_", " "))
    if why:
        return why
    if LOCAL_EXCLUDED.search(names):
        return "animal / AYUSH / eye / dental (local-language name)"
    spec = {x.strip() for x in tags.get("healthcare:speciality", "").lower().split(";") if x.strip()}
    if spec and spec <= NOT_EMERGENCY_SPECIALITY:
        return "speciality: " + ", ".join(sorted(spec))
    if not HOSPITAL_WORD.search(names):
        if re.match(r"dr\b", name, re.I):
            return "a single doctor, not a hospital"
        if tags.get("emergency") != "yes":
            return "name does not say hospital"
        if not FACILITY_WORD.search(names) or re.search(r"\bvein\b", names, re.I):
            return "name does not say what the place is"
    return None


def merge_duplicates(places: list[dict], log: list, city: str) -> tuple[list[dict], dict]:
    """Similar name AND within MERGE_M. Never name alone."""
    kept: list[dict] = []
    alias: dict[str, str] = {}
    group = {"women": "p", "police": "p", "hospital": "h"}
    for p in sorted(places, key=richness, reverse=True):
        hit = next((k for k in kept if p["type"] in group and group.get(k["type"]) == group[p["type"]]
                    and p["lat"] is not None and k["lat"] is not None
                    and metres(p, k) < MERGE_M and similar(p["name"], k["name"])), None)
        if not hit:
            kept.append(p)
            continue
        for f in ("phone", "addr", "hours"):
            hit[f] = hit[f] or p[f]
        if p.get("emergency"):
            hit["emergency"] = True
        if p["type"] == "women":
            hit["type"] = "women"
        alias[p["id"]] = hit["id"]
        log.append({"city": city, "action": "merge", "id": p["id"], "name": p["name"],
                    "into": hit["id"], "intoName": hit["name"],
                    "reason": f"similar name, {round(metres(p, hit))} m apart"})
    return kept, alias


# ---------------------------------------------------------------- phones / OSM records

def is_mobile(number: str, city: str) -> bool:
    d = re.sub(r"\D", "", number)
    if len(d) == 12 and d.startswith("91"):
        d = d[2:]
    elif len(d) == 11 and d.startswith("0"):
        d = d[1:]
    if len(d) != 10 or d[0] not in "6789":
        return False
    return not any(d.startswith(c) and d[len(c)] in "234567" for c in STD.get(city, "").split())


def is_dialable(number: str) -> bool:
    """Right number of digits for India. A wrong number is worse than none."""
    d = re.sub(r"\D", "", number)
    if len(d) > 10 and d.startswith("91"):
        d = d[2:].lstrip("0")
    d = d.lstrip("0")
    return len(d) == 10 or bool(re.fullmatch(r"1\d{2}|1800\d{6,7}|1860\d{7}", d))


def clean_phone(raw: str, city: str) -> str:
    """First usable number. OSM mobiles may be personal, so they are never published."""
    for part in re.split(r"[;,/|]| or ", raw or ""):
        part = part.strip()
        if is_dialable(part) and not is_mobile(part, city):
            return part
    return ""


def _scrub(text: str, city: str) -> str:
    return re.sub(r"(?<!\d)(\+?91[\s-]?)?0?[6-9]\d(?:[\s-]?\d){8}(?!\d)",
                  lambda m: "" if is_mobile(m[0], city) else m[0], text).strip(" ,;-/")


def toilet_ok(tags: dict) -> bool:
    if tags.get("access") in ("private", "no", "customers") or tags.get("female") == "no":
        return False
    return not (tags.get("male") == "yes"
                and tags.get("female") != "yes" and tags.get("unisex") != "yes")


def osm_fields(tags: dict, city: str) -> dict:
    addr = tags.get("addr:full") or ", ".join(
        tags[k] for k in ("addr:housenumber", "addr:street", "addr:suburb", "addr:postcode")
        if tags.get(k))
    return {
        "name": _scrub(tags.get("name:en") or tags.get("name") or "", city),
        "addr": _scrub(" ".join(addr.split()), city),
        "phone": clean_phone(tags.get("phone") or tags.get("contact:phone") or "", city),
        "hours": tags.get("opening_hours", ""),
    }


def record(**kw) -> dict:
    return {**{f: "" for f in FIELDS}, **kw}


def osm_record(el: dict, ptype: str, city: str) -> dict | None:
    c = el.get("center", el)
    if c.get("lat") is None:
        return None
    return record(
        id=f"osm-{el['type'][0]}{el['id']}", type=ptype, **osm_fields(el.get("tags", {}), city),
        lat=round(c["lat"], 5), lng=round(c["lon"], 5), status="community",
        source="OpenStreetMap",
        sourceUrl=f"https://www.openstreetmap.org/{el['type']}/{el['id']}",
        lastChecked=date.today().isoformat())


# ---------------------------------------------------------------- seed + cache

def city_ids() -> list[str]:
    return [c["id"] for c in json.loads((DATA / "shared" / "cities.json").read_text())["cities"]]


def seed() -> dict:
    path = CACHE / "legacy.json"
    if path.exists():
        return json.loads(path.read_text())
    out = {}
    for city in city_ids():
        f = DATA / city / "places.json"
        out[city] = []
        for p in json.loads(f.read_text())["places"] if f.exists() else []:
            if p["type"] not in ("women", "police", "osc") or p["id"].startswith("off-"):
                continue
            m = re.match(r"OSM (node|way|relation)/(\d+)", p.get("source", ""))
            if m:
                pid = f"osm-{m[1][0]}{m[2]}"
                url = f"https://www.openstreetmap.org/{m[1]}/{m[2]}"
            elif p["id"].startswith("osm-"):
                pid, url = p["id"], p["sourceUrl"]
            elif p["type"] == "osc":
                pid = "off-sakhi-vani-vilas"
                url = "https://nominatim.openstreetmap.org/search?q=Vanivilas+Hospital+Bengaluru"
            else:
                continue
            addr = p.get("addr", "")
            if p["type"] == "women" and addr == "Banashankari 2nd Stage":
                addr = ""  # hard-coded fallback in the old ingest, not from any source
            out[city].append(record(
                id=pid, type=p["type"], name=p["name"], addr=addr,
                phone=clean_phone(p.get("phone", ""), city), lat=round(p["lat"], 5),
                lng=round(p["lng"], 5), status="community", source="OpenStreetMap",
                sourceUrl=url, lastChecked=p.get("lastVerified") or p.get("lastChecked", "")))
    CACHE.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(out, ensure_ascii=False))
    return out


def bbox(city: str, recs: list[dict]) -> tuple:
    """(S, W, N, E): police extent + ~3 km, at least ~22 km across."""
    if city == "bengaluru":
        return BBOX
    out = []
    for key in ("lat", "lng"):
        vals = [r[key] for r in recs]
        lo, hi = min(vals) - 0.028, max(vals) + 0.028
        mid, half = (lo + hi) / 2, max((hi - lo) / 2, 0.1)
        out.append((round(mid - half, 4), round(mid + half, 4)))
    return (out[0][0], out[1][0], out[0][1], out[1][1])


# cache file suffix -> Overpass selector
QUERIES = [("", '["amenity"~"^(police|toilets|pharmacy)$"]'), ("-hospital", '["amenity"="hospital"]')]


def fetch(force: bool = False) -> None:
    legacy = seed()
    (CACHE / "osm").mkdir(parents=True, exist_ok=True)
    failed = []
    for (city, recs), (suffix, select) in product(legacy.items(), QUERIES):
        path = CACHE / "osm" / f"{city}{suffix}.json"
        if path.exists() and not force:
            continue
        box = ",".join(map(str, bbox(city, recs)))
        query = f'[out:json][timeout:180];nwr{select}({box});out center tags;'
        for attempt in range(8):
            url = MIRRORS[attempt % len(MIRRORS)]
            try:
                r = httpx.post(url, data={"data": query}, headers={"User-Agent": UA}, timeout=200)
                r.raise_for_status()
                body = r.json()
                if "runtime error" in body.get("remark", ""):
                    raise ValueError(body["remark"])
                path.write_text(json.dumps(body["elements"], ensure_ascii=False))
                print(city, len(body["elements"]), url, flush=True)
                break
            except (httpx.HTTPError, ValueError) as e:
                print(f"{city}: {url} failed: {str(e)[:120]}", flush=True)
                time.sleep(10 * (attempt + 1))
        else:
            failed.append(city + suffix)
        time.sleep(10)
    if failed:
        sys.exit(f"failed: {failed} (run fetch again)")


# ---------------------------------------------------------------- official merge

def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60]


def apply_official(places: list[dict], entries: list[dict], city: str, log: list,
                   alias: dict | None = None, removed: dict | None = None) -> list[dict]:
    alias, removed = alias or {}, removed or {}
    by_id = {p["id"]: p for p in places}

    def note(action: str, e: dict, reason: str, pid: str = "") -> None:
        log.append({"city": city, "action": action, "id": pid or e.get("match") or "",
                    "name": e.get("name", ""), "reason": reason})

    for e in entries:
        m = e.get("match")
        hit = by_id.get(alias.get(m, m)) if m else None
        if not hit and m in removed and not e.get("closed"):
            hit = by_id[m] = removed[m]
            places.append(hit)
            note("official-restore", e, "official source matches a record removed as noise", m)
        if not hit:
            if m:
                note("official-unknown-id", e, "match id not found, trying name + type")
            same = [p for p in by_id.values()
                    if p["type"] == e["type"] and norm(p["name"]) == norm(e["name"]) != ""]
            if len(same) > 1 and e.get("lat") is not None:
                same = [p for p in same if metres(p, e) < MERGE_M]
            if len(same) > 1:
                note("official-skip", e, "ambiguous name match: " + ", ".join(p["id"] for p in same))
                continue
            if same:
                hit = same[0]
                note("official-name-match", e, "matched by name + type", hit["id"])
        if e.get("closed"):
            if hit:
                by_id.pop(hit["id"])
                places.remove(hit)
                note("remove", e, f"closed per {e.get('sourceUrl', '')}", hit["id"])
            else:
                note("official-skip", e, "closed, but no record to remove")
            continue
        if not e.get("sourceUrl"):
            note("official-skip", e, "no sourceUrl")
            continue
        # A listed mobile may be a staff member's own. It ships only once the page shows it
        # is the office line, or someone has phoned it: set "mobileIsOffice": true.
        if e.get("officialMobile") and not e.get("mobileIsOffice"):
            note("mobile-held-back", e, "listed mobile not confirmed as an office line")
            e = {**e, "phone": ""}
        if not hit:
            no_pin = e.get("lat") is None or e.get("lng") is None
            if no_pin and not (e.get("phone") or e.get("addr")):
                note("official-skip", e, "no coordinates, phone or address")
                continue
            base = pid = "off-" + (slug(e["name"]) or e["type"])
            n = 2
            while pid in by_id:
                pid, n = f"{base}-{n}", n + 1
            hit = by_id[pid] = record(id=pid, type=e["type"],
                                      lat=None if no_pin else round(e["lat"], 5),
                                      lng=None if no_pin else round(e["lng"], 5))
            places.append(hit)
        for f in ("type", "name", "addr", "phone", "hours", "source", "sourceUrl"):
            if e.get(f):
                hit[f] = e[f]
        hit["status"] = "verified"
        hit["lastChecked"] = e.get("lastChecked") or date.today().isoformat()
        if hit["type"] not in ("police", "women"):
            hit.pop("traffic", None)
    return places


def load_official() -> dict[str, list]:
    out: dict[str, list] = {}
    for f in sorted(OFFICIAL.glob("places_*.json")) if OFFICIAL.exists() else []:
        for city, entries in json.loads(f.read_text()).items():
            out.setdefault(city, []).extend(entries)
    return out


# ---------------------------------------------------------------- build

def build_city(city: str, recs: list[dict], elements: list[dict], official: list[dict],
               log: list) -> list[dict]:
    osm = {f"osm-{e['type'][0]}{e['id']}": e for e in elements}
    places = [dict(r) for r in recs]
    have = {p["id"] for p in places}
    for p in places:  # fill phone/addr/hours from today's OSM tags
        p["phone"] = clean_phone(p["phone"], city)
        el = osm.get(p["id"])
        if el:
            new = osm_fields(el.get("tags", {}), city)
            for f in ("phone", "addr", "hours"):
                p[f] = p[f] or new[f]
            p["lastChecked"] = date.today().isoformat()

    extra = []
    for pid, el in sorted(osm.items()):
        tags = el.get("tags", {})
        kind = tags.get("amenity")
        if kind == "police" and pid not in have and is_women(tags.get("name", ""), tags):
            r = osm_record(el, "women", city)
        elif kind == "toilets" and toilet_ok(tags):
            r = osm_record(el, "washroom", city)
        elif kind == "pharmacy":
            r = osm_record(el, "pharmacy", city)
        elif kind == "hospital":
            r = osm_record(el, "hospital", city)
            if r:
                why = "no name" if not r["name"] else hospital_reason(r["name"], tags)
                if why:
                    log.append({"city": city, "action": "remove", "id": pid, "name": r["name"],
                                "reason": f"hospital: {why}"})
                    continue
                if tags.get("emergency") == "yes":
                    r["emergency"] = True
        else:
            continue
        if r:
            (places if kind == "police" else extra).append(r)

    removed, clean = {}, []
    for p in places:
        why = noise_reason(p["name"]) if p["type"] != "osc" else None
        if why:
            removed[p["id"]] = p
            log.append({"city": city, "action": "remove", "id": p["id"], "name": p["name"],
                        "reason": why})
            continue
        p["name"] = station_name(p["name"])
        if p["type"] in ("police", "women"):
            tags = osm.get(p["id"], {}).get("tags", {})
            local = is_women(tags.get("name", ""), tags) and not re.search("booth", p["name"], re.I)
            p["type"] = "women" if is_women(p["name"]) or local else "police"
            if TRAFFIC_RE.search(p["name"]):
                p["traffic"] = True
        clean.append(p)

    clean, alias = merge_duplicates(clean, log, city)
    # Hospitals: merge OSM node/way twins first (else an official name match is ambiguous),
    # then again so an official record absorbs a twin it did not match.
    hospitals, same = merge_duplicates([p for p in extra if p["type"] == "hospital"], log, city)
    alias.update(same)
    extra = [p for p in extra if p["type"] != "hospital"]
    clean = apply_official(clean + extra + hospitals, official, city, log, alias, removed)
    hospitals, _ = merge_duplicates([p for p in clean if p["type"] == "hospital"], log, city)
    clean = [p for p in clean if p["type"] != "hospital"] + hospitals
    order = {t: i for i, t in enumerate(TYPES)}
    return sorted(clean, key=lambda p: (order[p["type"]], p["id"]))


def coverage(city: str, places: list[dict]) -> str:
    verified = {p["type"] for p in places if p["status"] == "verified"}
    return "verified" if city == "bengaluru" and {"women", "osc"} <= verified else "basic"


def dump(city: str, places: list[dict]) -> str:
    head = json.dumps({"city": city, "coverage": coverage(city, places),
                       "lastUpdated": date.today().isoformat()}, separators=(",", ":"))
    rows = ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in places)
    return f'{head[:-1]},"places":[\n{rows}\n]}}\n'


def build() -> None:
    legacy, official = seed(), load_official()
    log: list = []
    meta = {"lastUpdated": date.today().isoformat(),
            "attribution": "Map data © OpenStreetMap contributors (ODbL)", "cities": {}}
    for city in city_ids():
        caches = [CACHE / "osm" / f"{city}{suffix}.json" for suffix, _ in QUERIES]
        elements = [e for c in caches if c.exists() for e in json.loads(c.read_text())]
        places = build_city(city, legacy[city], elements, official.get(city, []), log)
        (DATA / city / "places.json").write_text(dump(city, places))
        counts = Counter(p["type"] for p in places)
        meta["cities"][city] = {"coverage": coverage(city, places),
                                "counts": {t: counts[t] for t in TYPES}}
        size = {t: sum(len(json.dumps(p, ensure_ascii=False).encode())
                       for p in places if p["type"] == t) // 1024 for t in TYPES}
        print(f"{city:11} {'' if elements else '(no OSM cache) '}"
              f"{dict(counts)} KB={ {t: k for t, k in size.items() if k} }")
    for city in set(official) - set(city_ids()):
        print("official entries for unknown city:", city)
    (DATA / "shared" / "places-meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    CHANGES.parent.mkdir(parents=True, exist_ok=True)
    CHANGES.write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in log) + "\n]\n")
    print("changes:", dict(Counter(x["action"] for x in log)))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "fetch":
        fetch("--force" in sys.argv)
    elif cmd == "build":
        build()
    else:
        sys.exit(__doc__)
