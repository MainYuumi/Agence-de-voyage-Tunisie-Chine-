import sys, os, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import doclib
from content import front, ch1, ch2, ch3, ch4, ch5, end

R = doclib.Report()
front.build(R)
# TOC / lists (fields refreshed by Word afterwards)
R.h1("Table des matières", numbered=False)
R.toc('TOC \\o "1-3" \\h \\z \\u')
R.h1("Liste des figures", numbered=False)
R.toc('TOC \\h \\z \\c "Figure"')
R.h1("Liste des tableaux", numbered=False)
R.toc('TOC \\h \\z \\c "Tableau"')
R.h1("Liste des abréviations", numbered=False)
R.table(None, ["Sigle", "Signification"], [
    ["API", "Application Programming Interface"], ["CDN", "Content Delivery Network, réseau de diffusion de contenu"],
    ["CGV", "Conditions générales de vente"], ["CI", "Intégration continue"], ["CLS", "Cumulative Layout Shift"],
    ["CNY, EUR, TND", "Yuan chinois, euro, dinar tunisien"], ["CSP", "Content-Security-Policy"], ["CSS", "Cascading Style Sheets"],
    ["HMAC", "Hash-based Message Authentication Code"], ["HSTS", "HTTP Strict Transport Security"], ["i18n", "Internationalisation"],
    ["INPDP", "Instance nationale de protection des données personnelles (Tunisie)"], ["ISR", "Incremental Static Regeneration"],
    ["JWT", "JSON Web Token"], ["LCP", "Largest Contentful Paint"], ["ONTT", "Office national du tourisme tunisien"],
    ["ORM", "Object-Relational Mapping"], ["OTP", "One-Time Password, code à usage unique"], ["RNE", "Registre national des entreprises"],
    ["SMTP", "Simple Mail Transfer Protocol"], ["SQL", "Structured Query Language"], ["TBT", "Total Blocking Time"],
    ["TOTP", "Time-based One-Time Password"], ["TTFB", "Time To First Byte"], ["UML", "Unified Modeling Language"],
    ["WCAG", "Web Content Accessibility Guidelines"], ["zod", "Bibliothèque de validation de schémas"],
], widths=[3.4, 12.6], size=9.5)
# body
R.new_section(fmt="decimal", start=1)
for mod in (ch1, ch2, ch3, ch4, ch5, end):
    mod.build(R)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Rapport_Jasmin_Secret_source.docx")
R.save(out)
print("saved", out, "figures", R.fig, "tables", R.tab)
