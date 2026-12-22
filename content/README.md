# Course sources

Every PDF is generated from the `.txt` files in this folder. One source gives four PDFs: French / English, paper / answer key.

- `@id level-subject-code` starts a document. `@kind` is `cours`, `serie` or `exam`. `@corr` starts the answer key.
- Text lines are `français || English`. A line without ` || ` is used for both languages.
- `#ex 2 6 : titre || title` is an exercise heading worth 6 marks. `# `, `## ` are headings. `- `, `1) ` are list items. `[ ] ` is a tick box, `..5` is five dotted lines.
- `~~~algo` holds pseudo-code; below `---` come the object tables (`=TDNT`, `=TDOG`, `=TDOL`). `<-` becomes ←.
- `~~~py|js|php|sql|html|css` are code blocks; `~~~note|warn|ex|goal` are boxes; `~~~table` is a table.
- In a Python block, hidden lines starting with `%` describe a test: `%in` (keyboard input, `|` separated), `%out` (expected output), `%test` (code appended), `%pre` (code before), `%more` (reuse the previous block).

`npm run test:content` runs every code block. `npm run pdf` rebuilds the PDFs.
