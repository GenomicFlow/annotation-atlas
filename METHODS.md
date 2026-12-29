# Annotation Atlas
**Coordinate-quality auditing of two supplied GenBank feature tables.** Experimental software by GenomicFlow · v0.1.0.

Annotation Atlas is an independent, offline-capable web tool for comparing supplied coordinate records. Its dark three-track vector chart, linked coordinate cursor, exact interval partition and editable exports make discrepancies easy to inspect. It is not a sequence analyzer, a gene caller, a biological annotation validator, a plasmid detector, or an inference method for molecular topology, taxonomy, function, translation or biological identity. It makes no biological predictions and never chooses which annotation is correct.

## Open
Open index.html in a current desktop or mobile browser, alongside atlas-core.js, atlas-ui.js, and atlas.css. No dependencies, network requests, runtime installation, or server are required. The initial visible example is explicitly fictional inert coordinate data; the two included GBK examples contain only artificial interval metadata, no sequence.

1. Choose two permitted single-record GenBank files. Uploading the first real file clears both demo records.
2. Confirm explicitly that the tables share the same origin, direction and coordinate frame. The tool checks the matching declared LOCUS length, but **neither length nor user confirmation proves biological equivalence**. It does not align or reorient records.
3. Audit the intervals. The chart and cursor reveal coordinate status; inspect the paginated exact interval ledger and exclusions.
4. Save the editable SVG, full interval-run CSV, flat summary CSV, or provenance JSON. The JSON includes supplied coordinate metadata and record/file labels; inspect it for privacy before sharing. Feature qualifiers and sequence content are not exported.

The displayed coordinate ring is a layout only; the same axis is represented in a linear rail. Topology in the metadata panel is the LOCUS declaration only, not a physical measurement.

## Inputs and exclusions
Supports exact, local positions or inclusive integer ranges, including compound join, order and complement locations. Converts 1-based inclusive positions into 0-based half-open spans internally. Compound wraparound must already be explicit in the supplied annotation table. Strand is a supplied marker determined solely from the declared complement syntax; no strand is inferred. Multiple records, absent/invalid LOCUS length, and empty supported coordinate tables are rejected. Record-wide source is excluded to avoid inflating coverage; other records with unsupported fuzzy, remote, between-base or out-of-range locations are excluded and reported, never approximated. Full exclusions appear in provenance. If unsupported non-source features occur, the displayed audit is incomplete.

The parser reads only metadata and supported feature-location syntax, stops coordinate parsing at ORIGIN/CONTIG/BASE COUNT/end marker, never interprets ORIGIN sequence, and does not use or display any qualifiers, product names or supplied sequence. Limits: 20 MiB per file, 25,000 total feature records and 100,000 supported coordinate spans per table, maximum declared length one billion positions. Dense maps above 5,000 status runs are explicitly suppressed rather than downsampled; exports and paginated ledger retain exact runs. Single-feature locations with fuzzy or unsupported tokens are excluded as a whole; no partial location recovery is performed.

## Descriptive methods
A grouped sweep over sorted coordinate endpoints tracks per-set counts and the intersection of supplied active feature types. Runtime is O(S log S) for S segment endpoints with hash-map updates and O(S) storage; no per-position array is allocated. Coordinates are partitioned into five disjoint statuses:
- Neither supported set has coverage;
- only A has coverage;
- only B has coverage;
- both cover the position and at least one active supplied type is shared (additional differing types may also be present);
- both cover the position but their active supplied types are disjoint.

Coverage is the union of supported intervals per file, without double-counting overlaps. Jaccard is covered intersection / covered union, not the percentage of true annotations or a sequence similarity score. All 5 status lengths sum to the declared length. Status runs are merged only when adjacent and identical in category.

Exact feature signatures are a multiset comparison of supplied feature type plus sorted segment coordinates and supplied strand markers; identical signature counts are paired up to the smaller multiplicity in each file. Segment order and join/order operators are not distinguished. Signature equality is not feature identity, and unpaired signatures are differences, not errors. Equal coverage can hide structural/type differences. No feature or sequence is reconstructed or changed.

Related established definitions (no mathematical originality claim):
- INSDC, [Feature Table Definition](https://www.insdc.org/submitting-standards/feature-table/).
- BEDTools, [Jaccard interval similarity](https://bedtools.readthedocs.io/en/stable/content/tools/jaccard.html), and Quinlan AR, Hall IM (2010), *BEDTools: a flexible suite of utilities for comparing genomic features*, Bioinformatics 26, 841–842. https://doi.org/10.1093/bioinformatics/btq033.

## Verification

    node test-core.js
    g++ -std=c++17 -O2 -Wall -Wextra -pedantic interval_union.cpp -o interval_union
    node test-native.js ./interval_union
    # Optional real browser smoke test; requires Playwright and installed Chromium:
    CHROMIUM=/path/to/chromium node test-browser.js

Local test results: known fictional example; exact multiplicity; guarded frame/length; strict location parsing and exclusions; independent ORIGIN-content invariance; CSV quoting checks; 1,000 deterministic randomized cases against brute-force position-by-position classification. All passed. Optional C++17 generic interval-union executable tested against JavaScript coverage on 80 randomized inert numerical arrays plus invalid-interval rejection. It is an independent arithmetic cross-check, not required or called by the web app. No speedup claim. A real Chromium smoke test was attempted, but the installed launcher could not locate its browser binary; visual layout and download actions were not independently verified in Chromium. The supplied browser test is ready for an environment with Chromium installed.

The fictional demo has a declared axis of 1,000 positions: 676 covered by A, 695 by B, 611 intersection, 760 union, Jaccard 80.4%, exact signatures 2. The status partition is 240 neither, 65 A-only, 84 B-only, 409 shared supplied type, 202 disjoint supplied types. These are descriptive artificial numbers, not results from biological or experimental validation.

## Citation
GenomicFlow (2026). *Annotation Atlas*, v0.1.0 [Experimental computer software]. https://github.com/GenomicFlow/annotation-atlas. No peer-reviewed validation, DOI, license grant, or commercial performance claim is made here. AI-assisted implementation.
