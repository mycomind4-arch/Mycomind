# Custom providers

## Contract

A provider implements:

- `capabilities()`
- `health()`
- `parse()` or `_parse()` when extending `TimedProvider`

The result must contain a valid `DPIRDocument`.

## Provenance requirement

Every block must include:

- Parse run ID.
- Provider ID.
- Provider version when available.
- Source page when applicable.
- Source coordinates when available.

## Capability accuracy

Do not advertise table, formula, handwriting, coordinate, page-range, CPU, GPU, or offline support unless the adapter and deployed model actually provide it.

## Health checks

Health checks must be fast and should not process a full document. They may verify package presence, executable presence, service readiness, model availability, or GPU compatibility.

## Normalization

Provider-native categories should map to DPIR block types. Preserve unknown provider fields under block metadata instead of discarding them.

## Errors

Raise `ProviderUnavailableError` when the provider cannot run in the current environment. Raise `ProviderExecutionError` for parse failures. Never return an empty successful result solely to hide a provider error.

## Tests

A provider contribution should include:

- Capability test.
- Health test.
- One successful fixture.
- One failure fixture.
- Provenance assertions.
- Page-range behavior when advertised.
- License and model documentation.
