"""Refresh the README badge from the combined Python coverage report."""

from io import StringIO

from coverage import Coverage
from package import ROOT, version

if __name__ == "__main__":
    coverage = Coverage()
    coverage.load()
    percent = round(coverage.report(file=StringIO()))
    label = f"Python coverage for Crono Thermostat {version()}: {percent}%"
    badge = ROOT / "docs/media/coverage.svg"
    badge.write_text(f"""<svg xmlns="http://www.w3.org/2000/svg" width="100" height="20" role="img" aria-label="{label}">
  <title>{label}</title>
  <clipPath id="frame"><rect width="100" height="20" rx="3"/></clipPath>
  <g clip-path="url(#frame)">
    <path fill="#555" d="M0 0h62v20H0z"/>
    <path fill="#238636" d="M62 0h38v20H62z"/>
  </g>
  <g fill="#fff" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">
    <text x="31" y="14">coverage</text>
    <text x="81" y="14">{percent}%</text>
  </g>
</svg>
""")
