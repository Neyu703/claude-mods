# Python typing

0 Fehler auch in tests/. Im Projekt mypy und pyright (+nodeenv) exakt gepinnt in den dev-Requirements, `[tool.mypy]`/`[tool.pyright]` in `pyproject.toml`, beide als CI-Schritt vor den Tests.

**Why:** Die IDE des Users läuft auf `typeCheckingMode=strict`; untypisierter Code zeigt überall rote Wellen. Typen sollen späteren Sessions beim Debuggen und Schreiben helfen, nicht nur „gerade so“ durchgehen.

**Sofort strict schreiben:** volle Annotationen schon beim Schreiben, keine Nachbesserungsrunde. Vor „fertig“ beide Prüfer laufen lassen, auch bei Änderungen in tests/: `python -m pyright --project <repo> --pythonpath <repo>\.venv\Scripts\python.exe` und `python -m mypy`. Typische Fallen: doppelte Klassen-/Funktionsnamen in einer Datei (`reportRedeclaration`), unbenutzte Importe/Variablen, ungetypte Parameter, `Any`-Rückgaben.

**Präzise Typen:** Domänentypen, `TypedDict`/`Literal`/Enum/Aliase/`Protocol`, rekursive JSON-Aliase (`JsonValue`); an JSON-Grenzen echte Validierung. Mehrfach genutzte Strukturen als `TypedDict`/Enum/`Literal`.

**Vermeiden:** `Any` (auch `dict[str, Any]`, `list[Any]`), `object`/`Unknown` als Bequemlichkeits-Typ, `cast(...)`, `# type: ignore`/`# pyright: ignore`, `TYPE_CHECKING`-Importe nur zum Verstecken. Unvermeidbares (Treiberwerte wie `pyodbc.Row.__getitem__`, openpyxl-`StyleProxy`, `functools.wraps`) an genau einer Stelle kapseln und dort begründen; `type: ignore` dann nur mit Fehlercode. In Tests keine Ignores für Fakes: ein `Protocol` im Produktivcode beschreibt, was der Code braucht, echte Klasse und Fake erfüllen es. Vor „fertig“: `rg -nE "\bAny\b|type: *ignore|\bcast\(" src tests tools` und jeden Treffer rechtfertigen.
