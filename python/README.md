# kartuli for Python

The Python version of [kartuli](../README.md). No dependencies, Python 3.10 or newer. It is new: `has_georgian`, `to_latin`, `number_to_words` and `normalize` work, and the other functions are open tasks.

```python
from kartuli import has_georgian, to_latin

has_georgian("hello")  # False
to_latin("წყალი")      # "ts'q'ali"
```

## From the terminal

```
python -m kartuli latin "წყალი"       # ts'q'ali
python -m kartuli georgian "ts'q'ali" # წყალი
python -m kartuli normalize "TS'Q'ALI"
python -m kartuli number 1995
python -m kartuli has-georgian hello  # false
```

Run `python -m kartuli --help` to see every command.

## Add a function

1. Take an [issue marked python](https://github.com/anipiro/kartuli/issues?q=is%3Aissue+is%3Aopen+label%3Apython+no%3Aassignee) with the comment `/take`.
2. Read the JavaScript version in [`src/`](../src) and write it in Python.
3. Export it in `kartuli/__init__.py`. The cases in [`shared/cases.json`](../shared/cases.json) then test it by themselves.
4. Run the tests from this folder: `python -m unittest discover tests`

You do not need to know Georgian. The [letter table](../docs/alphabet.md) is enough.
