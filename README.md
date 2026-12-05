# Postgres S3 backups

A simple NodeJS application to backup your PostgreSQL database to S3 via a cron.

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template/I4zGrH)

## Configuration

- `AWS_ACCESS_KEY_ID` - AWS access key ID.

- `AWS_SECRET_ACCESS_KEY` - AWS secret access key, sometimes also called an application key.

- `AWS_S3_BUCKET` - The name of the bucket that the access key ID and secret access key are authorized to access.

- `AWS_S3_REGION` - The name of the region your bucket is located in, set to `auto` if unknown.

- `BACKUP_DATABASE_URL` - The connection string of the database to backup.

- `BACKUP_CRON_SCHEDULE` - The cron schedule to run the backup on. Example: `0 5 * * *`

- `AWS_S3_ENDPOINT` - The S3 custom endpoint you want to use. Applicable for 3-rd party S3 services such as Cloudflare R2 or Backblaze R2.

- `AWS_S3_FORCE_PATH_STYLE` - Use path style for the endpoint instead of the default subdomain style, useful for MinIO. Default `false`

- `RUN_ON_STARTUP` - Run a backup on startup of this application then proceed with making backups on the set schedule.

- `BACKUP_FILE_PREFIX` - Add a prefix to the file name.

- `BUCKET_SUBFOLDER` - Define a subfolder to place the backup files in.

- `SINGLE_SHOT_MODE` - Run a single backup on start and exit when completed. Useful with the platform's native CRON schedular.

- `SUPPORT_OBJECT_LOCK` - Enables support for buckets with object lock by providing an MD5 hash with the backup file. MD5 here is the S3 Object Lock `Content-MD5` protocol field, not a cryptographic substitute for SHA-256. Uploads always also send an S3 SHA-256 checksum.

- `AWS_S3_SERVER_SIDE_ENCRYPTION` - Optional per-object SSE: `AES256`, `aws:kms`, or `aws:kms:dsse`. Leave empty to use the bucket default encryption (recommended until a Metaintro engineer confirms the CMK). AES-256 SSE is quantum-resistant; KMS wrapping keys are not PQC until AWS offers a PQ KMS algorithm.

- `AWS_S3_KMS_KEY_ID` - Optional CMK id or ARN when `AWS_S3_SERVER_SIDE_ENCRYPTION` is `aws:kms` or `aws:kms:dsse`. Do not commit key ids into git; set them in the runtime secret store.

- `BACKUP_OPTIONS` - Add any valid pg_dump option, supported pg_dump options can be found [here](https://www.postgresql.org/docs/current/app-pgdump.html). Example: `--exclude-table=pattern`

## TLS and encryption at rest

The image is Node 24.23 on Alpine 3.25 (OpenSSL 3.5) with a PostgreSQL 18 client (`pg_dump` can still dump older servers). S3 uploads require TLS 1.3. OpenSSL 3.5 offers hybrid key exchange `X25519MLKEM768` when the peer supports it; otherwise it falls back to X25519. Custom endpoints (MinIO, R2) must speak TLS 1.3 or uploads fail closed.

`BACKUP_DATABASE_URL` should include `sslmode=verify-full` (or at least `sslmode=require`) so `pg_dump`/`libpq` does not fall back to plaintext. libpq in this image uses Alpine OpenSSL 3.5, so it can offer `X25519MLKEM768` if the Postgres server does. Many managed Postgres endpoints still terminate with classical KEX; that is an operator/server change, not an app change.

Bucket default encryption, KMS CMK choice, certificate reissue, and secret rotation need a Metaintro engineer's approval before merge or apply. This app does not rotate keys or write production data.
