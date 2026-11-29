FROM postgres:16
# Applied in order on first start of an empty data directory.
COPY script.sql /docker-entrypoint-initdb.d/01-schema.sql
COPY docker/02-schema-fix.sql /docker-entrypoint-initdb.d/02-schema-fix.sql
