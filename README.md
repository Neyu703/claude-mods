# Claude-Mods

Eigene Mods für Claude Code.

- **commit-guard:** blockiert Attribution in Commit-Messages und destruktive Git-Befehle.
- **status-line:** eine Statuszeile mit den bearbeiteten Repos (Branch, Anzahl geänderter Dateien), dem verbrauchten 5h-Limit, den Session-Kosten (EUR), den Tokens und dem API-Gegenwert des Monats im Vergleich zum Abo-Preis (Einstellungen `usdToEur`, `monthlyPriceEur`).

## Installation

```
/plugin install commit-guard --marketplace Neyu703/claude-mods
/plugin install status-line --marketplace Neyu703/claude-mods
```

Aus der Shell: `claude plugin install <mod> --marketplace Neyu703/claude-mods`.
