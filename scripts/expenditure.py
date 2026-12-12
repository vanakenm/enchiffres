"""Build src/data/expenditure_be.json: the federal budget as a drill-down tree.

Two sources, both from the SPF BOSA:
  1. The expenditure budget at basic-allocation level, from the JSON API behind
     https://budget.infocenter.belgium.be (undocumented; the same calls its "CSV" button makes).
     Amounts are payment credits ("crédits de liquidation") of the current budget.
  2. Transfers to communities and regions under the Special Financing Act (LSF),
     an xlsx published on bosa.belgium.be. Most of this money is paid out of revenue
     (shares of VAT and personal income tax), so it is not in the expenditure budget.

The community dotations that *are* in the expenditure budget (section 01, economic
codes 45.xx / 85.75) are moved from section 01 to the LSF branch, so nothing counts twice.

A third source, Statbel's population on 1 January (by municipality), gives the population
each community and region serves, to compare transfers per inhabitant.

Usage: python scripts/expenditure.py   (needs openpyxl)
"""
import csv
import io
import json
import zipfile
import sys
import urllib.request
from pathlib import Path

import openpyxl

API = "https://budget.infocenter.belgium.be/api"
LSF_XLSX = ("https://bosa.belgium.be/sites/default/files/content/documents/"
            "01%202026%20Transferts%20LSF%202014-2026%20Communaut%C3%A9s%20et%20r%C3%A9gions.xlsx")
POPULATION_ZIP = ("https://statbel.fgov.be/sites/default/files/files/opendata/"
                  "bevolking%20naar%20woonplaats%2C%20nationaliteit%20burgelijke%20staat%20%2C%20leeftijd%20en%20geslacht/"
                  "TF_SOC_POP_STRUCT_{year}.zip")
# The nine municipalities of the German-speaking area (REFNIS codes)
GERMAN_SPEAKING = {"63001", "63012", "63013", "63023", "63040", "63048", "63061", "63067", "63087"}
# Brussels residents have no official community: split 80 % French / 20 % Flemish, the key the
# Special Financing Act itself uses between the COCOF and the VGC.
BRUSSELS_FR = 0.8
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "expenditure_be.json"

# Short labels for the budget sections (first two digits of a basic allocation code).
SECTIONS = {
    "01": "Dotations (Famille royale, Parlement, Cours…)",
    "02": "Chancellerie du Premier ministre",
    "06": "Stratégie et Appui (BOSA)",
    "07": "Organes indépendants",
    "12": "Justice",
    "13": "Intérieur",
    "14": "Affaires étrangères",
    "16": "Défense",
    "17": "Police fédérale",
    "18": "Finances",
    "19": "Régie des Bâtiments",
    "23": "Emploi",
    "24": "Sécurité sociale",
    "25": "Santé publique",
    "32": "Économie",
    "33": "Mobilité et Transports",
    "44": "Intégration sociale",
    "46": "Politique scientifique",
    "51": "Dette publique",
    "52": "Union européenne",
}

# Economic codes for transfers to the communities (recipient is in the code).
COMMUNITIES = {"45.24": "Communauté française", "45.25": "Communauté flamande",
               "45.26": "Communauté germanophone", "45.13": "Commission communautaire commune"}


def get_json(url):
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def fetch_allocations():
    q = "lang=fr&budget=elaboration&inout=expenses&visibleby=organisation&export=true"
    status = get_json(f"{API}/status")["data"]
    entities = get_json(f"{API}/select?view=fps&lang=fr")["data"]
    rows = []
    for e in entities:
        rows += get_json(f"{API}/table?view=fps&{q}&entityselected={e['id']}")["data"]
    return status, rows


def kind(eco):
    if eco[0] == "9":
        return "dette"  # repayment of borrowed capital: financing, not spending
    if eco[0] == "8":
        return "financier"  # loans granted, shares bought
    return "depense"


def recipient(eco):
    if eco[:2] in ("42", "62"):
        return "Sécurité sociale"
    if eco[:2] in ("43", "63"):
        return "Pouvoirs locaux"
    if eco in COMMUNITIES:
        return COMMUNITIES[eco]
    if eco in ("45.34",):
        return "Région wallonne"
    if eco in ("45.35", "65.35"):
        return "Région de Bruxelles-Capitale"
    if eco[:2] in ("45", "65"):
        return "Communautés et régions"
    return None


def node(name, **kw):
    return {"name": name, **kw, "children": []}


def finalize(n):
    """Sum values bottom-up and sort children, largest first."""
    if n.get("children"):
        n["value"] = sum(finalize(c) for c in n["children"])
        n["children"].sort(key=lambda c: -c["value"])
    return n["value"]


def build_budget(rows, moved):
    root = node("Budget des dépenses", group="federal")
    index = {}
    for r in rows:
        code = r["abba"]
        eco = f"{code[6:8]}.{code[8:10]}"
        value = round(float(r["budliquidation"]))
        if code.startswith("01") and (eco in COMMUNITIES or eco == "85.75"):
            target = COMMUNITIES.get(eco) or (
                "Communauté flamande" if "flamande" in r["abba_text"] else "Communauté française")
            label = r["div_text"].strip().capitalize()
            moved.setdefault(target, {}).setdefault(label, 0)
            moved[target][label] += value
            continue
        sec = code[:2]
        path = [(sec, SECTIONS.get(sec, r["sec_text"].strip())),
                ((sec, r["div_text"]), r["div_text"].strip()),
                ((sec, r["div_text"], r["prog_text"]), r["prog_text"].strip())]
        parent = root
        for depth, (key, name) in enumerate(path):
            if key not in index:
                extra = {"id": sec, "group": "dette" if sec == "51" else "federal"} if depth == 0 else {}
                index[key] = node(name, **extra)
                parent["children"].append(index[key])
            parent = index[key]
        leaf = {"name": r["abba_text"].strip(), "value": value, "ab": code, "eco": eco, "kind": kind(eco)}
        if recipient(eco):
            leaf["recipient"] = recipient(eco)
        parent["children"].append(leaf)
    return root


def build_lsf(moved):
    data = urllib.request.urlopen(LSF_XLSX, timeout=120).read()
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True)

    totals = {}
    names = {"Com. com commune": "Commission communautaire commune",
             "Com. Germanophone": "Communauté germanophone",
             "Com. Com. Française": "Commission communautaire française",
             "Com. Com. Flamande": "Commission communautaire flamande"}
    sheet = wb["C&R_G&G"]
    year = None
    for row in sheet.iter_rows(values_only=True):
        if year is None and isinstance(row[-1], int) and row[-1] > 2000:
            year = row[-1]  # header row: the last column is the latest year
        label = (row[2] or "").split("\n")[0]
        if label and isinstance(row[-1], (int, float)):
            totals[names.get(label, label)] = row[-1] * 1e9

    regional_tax = {}
    for row in wb["Aut Fisc_Fisc Aut"].iter_rows(values_only=True):
        if row[1] and row[1].startswith("IPP régional à % de perception"):
            regional_tax = dict(zip(["Région flamande", "Région wallonne", "Région de Bruxelles-Capitale"],
                                    [v * 1e9 for v in row[2:5]]))

    lsf = node("Communautés et régions", id="lsf", group="lsf")
    communities, regions = node("Communautés"), node("Régions")
    for name, total in totals.items():
        n = node(name)
        if name.startswith("Région"):
            tax = regional_tax[name]
            n["children"].append({"name": "Additionnels régionaux à l'IPP, perçus par le fédéral",
                                  "value": round(tax), "kind": "recette_transferee"})
            n["children"].append({"name": "Dotations (nouvelles compétences, solidarité…)",
                                  "value": round(total - tax), "kind": "recette_transferee", "derived": True})
            regions["children"].append(n)
        else:
            in_budget = 0
            for label, v in moved.get(name, {}).items():
                n["children"].append({"name": label, "value": v, "kind": "depense", "inBudget": True})
                in_budget += v
            rest = total - in_budget
            if abs(rest) > 5e6:
                label = ("Dotation (recettes transférées)" if name.startswith("Commission")
                         else "Parts de TVA et d'IPP (recettes transférées)")
                n["children"].append({"name": label, "value": round(rest), "kind": "recette_transferee",
                                      "derived": True})
            communities["children"].append(n)
    lsf["children"] += [communities, regions]
    return year, lsf


def fetch_population(year):
    """Residents on 1 January of `year`, per region and for the German-speaking area."""
    data = urllib.request.urlopen(POPULATION_ZIP.format(year=year), timeout=300).read()
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        name = next(n for n in z.namelist() if n.endswith(".txt"))
        with z.open(name) as f:
            regions, german = {}, 0
            for r in csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter="|"):
                n = int(r["MS_POPULATION"])
                regions[r["TX_RGN_DESCR_FR"]] = regions.get(r["TX_RGN_DESCR_FR"], 0) + n
                if r["CD_REFNIS"] in GERMAN_SPEAKING:
                    german += n
    fl, wa, bx = regions["Région flamande"], regions["Région wallonne"], regions["Région de Bruxelles-Capitale"]
    served = {
        "Région flamande": fl,
        "Région wallonne": wa,
        "Région de Bruxelles-Capitale": bx,
        "Communauté flamande": fl + round(bx * (1 - BRUSSELS_FR)),
        "Communauté française": wa - german + round(bx * BRUSSELS_FR),
        "Communauté germanophone": german,
        "Commission communautaire commune": bx,
        "Commission communautaire française": round(bx * BRUSSELS_FR),
        "Commission communautaire flamande": round(bx * (1 - BRUSSELS_FR)),
    }
    return {"year": year, "total": fl + wa + bx, "regions": {"Flandre": fl, "Wallonie": wa, "Bruxelles": bx},
            "germanSpeaking": german, "brusselsFrench": BRUSSELS_FR, "served": served}


def main():
    status, rows = fetch_allocations()
    moved = {}
    budget = build_budget(rows, moved)
    lsf_year, lsf = build_lsf(moved)
    root = {
        "name": "Budget fédéral",
        "year": int(str(status["year"]).split(":")[-1]),
        "status": status["cycle_status"],
        "lsfYear": lsf_year,
        "population": fetch_population(lsf_year),
        "children": budget["children"] + [lsf],
    }
    finalize(root)
    OUT.write_text(json.dumps(root, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"{OUT.name}: {len(rows)} allocations, {root['value'] / 1e9:.1f} bn total "
          f"(budget {root['year']}, {root['status']}; LSF {lsf_year})")


if __name__ == "__main__":
    main()
