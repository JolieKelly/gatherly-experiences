#!/bin/sh
# Greps the V3 source and the sales kit for each fact the review found contradicted.
# Prints every hit for the "should be gone" patterns (expect none), and a count for the canonical wording.
cd "/Users/kareem/HEY TEST" || exit 1
SITE="gatherly-v3"
KIT="gatherly-context/06-growth/sales-kit"
SRC="$SITE/app $SITE/components $SITE/content $SITE/lib"
KITFILES="$KIT/01-outreach-messages.md $KIT/02-objections-and-pricing.md $KIT/03-december-client-follow-up.md $KIT/04-linkedin-posts.md $KIT/sell-sheet.html $KIT/README.md"

gone() { # label, pattern
  echo "== GONE? $1"
  # shellcheck disable=SC2086
  grep -rn -i -E "$2" $SRC $KITFILES 2>/dev/null | grep -v "/app/kit/" | sed "s|$SITE/||; s|$KIT/|kit/|" | cut -c1-220 || true
}
count() { # label, pattern
  # shellcheck disable=SC2086
  n_site=$(grep -rn -i -E "$2" $SRC 2>/dev/null | wc -l | tr -d ' ')
  # shellcheck disable=SC2086
  n_kit=$(grep -n -i -E "$2" $KITFILES 2>/dev/null | wc -l | tr -d ' ')
  echo "== CANONICAL $1: site $n_site, kit $n_kit"
}

echo "### Payment (D2)"
gone "old payment wording" "invoice (once you confirm|on confirmation|when you book)|up to 5 business days|number you pay for|that's what you pay|pay for the headcount|headcount 3 business days|final number by \[date, 3"
count "headcount 5 business days" "final headcount (5|\\\$\{[A-Za-z.]*headcountDueBusinessDays\}) business days before|headcountDueBusinessDays: (5|holidayShowdown.terms)"
count "invoice due 3 business days" "due (3|\\\$\{[A-Za-z.]*invoiceDueBusinessDays\}) business days before|invoiceDueBusinessDays: (3|holidayShowdown.terms)"
count "extras afterwards at \$25" "added afterwards at"
count "nobody pays before" "Nobody pays before the number is final"

echo; echo "### December window (D3)"
gone "old window" "2026-12-23|2026-12-31|Dec(ember)? 21.23|December 14.16|last day to book (for|a) December show|peak season for team parties"
count "Fri Dec 18" "(Friday, )?Dec(ember)? 18|2026-12-18"
count "book by Dec 11" "Dec(ember)? 11|2026-12-11"
count "Dec 21 - Jan 4 by request" "(Dec(ember)? 21 (to|–) Jan(uary)? 4)|2027-01-04"

echo; echo "### Names on screen (D4)"
gone "old names wording" "only team names|named on screen|names that ever appear"
count "champions' first names" "champions' first names"

echo; echo "### Recap (D4)"
gone "recap 'the next day'" "(recap|certificate)[^.]{0,60}the next day|come the next day|arrive the next day|coming tomorrow|scores tomorrow"
count "next business day" "next business day"

echo; echo "### Tax (D4)"
echo "== kit messages quoting \$25 without 'plus applicable taxes' (expect only the private competitor table):"
grep -n -E "\\\$25 CAD (a|per) person" $KITFILES | grep -v -i "tax" | sed "s|$KIT/|kit/|" | cut -c1-200
count "plus applicable taxes" "plus applicable taxes"

echo; echo "### Question count"
gone "49 questions (except the 90-minute note)" "49 questions|of 49|question 1 of 49"
count "about 30 questions" "about 30 questions"

echo; echo "### Devices / old app"
gone "old-app joining" "each team opens|picks a team name|one device per team|join with a code\. then|teams join (with|the game with) a code"
gone "old app screenshots on public pages" "appScreens\.|DemoVideo|holiday-showdown-demo"
