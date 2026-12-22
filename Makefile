# Browser version. The original game runs in LOVE and needs no build.
PYTHON ?= python3

.PHONY: web play

# Build the browser version into web/.
web:
	$(PYTHON) web_build/build.py

# Play it locally, building first if there is no build yet.
play:
	$(PYTHON) play_local.py
