"""data/*.json 에서 내려받기용 CSV를 다시 만든다. 데이터 수정 후 실행: python scripts/build_csv.py"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def write(path, header, rows):
    # utf-8-sig: 엑셀에서 한글이 깨지지 않도록 BOM 포함
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


c = json.loads((DATA / "countries.json").read_text(encoding="utf-8"))
write(
    DATA / "countries.csv",
    ["country", "year", "gdp_usd_tn", "real_growth_pct", "population_mn", "gdp_per_capita_usd", "source"],
    [
        [x["name"], c["year"], x["gdp"], x["growth"], x["pop"], round(x["gdp"] * 1e6 / x["pop"]),
         "IMF WEO / World Bank (StratKo Insight)"]
        for x in c["countries"]
    ],
)

k = json.loads((DATA / "companies.json").read_text(encoding="utf-8"))
write(
    DATA / "companies.csv",
    ["company", "country", "sector", "revenue", "fiscal_year", "source"],
    [[x["name"], x["country"], x["sector"], x["revenue"], x["fy"], "각 사 공시 (StratKo Insight)"] for x in k["companies"]],
)
print("CSV updated")
