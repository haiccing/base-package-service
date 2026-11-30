# test/

The service package's tests: two of its own, `mounted` and `types`, and the generic ones, a folder each.

## Links

- [mounted](mounted/)
- [types](types/)
- [info](info/)
- [code](code/)
- [mrepo](mrepo/)
- [package](package/)
- [modules](modules/)
- [info-in-situ](info-in-situ/)
- [mrepo-in-situ](mrepo-in-situ/)

## Sets

| set | tests |
|---|---|
| `validate` | `mounted`, `types`, `info`, `code`, `mrepo`, `package` |
| `validate-in-situ` | `info-in-situ`, `mrepo-in-situ`: run in a running mrepo with `runtime run` |
| `full` | `mounted`, `types`, `info`, `code`, `mrepo`, `package`, `modules` |
