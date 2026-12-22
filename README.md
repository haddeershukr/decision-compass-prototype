# Decision Compass

Clickable prototype for the ITIDA Impact Hackathon (DEC-03).

Live: https://haddeershukr.github.io/decision-compass-prototype/

## User journeys

Each journey starts from sign-in. The dark bar at the top of every page switches user and shows the current step.

- **Mona Adel, Economic Analyst** (11 steps): [start](https://haddeershukr.github.io/decision-compass-prototype/A0SignIn.dc.html). Sign in → Home → Ask → Extract → Review → Compare → What-if → Brief → Preview → Export → Handoff to the researcher
- **Karim Saad, Economic Researcher** (7 steps): [start](https://haddeershukr.github.io/decision-compass-prototype/R0SignIn.dc.html). Sign in → Home → Scope → Corpus → Parameters → Fact-check → Handoff to the decision maker
- **Dr. Hany, Decision Maker** (4 steps): [start](https://haddeershukr.github.io/decision-compass-prototype/D0SignIn.dc.html). Sign in → Briefs waiting → Read → Approve or send back

## How it is built

- Each `*.dc.html` page is a self-contained screen exported from Claude Design.
- `app.js` holds the shared numbers, the scenario maths, the brief text and the Word/PDF export. Change a figure there and every page follows.
- `app.css` styles the shared dialogs, menus and views.
- What a visitor does is saved in their own browser only. **Restart this journey** clears it.

All figures are illustrative. The domestic debt stock is a sample value until the researcher confirms it.
