# alexratrio.github.io

Personal site of Àlex R. Atrio: a single page styled as a see-through macOS terminal.

- **News:** add a file to `_news/` with `date:` and a one-line `short:` (shown on the home page).
- **Work:** edit `_data/work.yml`.
- **Papers:** edit `_data/papers.yml`; `home: true` puts one in the home page table.
- **Background:** `assets/img/background.jpg`, credited in `_config.yml` (`background_credit`).
- **Colours:** the variables at the top of `assets/css/site.css`.

Run locally: `bundle install && bundle exec jekyll serve`. Pushing to `main` builds and deploys to the `gh-pages` branch.
