# Annotation Atlas

**A visual audit of supplied annotation feature tables on a confirmed coordinate frame.**

GenomicFlow · research software prototype 0.1.0

![Annotation Atlas visual preview on fictional coordinate tables](social-preview.png)

[Open Annotation Atlas](https://genomicflow.github.io/annotation-atlas/) · [Report a reproducible issue](https://github.com/GenomicFlow/annotation-atlas/issues)

Annotation Atlas is a browser-based, read-only comparison of **already supplied feature coordinates**. It helps inspect how two annotation tables differ without making new biological predictions. The fictional demo consists of two artificial coordinate tables with no biological sequence. It is not a classification benchmark.

## Quick start

1. Open the browser app and load the fictional demo, or choose two GenBank files containing supplied feature tables.
2. Compare only files whose coordinate frame (reference, origin and orientation) you have independently established to be the same; matching declared length alone is insufficient. Confirm the shared frame in the app. A declared length mismatch stops comparison.
3. Inspect the aggregate coverage, exact-coordinate signatures and coordinate intervals in the visualization. Export the audit for reproducible record comparison.

## What the metrics mean

- **Coverage**: the number of coordinate positions covered by at least one supported feature, with duplicates/overlaps counted once; the record-wide `source` feature is excluded.
- **Coverage Jaccard**: intersection size divided by union size of the two supplied coordinate-coverage sets. It is undefined when both are empty, and not an annotation accuracy or confidence percentage.
- **Shared supplied type / disjoint supplied types**: coordinate spans on which the two tables have at least one matching feature type, or none, respectively. Matching types do not prove matched biological features or functions. Equal coverage can mask different supplied feature structures.
- **Exact coordinate signatures**: multiset intersection of supplied feature type and sorted segment coordinates/strand. It does not infer a feature's biological identity, functional equivalence or correct translation boundaries.

Coordinate intervals are accounted for using established interval sweep/set operations. GenBank location syntax follows the supported subset of [the INSDC feature table specification](https://www.insdc.org/submitting-standards/feature-table/); unsupported locations are excluded and reported, never guessed. For the standard interval-coverage Jaccard metric see the [BEDTools documentation](https://bedtools.readthedocs.io/en/stable/content/tools/jaccard.html). No novelty claim is made for this interval arithmetic.

## Reproduce the audit

- [Methodology, parser scope and validation](METHODS.md).
- [Fictional annotation A](fictional-a.gbk) and [fictional annotation B](fictional-b.gbk): invented coordinate tables without DNA sequences.
- The browser exports an editable SVG, exact interval CSV, aggregate summary CSV and provenance JSON.
- The dependency-free JavaScript sweep passed 1,000 seeded comparisons against an independent coordinate-by-coordinate oracle; an optional **C++17** interval-union implementation independently matched 80 synthetic cases. The native tool is an offline check, not the browser engine.

```sh
node test-core.js
g++ -std=c++17 -O3 interval_union.cpp -o interval_union
node test-native.js ./interval_union
```

## Scientific limits

The app only reviews supplied features and record metadata. It does not inspect sequence content to extract genes, predict functionality, infer a plasmid's identity or physical topology, align records, alter sequence coordinate systems, infer starts or stops, or recommend which annotation is correct. The circular view is a schematic coordinate representation, not a physical conformation. A study using the software must independently establish coordinate comparability and validate scientific conclusions. No independent biological or peer-reviewed validation is claimed.

Files are processed locally in the browser. Downloaded reports may include file-derived metadata, coordinates and identifiers; do not share data or reports unless authorized. The project includes no experimental sample data.

Please cite GenomicFlow (2026), *Annotation Atlas* (prototype 0.1.0) [Computer software], https://github.com/GenomicFlow/annotation-atlas. Identify the version/commit used. [Machine-readable citation](CITATION.cff). No DOI or paper assigned. Public source available for inspection; no project license is newly granted. Developed with AI coding assistance.
