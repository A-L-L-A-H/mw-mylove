# Naming Contract

## ID & External-ID

- **Internal ID**: dot notation (`module.entity.field`)
- **External ID**: snake_case (`module_entity_field`)

## Addon Version Policy

- Addon versions follow semver (`major.minor.patch`)
- Version declared in `package.json` at addon root
- Breaking changes require major bump
- Addon manifest must declare `version` field
