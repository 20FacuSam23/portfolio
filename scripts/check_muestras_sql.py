"""Contrasta los resultados del navegador con consultas ejecutadas en SQLite."""
import json
from pathlib import Path
import sqlite3
import subprocess
root=Path(__file__).resolve().parents[1]
db=sqlite3.connect(':memory:')
db.row_factory=sqlite3.Row
db.executescript((root/'muestras/datos/modelo.sql').read_text())
script="import {queries,queryResult} from './muestras/assets/core.mjs'; console.log(JSON.stringify(Object.entries(queries).map(([id,q])=>({id,sql:q.sql,rows:queryResult(id)}))));"
queries=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=root,text=True))
for query in queries:
    actual=[dict(row) for row in db.execute(query['sql']).fetchall()]
    if actual!=query['rows']: raise AssertionError(f"Resultado SQL distinto en {query['id']}: {actual}")
print(f"{len(queries)} consultas y resultados contrastados con SQLite.")
