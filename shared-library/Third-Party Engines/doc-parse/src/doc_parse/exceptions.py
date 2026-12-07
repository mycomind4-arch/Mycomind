class DocParseError(Exception):
    """Base error for expected doc-parse failures."""


class UnsupportedDocumentError(DocParseError):
    pass


class ProviderUnavailableError(DocParseError):
    pass


class ProviderExecutionError(DocParseError):
    pass


class SecurityValidationError(DocParseError):
    pass


class JobNotFoundError(DocParseError):
    pass
