# OpenLint OpenEDI ruleset

> **Status: incubating.** This is a community ruleset, not endorsed by ediFabric/EdiNation. It is not part of `openlint:openapi` or any default ruleset, and it is not listed on [rules.openlint.org](https://rules.openlint.org). It is not published to npm yet. It stays here, separate, while the rules settle and the specification's maintainers are invited in. The lifecycle (incubating → maintained → co-owned → federated) is proposed in [openlint#40](https://github.com/openlint/openlint/issues/40).

Lint [OpenEDI](https://github.com/EdiNation/OpenEDI-Specification) documents. OpenEDI is a format for writing an EDI implementation guide as an OpenAPI 3.0 document. It covers X12, HIPAA, EDIFACT, EANCOM, HL7 v2, NCPDP, IATA PADIS and VDA.

An OpenEDI file is valid OpenAPI, so OpenAPI validators accept it and check none of its EDI meaning. That meaning lives in `x-openedi-` extensions and custom `format` values. Run through the 12 validators of the [OpenAPI Conformance](https://openapi-conformance.apievangelist.com/) suite, both valid fixtures here pass, and so do the planted defects in `invalid/`. This ruleset checks the requirements the OpenEDI specification states. It is meant to run alongside `openlint:openapi`, not to replace it.

## Use

Until a release is published, install from Git:

```sh
npm install --save-dev github:openlint/ruleset-openedi
```

```yaml
extends:
  - "openlint:openapi"
  - "@openlint/ruleset-openedi"
```

OpenEDI documents usually have an empty `paths`, so some `openlint:openapi` rules about operations will be quiet or will need turning off for these files.

## Rules

There are 31 rules, written against OpenEDI 3.0.0 (9 Dec 2026). [provenance.yaml](provenance.yaml) links every rule to the section of the [OpenEDI specification](https://github.com/EdiNation/OpenEDI-Specification/blob/main/README.md) it enforces. It also records the specification's version and licence, and whether each rule is normative or a recommendation.

| Area | Rules |
|---|---|
| The document | `openedi-openapi-3-0`, `openedi-has-message` |
| The transaction | `openedi-message-standard`, `openedi-message-standard-defined`, `openedi-message-version`, `openedi-message-id-case` |
| Structure | `openedi-structure-by-reference`, `openedi-loop-id-case`, `openedi-loop-has-required`, `openedi-loop-seq`, `openedi-loop-seq-offset`, `openedi-group-type`, `openedi-segment-id-case`, `openedi-composite-id-case`, `openedi-segment-codes` |
| Notes | `openedi-syntax-notes`, `openedi-situational-notes` |
| Data elements | `openedi-element-id`, `openedi-element-string`, `openedi-element-repeat-max`, `openedi-element-min-length`, `openedi-element-max-length`, `openedi-element-format`, `openedi-code-element-uses-allof` |
| Code lists | `openedi-code-list-has-codes`, `openedi-code-list-not-empty` |
| Rules (`x-openedi-rules`) | `openedi-rule-id`, `openedi-rule-shape`, `openedi-rule-values`, `openedi-rules-x12-only` |
| Custom JSON properties | `openedi-custom-property` |

The rules use only core functions (truthy, falsy, pattern, enumeration, length, schema). The same rules run on Spectral and vacuum, in line with the compatibility goal for the next spec version. They run on the unresolved document, because OpenEDI's structure is in its `$ref`s.

### Not checked yet

These need custom functions:

- the paths and expressions inside `x-openedi-rules`;
- note positions against the number of elements in the segment;
- that names in `x-openedi-segment-codes` exist as code-list schemas;
- that `x-openedi-message-version` is present when two transactions share an ID. Today a missing version is a warning everywhere, as the specification recommends.

## Format detection

This ruleset uses the OpenAPI 3 formats. It does not detect OpenEDI itself, so extend it only for files you know are OpenEDI. [openlint#40](https://github.com/openlint/openlint/issues/40) proposes nested formats for standards carried by another format (`<standard>+<carrier>`, as in `fhir+openapi`). Under that proposal, this would be `openedi+openapi`, detected by `x-openedi-message-id` in `components.schemas`.

## Tests

```sh
npm install
npm test
```

`src/__tests__/__fixtures__/valid/` must lint clean. Taken together, the files in `invalid/` must make every rule fire at least once, so a rule whose selector silently matches nothing fails the suite.

## Licence

Apache-2.0 (see [LICENSE](LICENSE)), as for every OpenLint ruleset. Rule descriptions paraphrase the OpenEDI specification and link to it. The specification is MIT, © EdiFabric.

`valid/850-readme.json` is the specification's own example, copied verbatim under the MIT licence; see [NOTICE](src/__tests__/__fixtures__/NOTICE). Every other fixture was written for these tests.

Do not add files from ediFabric's EDI Spec Library. Each one carries a licence restricting its use to ediFabric and EdiNation products.

## Reading the rules as YAML or JSON

The rules are written in TypeScript in `src/`. [`generated/`](generated/) holds the same ruleset as plain Spectral-format YAML and JSON, for reading without TypeScript. The YAML also runs as-is with `spectral lint -r generated/ruleset.yaml`. These files are generated by `npm run export` and are never edited by hand; `npm run check:generated` fails if they are out of date with the TypeScript.
