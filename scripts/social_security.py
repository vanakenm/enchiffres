"""Build src/data/social_security_be.json: what Belgian social security spends, and how it is funded.

Source: Eurostat (national accounts, ESA 2010), sub-sector S1314 "social security funds":
  - gov_10a_exp: expenditure by function (COFOG), divisions 07 (health) and 10 (social protection);
  - gov_10a_main: revenue by type (social contributions, transfers from other government, taxes).
  - nama_10r_2hhinc: cash social benefits received and social contributions paid by households, per
    region (NUTS 1, by place of residence), with nama_10r_3popgdp for the average population.
Eurostat is used rather than the Belgian budget documents because it is comparable across years
and countries. The latest year with the COFOG detail is taken (it lags about 14 months).

Usage: python scripts/social_security.py
"""
import json
import sys
import urllib.request
from pathlib import Path

API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "social_security_be.json"
GEO, SECTOR = "BE", "S1314"

# COFOG groups shown, in two families: cash benefits and health care.
FUNCTIONS = [
    ("pensions", "Pensions de retraite", "revenus", ["GF1002"]),
    ("survie", "Pensions de survie", "revenus", ["GF1003"]),
    ("maladie", "Indemnités de maladie et d'invalidité", "revenus", ["GF1001"]),
    ("exclusion", "Autres aides sociales", "revenus", ["GF1007", "GF1006", "GF1008", "GF1009"]),
    ("chomage", "Chômage", "revenus", ["GF1005"]),
    ("famille", "Famille et enfants", "revenus", ["GF1004"]),
    ("ambulatoire", "Soins ambulatoires (médecins, kinés, infirmiers…)", "sante", ["GF0702"]),
    ("hopitaux", "Hôpitaux", "sante", ["GF0703"]),
    ("medicaments", "Médicaments et matériel médical", "sante", ["GF0701"]),
    ("sante_autre", "Autres dépenses de santé", "sante", ["GF0704", "GF0705", "GF0706"]),
]


def fetch(dataset, **params):
    query = "&".join(f"{k}={v}" for k, v in params.items())
    with urllib.request.urlopen(f"{API}{dataset}?{query}&lang=fr", timeout=120) as r:
        d = json.load(r)
    # the one dimension with several values (cofog99 or na_item)
    dim = next(k for k in d["id"] if d["size"][d["id"].index(k)] > 1)
    index = {v: k for k, v in d["dimension"][dim]["category"]["index"].items()}
    return {index[int(i)]: v for i, v in d["value"].items()}


REGIONS = {"BE1": "Bruxelles", "BE2": "Flandre", "BE3": "Wallonie"}


def value(dataset, **params):
    query = "&".join(f"{k}={v}" for k, v in params.items())
    with urllib.request.urlopen(f"{API}{dataset}?{query}", timeout=120) as r:
        d = json.load(r)
    values = list(d["value"].values())
    return values[0] if values else None


def regions(year):
    """Per region: benefits received, contributions paid (€) and average population."""
    out = []
    for geo, name in REGIONS.items():
        common = dict(geo=geo, unit="MIO_EUR", time=year)
        received = value("nama_10r_2hhinc", na_item="D62", direct="RECV", **common)
        paid = value("nama_10r_2hhinc", na_item="D61", direct="PAID", **common)
        pop = value("nama_10r_3popgdp", geo=geo, unit="THS", time=year)
        if None in (received, paid, pop):
            return None
        out.append({"id": geo, "name": name, "benefits": round(received * 1e6),
                    "contributions": round(paid * 1e6), "population": round(pop * 1000)})
    return out


def latest_year():
    """Most recent year where the COFOG detail (division 07.1) is published."""
    for year in range(2030, 2015, -1):
        values = fetch("gov_10a_exp", geo=GEO, sector=SECTOR, na_item="TE", unit="MIO_EUR", time=year)
        if values.get("GF0701") is not None:
            return year, values
    raise SystemExit("no COFOG detail found")


def main():
    year, exp = latest_year()
    m = lambda v: round(v * 1e6)  # Eurostat gives millions

    items = [{"id": i, "name": name, "group": group, "value": m(sum(exp.get(c) or 0 for c in codes))}
             for i, name, group, codes in FUNCTIONS]
    other = exp["TOTAL"] - exp["GF07"] - exp["GF10"]
    items.append({"id": "autres", "name": "Autres (administration…)", "group": "autres", "value": m(other)})

    rev = fetch("gov_10a_main", geo=GEO, sector=SECTOR, unit="MIO_EUR", time=year)
    taxes = (rev.get("D2REC") or 0) + (rev.get("D5REC") or 0) + (rev.get("D91REC") or 0)
    known = rev["D61REC"] + rev["D73REC"] + taxes
    funding = [
        {"id": "cotisations", "name": "Cotisations sociales", "value": m(rev["D61REC"]),
         "detail": f"dont {round(rev['D611REC'] / 1000, 1)} Md€ à charge des employeurs".replace(".", ",")},
        {"id": "etat", "name": "Transferts des pouvoirs publics", "value": m(rev["D73REC"])},
        {"id": "impots", "name": "Impôts perçus directement", "value": m(taxes)},
        {"id": "autres", "name": "Autres recettes", "value": m(rev["TR"] - known)},
    ]

    # the regional accounts may lag the national ones by a year
    reg_year = next(y for y in (year, year - 1, year - 2) if regions(y))
    out_regions = regions(reg_year)

    out = {
        "source": "Eurostat, gov_10a_exp et gov_10a_main, sous-secteur S1314 (administrations de sécurité sociale)",
        "year": year,
        "total": m(exp["TOTAL"]),
        "revenue": m(rev["TR"]),
        "items": sorted(items, key=lambda i: -i["value"]),
        "funding": funding,
        "regions": {"year": reg_year, "items": out_regions},
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"{OUT.name}: {year}, spending {exp['TOTAL'] / 1000:.1f} bn, revenue {rev['TR'] / 1000:.1f} bn")
    for i in out["items"]:
        print(f"  {i['value'] / 1e9:6.1f}  {i['name']}")
    for f in funding:
        print(f"  {f['value'] / 1e9:6.1f}  {f['name']}")
    print(f"regions {reg_year}:")
    for r in out_regions:
        print(f"  {r['name']:10} benefits {r['benefits'] / 1e9:5.1f}  contributions {r['contributions'] / 1e9:5.1f}"
              f"  population {r['population']:,}")


if __name__ == "__main__":
    main()
