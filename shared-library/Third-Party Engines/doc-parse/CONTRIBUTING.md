# Contributing

1. Fork the repository and create a focused branch.
2. Install the development environment with `python -m pip install -e ".[dev]"`.
3. Add tests for behavioral changes.
4. Run `make lint`, `make typecheck`, and `make test`.
5. Document new providers, configuration keys, and migration requirements.
6. Submit a pull request with a clear problem statement and verification notes.

Provider contributions must implement the adapter contract, declare exact capabilities, expose health checks, and document code and model licenses separately.
