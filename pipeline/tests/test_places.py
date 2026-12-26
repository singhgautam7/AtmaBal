import json
import re

from atma_bala_pipeline import places as P


def rec(pid="osm-n1", name="X Police Station", type="police", lat=12.9, lng=77.5, **kw):
    return P.record(id=pid, name=name, type=type, lat=lat, lng=lng, status="community",
                    sourceUrl="u", **kw)


def test_noise_filter():
    for name in ["Department of Prisons & Correctional Services", "Police Headquarters",
                 "CID Office", "City Armed Reserve North", "Commisioner of Police",
                 "DCP Shahdara District Office", "Government Police Quaters", "Police check point",
                 "Regional Police Training School", "Passport Office"]:
        assert P.noise_reason(name), name
    for name in ["Cubbon Park Police Station", "Sabzi Mandi Police Station", "Police Booth",
                 "Crime Against Women Cell", "Police Station Sector-12", "E6"]:
        assert not P.noise_reason(name), name


def test_merge_needs_name_and_distance():
    a = rec("osm-n1", "Indira Nagar Police Station")
    near = rec("osm-w2", "Indiranagar Police Station", lat=12.9005, addr="100 Feet Road")
    far = rec("osm-n3", "Indira Nagar Police Station", lat=12.95)
    other = rec("osm-n4", "Ulsoor Police Station")
    traffic = rec("osm-n5", "Indira Nagar Traffic Police Station")
    kept, alias = P.merge_duplicates([a, near, far, other, traffic], [], "bengaluru")
    assert sorted(p["id"] for p in kept) == ["osm-n3", "osm-n4", "osm-n5", "osm-w2"]
    assert alias == {"osm-n1": "osm-w2"}
    assert not P.similar("D1 Police Station", "D2 Police Station")


def test_toilet_filter():
    assert P.toilet_ok({}) and P.toilet_ok({"male": "yes", "female": "yes"})
    assert P.toilet_ok({"male": "yes", "unisex": "yes"})
    for tags in [{"access": "private"}, {"access": "customers"}, {"access": "no"},
                 {"male": "yes"}, {"female": "no"}]:
        assert not P.toilet_ok(tags), tags


def test_osm_mobiles_dropped_landlines_kept():
    assert P.clean_phone("+91 98450 12345", "bengaluru") == ""
    assert P.clean_phone("9845012345; 080 2294 2222", "bengaluru") == "080 2294 2222"
    assert P.clean_phone("+91 80 2294 2222", "bengaluru") == "+91 80 2294 2222"
    assert P.clean_phone("100", "delhi") == "100"
    assert P.osm_fields({"name": "Sri Medicals 9845012345"}, "bengaluru")["name"] == "Sri Medicals"


def test_official_merge():
    base = [rec("osm-n1", "A Police Station"), rec("osm-n2", "B Police Station"),
            rec("osm-n3", "C Police Station", lat=12.1), rec("osm-n4", "C Police Station", lat=12.2)]
    src = {"source": "Police", "sourceUrl": "https://x.gov.in"}
    log = []
    out = P.apply_official(base, [
        {"match": "osm-n1", "type": "women", "phone": "080 1", **src},
        {"match": "osm-n2", "closed": True, **src},
        {"match": None, "type": "police", "name": "C Police Station", "lat": None, **src},
        {"match": None, "type": "osc", "name": "New OSC", "lat": 12.0, "lng": 77.0, **src},
        {"match": None, "type": "hospital", "name": "No Coords", "lat": None, "lng": None, **src},
        {"match": None, "type": "women", "name": "Phone Only", "phone": "080 2294 2585", **src},
    ], "bengaluru", log)
    by = {p["id"]: p for p in out}
    assert by["osm-n1"]["status"] == "verified" and by["osm-n1"]["type"] == "women"
    assert by["osm-n1"]["name"] == "A Police Station" and by["osm-n1"]["phone"] == "080 1"
    assert "osm-n2" not in by and "off-new-osc" in by and len(by) == 5
    # An official phone number is useful without a pin on the map.
    assert by["off-phone-only"]["lat"] is None
    assert by["osm-n3"]["status"] == "community"
    assert any("ambiguous" in x["reason"] for x in log)
    assert any("no coordinates, phone or address" in x["reason"] for x in log)
    assert P.coverage("bengaluru", out) == "verified" and P.coverage("delhi", out) == "basic"


def test_unconfirmed_mobile_is_held_back():
    e = {"match": None, "type": "osc", "addr": "Some hospital", "lat": None, "sourceUrl": "https://x.gov.in",
         "phone": "9800000000", "officialMobile": True}
    out = P.apply_official([], [{**e, "name": "Held"}, {**e, "name": "Office", "mobileIsOffice": True}], "delhi", [])
    assert {p["name"]: p["phone"] for p in out} == {"Held": "", "Office": "9800000000"}


def test_all_city_files():
    cities = P.city_ids()
    assert len(cities) == 19
    for city in cities:
        text = (P.DATA / city / "places.json").read_text()
        d = json.loads(text)
        assert list(d) == ["city", "coverage", "lastUpdated", "places"] and d["city"] == city
        assert d["coverage"] in ("verified", "basic")
        assert city == "bengaluru" or d["coverage"] == "basic"
        assert len(text.splitlines()) == len(d["places"]) + 2
        ids = [p["id"] for p in d["places"]]
        assert len(ids) == len(set(ids))
        for p in d["places"]:
            assert set(p) - {"traffic", "emergency"} == set(P.FIELDS), p
            assert p["type"] in P.TYPES and p["status"] in ("verified", "community")
            assert re.match(r"(osm-[nwr]\d+|off-[a-z0-9-]+)$", p["id"]), p["id"]
            if p["lat"] is None or p["lng"] is None:
                assert p["status"] == "verified" and (p["phone"] or p["addr"]), p
            else:
                assert isinstance(p["lat"], float) and isinstance(p["lng"], float)
            assert p["sourceUrl"].startswith("https://")
            assert re.match(r"\d{4}-\d\d-\d\d$", p["lastChecked"])
            assert p.get("emergency", True) is True and ("emergency" not in p or p["type"] == "hospital")
            if p["status"] != "verified":  # mobiles only ever from an official source
                assert not (p["phone"] and P.is_mobile(p["phone"], city)), p
                for f in ("name", "addr"):
                    assert P._scrub(p[f], city) == p[f].strip(" ,;-/"), p


def test_station_sharing_a_building_with_an_office_is_kept():
    name = "Whitefield Police Station -Office of the Deputy Commisionner"
    assert P.noise_reason(name) is None
    assert P.station_name(name) == "Whitefield Police Station"
    assert P.noise_reason("Office of the Deputy Commissioner of Police") is not None


def test_wrong_length_phone_is_dropped():
    assert P.clean_phone("080 22434 72", "bengaluru") == ""
    assert P.clean_phone("+91-080-41621415", "bengaluru") != ""
    assert P.clean_phone("100", "bengaluru") == "100"
    for f in P.DATA.glob("*/places.json"):
        for p in json.loads(f.read_text())["places"]:
            assert not p["phone"] or P.is_dialable(p["phone"]), (f.parent.name, p)


def test_hospital_filter():
    for name in ["Government Veterinary Hospital", "Vetinary Hospital", "Sai Dental Hospital",
                 "Aravind Eye Hospital", "Netra Eye Hospital and Research Centre",
                 "Sri Ayurvedic Hospital", "City IVF Hospital", "G.M.C. Multi Speciality Dental Hospital",
                 "Lucid Diagnostics", "Primary Health Centre Elathur", "Anand Clinic", "Apollo Pharmacy",
                 "Dr Rahul Chavan", "सरकारी पशु चिकित्सालय"]:
        assert P.hospital_reason(name, {}), name
    for name in ["Victoria Hospital", "Vani Vilas Women and Children Hospital", "ESI Hospital",
                 "Taluk Head Quarters Hospital", "Divisional Railway Hospital", "Shree Eye & Maternity Hospital",
                 "Aditi General and Eye Hospital", "Metro Hospital and Cancer Institute",
                 "District Hospital", "Community Health Centre Kalady", "सरकारी अस्पताल"]:
        assert not P.hospital_reason(name, {}), name
    assert P.hospital_reason("City Hospital", {"emergency": "no"})
    yes = {"emergency": "yes"}
    assert not P.hospital_reason("Escorts Heart Institute", yes)
    assert all(P.hospital_reason(n, yes) for n in ("Borivali West", "Someone Surname", "The Vein Center"))
    assert P.hospital_reason("City Hospital", {"healthcare:speciality": "ophthalmology"})
    assert not P.hospital_reason("City Hospital", {"healthcare:speciality": "ophthalmology;general"})


def test_every_city_has_named_general_hospitals():
    for city in P.city_ids():
        all_ = json.loads((P.DATA / city / "places.json").read_text())["places"]
        hospitals = [p for p in all_ if p["type"] == "hospital"]
        assert len(hospitals) >= 10, city
        for p in hospitals:
            assert p["name"].strip(), p
            if p["status"] == "community":
                assert not P.excluded_name(p["name"]), p["name"]
                assert not re.search(r"\b(veterinary|ayurved\w*|homoeo\w*|unani|siddha)\b", p["name"], re.I), p
