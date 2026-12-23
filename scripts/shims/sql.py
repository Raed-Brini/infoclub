# Runs the SQL of an answer key on SQLite. MySQL-only statements are skipped and reported.
import datetime, json, re, sqlite3, sys
db, code = json.load(open(sys.argv[1]))
c = sqlite3.connect(":memory:")
c.create_function("CURDATE", 0, lambda: "2026-12-22")
c.create_function("YEAR", 1, lambda d: d and int(d[:4]))
c.create_function("MONTH", 1, lambda d: d and int(d[5:7]))
day = datetime.date.fromisoformat
c.create_function("DATEDIFF", 2, lambda a, b: (day(a) - day(b)).days if a and b else None)
c.executescript(db)
for q in re.sub(r"--.*", "", code).split(";"):
    q = q.strip()
    if not q:
        continue
    if re.search(r"MODIFY|ADD CONSTRAINT|INTERVAL|DROP COLUMN", q):
        print("SKIPPED", q[:60]); continue
    q = q.replace("INT AUTO_INCREMENT", "INTEGER")
    for r in c.execute(q).fetchall() or ["-"]:
        print(",".join(map(str, r)))
