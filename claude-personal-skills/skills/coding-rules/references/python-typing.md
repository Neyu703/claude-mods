# Python typing

**Ziel:** 0 Fehler in `mypy --strict` und pyright strict, auch in `tests/`. Typen helfen beim Lesen und Debuggen, statt nur „gerade so“ durchzugehen.

## Mach

- Volle Annotationen schon beim Schreiben. Vor „fertig“ beide Prüfer: `python -m mypy` und `python -m pyright --project <repo> --pythonpath <repo>\.venv\Scripts\python.exe`.
- Domänentypen: `TypedDict`, `Literal`, Enum, `Protocol`, rekursive JSON-Aliase (`JsonValue`). An JSON-Grenzen echt validieren.
- Unvermeidbares (`pyodbc.Row.__getitem__`, openpyxl-`StyleProxy`, `functools.wraps`) an genau einer Stelle kapseln und begründen, `type: ignore` nur mit Fehlercode.
- Fakes in Tests: Ein `Protocol` im Produktivcode beschreibt, was der Code braucht; echte Klasse und Fake erfüllen es.
- Neues Projekt: mypy und pyright (+nodeenv) exakt gepinnt in den dev-Requirements, `[tool.mypy]` und `[tool.pyright]` in `pyproject.toml`, beide in der CI vor den Tests.

## Lass

- `Any` (auch `dict[str, Any]`), `object` oder `Unknown` aus Bequemlichkeit, `cast(...)`, `# type: ignore`, `TYPE_CHECKING`-Importe zum Verstecken. Selbstkontrolle: `rg -n "\bAny\b|type: *ignore|\bcast\(" src tests tools`, jeden Treffer rechtfertigen.

## Fallen

- Doppelte Namen in einer Datei (`reportRedeclaration`), unbenutzte Importe, ungetypte Parameter, `Any` als Rückgabe.
