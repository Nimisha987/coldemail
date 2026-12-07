import json, csv, pathlib
from verify import find_email

root = pathlib.Path(__file__).resolve().parent.parent
founders = json.load(open(root / "data/founders.json"))
startups = {s["id"]: s for s in json.load(open(root / "data/startups.json"))}

with open(pathlib.Path(__file__).parent / "sample_results.csv", "w", newline="") as fh:
    w = csv.writer(fh); w.writerow(["founder", "domain", "status", "email"])
    for f in founders[:20]:                       # prove the method on a small real sample
        parts = f["name"].split()
        dom = startups[f["startupId"]]["domain"]
        r = find_email(dom, parts[0], parts[-1])
        w.writerow([f["name"], dom, r["status"], r["email"]]); print(f["name"], r)