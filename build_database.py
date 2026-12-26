# Reads data/SafeStreets_Admin_Database.xlsx and writes data/database.json (public) and data/admin.json (admin page).
# Run again after editing the workbook:  python build_database.py
import openpyxl, json, hashlib, datetime
wb = openpyxl.load_workbook("data/SafeStreets_Admin_Database.xlsx", data_only=True)
def rows(name):
    it = wb[name].iter_rows(values_only=True); head = next(it); out = []
    for r in it:
        if all(c is None for c in r): continue
        out.append({k: (v.date().isoformat() if isinstance(v, datetime.datetime) else v) for k, v in zip(head, r)})
    return out
rec = rows("Admin_Import")
public = {"records": [{k: v for k, v in r.items() if k != "admin_notes"} for r in rec],
          "sources": rows("Data_Sources"), "statistics": rows("Article_Statistics"), "kpis": rows("Dashboard_KPIs")}
lists = {}
for r in rows("Admin_Lists"): lists.setdefault(r["list_name"], []).append(r["allowed_value"])
sha = lambda p: hashlib.sha256(p.encode()).hexdigest()
admin = {"notes": {r["record_id"]: r["admin_notes"] for r in rec}, "lists": lists,
         "users": [{"username": "admin", "role": "Admin", "hash": sha("admin123")},
                   {"username": "police1", "role": "Police", "hash": sha("police123")},
                   {"username": "lawman1", "role": "Lawman", "hash": sha("law123")}]}
json.dump(public, open("data/database.json", "w"), indent=1)
json.dump(admin, open("data/admin.json", "w"), indent=1)
print(len(rec), "records,", len(public["statistics"]), "statistics,", len(public["kpis"]), "KPIs")
