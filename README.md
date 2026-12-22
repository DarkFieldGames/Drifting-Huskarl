# Drifting-Huskarl
Roguelike game based on the alone theme of the 2011 Ludum Dare 22 http://ludumdare.com/compo/ludum-dare-22

## Play in your web browser

You need Python 3.7 or newer. Everything else is in this repository.

```sh
python3 play_local.py
```

Your browser opens the game. Press Ctrl+C in the terminal to stop it. The first run builds the browser version into `web/`. Later runs start straight away.

**Controls:** Click New Game. Arrow keys move and interact. Restore power and reach the helm before food and oxygen run out. After death, press any key to retry.

To build the browser version again, run `make web`. `make play` does the same as `play_local.py`. To use another port, add `--port 9000`.
