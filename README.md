# Certification exam objectives

An open, structured dataset of certification exam facts and official domain weights, each fact linked to the vendor's own documentation, maintained by [oEdu.ai](https://oedu.ai/?utm_source=github&utm_medium=referral&utm_campaign=exam-objectives&utm_content=readme).

## Exams

| Exam | Vendor | Code | Questions | Minutes |
| --- | --- | --- | --- | --- |
| [Anthropic Claude Architect Foundations](exams/anthropic/claude-architect-foundations/README.md) | Anthropic | CCAR-F | 60 | 120 |
| [Anthropic Claude Developer Foundations](exams/anthropic/claude-developer-foundations/README.md) | Anthropic | CCDV-F | 53 | 120 |
| [AWS AI Practitioner](exams/aws/ai-practitioner/README.md) | AWS | AIF-C01 | 65 | 90 |
| [AWS Generative AI Developer](exams/aws/aip-c01/README.md) | AWS | AIP-C01 | 75 | 180 |
| [AWS Solutions Architect Associate](exams/aws/solutions-architect-associate/README.md) | AWS | SAA-C03 | 65 | 130 |
| [CompTIA Linux+](exams/comptia/linux-plus/README.md) | CompTIA | XK0-006 | 90 | 90 |
| [CompTIA Security+](exams/comptia/security-plus/README.md) | CompTIA | SY0-701 | 90 | 90 |
| [CompTIA SecurityX](exams/comptia/securityx/README.md) | CompTIA | CAS-005 | 90 | 165 |
| [ISC2 CISSP](exams/isc2/cissp/README.md) | ISC2 | CISSP | 150 | 180 |
| [NVIDIA NCA-GENL](exams/nvidia/nca-genl/README.md) | NVIDIA | NCA-GENL | 60 | 60 |

## Using the data

All exams are in one JSON file: https://raw.githubusercontent.com/oEdu-ai/certification-exam-objectives/main/exams.json

```sh
curl -sO https://raw.githubusercontent.com/oEdu-ai/certification-exam-objectives/main/exams.json
jq '.exams[] | {code, questions, passingScore}' exams.json
```

A value the vendor does not publish is null. The schema is in [schema/exams.schema.json](schema/exams.schema.json).

## License and attribution

This dataset is licensed under [CC BY 4.0](LICENSE). Please credit it like this:

`Exam data by oEdu.ai (https://oedu.ai), CC BY 4.0`

## Corrections

Found a mistake? Open an issue and include the vendor source link that shows the correct value.

Not affiliated with or endorsed by any exam vendor. Vendor and exam names identify the exams only and are trademarks of their owners.

Last updated 2026-12-16
