# Security

## Threats

- Malformed PDFs and Office archives.
- Decompression bombs.
- Macro and embedded executable content.
- Parser dependency vulnerabilities.
- Provider command injection.
- Data exfiltration through remote providers.
- Prompt injection against downstream agents.
- Sensitive text in logs.
- Cross-tenant storage access.

## Implemented controls

- Extension allowlist.
- File size enforcement.
- PDF and image signature detection.
- Office ZIP validation.
- Macro rejection.
- Local storage root enforcement.
- Command templates formatted from fixed placeholders and executed without a shell.
- Parser process timeout.
- Optional API key.
- Prompt-injection warnings.
- Non-root Docker process.

## Required production controls

- Malware scanner before parsing.
- Container seccomp or sandboxing.
- Read-only root filesystems.
- CPU, memory, process, and GPU limits.
- Network egress deny by default.
- Tenant-scoped authorization outside the shared-key reference implementation.
- Secrets manager.
- TLS.
- Encrypted storage.
- Audit logging.
- Retention and deletion jobs.
- Provider and model vulnerability monitoring.

## Command provider safety

Command templates are split with `shlex` and executed with `shell=False`. Do not place untrusted request values into provider command configuration. Use wrapper executables with fixed arguments for the strongest control.
