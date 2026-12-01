# Operations Runbooks (E11-S3)

Executable procedures for the production stack. Each runbook is designed to be
executed verbatim — test them in staging before trusting them in production.

## 1. Backup and restore (MongoDB)

**Backup (nightly via cron on the VPS):**
```bash
docker exec jinterview-mongo mongodump \
  --uri="mongodb://$MONGO_USER:$MONGO_PASSWORD@localhost:27017/jinterview?authSource=admin" \
  --archive=/data/db/backups/jinterview-$(date +%Y%m%d).archive --gzip
# copy off-box: rsync to object storage or second VPS — an on-box backup is not a backup
```
Retention: 7 daily + 4 weekly + 3 monthly.

**Restore:**
```bash
# 1. stop the api so no writes interleave
docker compose stop api
# 2. restore
docker exec -i jinterview-mongo mongorestore \
  --uri="mongodb://$MONGO_USER:$MONGO_PASSWORD@localhost:27017/?authSource=admin" \
  --archive=/data/db/backups/jinterview-YYYYMMDD.archive --gzip --drop
# 3. restart and verify counts
docker compose start api
curl -s http://localhost:4000/health
```

## 2. Secret rotation

JWT_SECRET rotation invalidates all access tokens (15min max exposure — refresh
tokens are opaque and unaffected). Procedure:
```bash
# 1. generate: openssl rand -base64 48
# 2. update .env on the VPS
# 3. rolling restart: docker compose up -d --no-deps api
# 4. worst case: users re-login within 15 minutes — acceptable; communicate if needed
```
STRIPE_WEBHOOK_SECRET rotation: update in Stripe dashboard first, then .env,
then restart api. Events during the gap fail signature verification and Stripe
retries automatically — zero data loss by design.

## 3. Stripe webhook recovery

If events were lost (endpoint down beyond Stripe's retry window):
```bash
# Stripe dashboard → Developers → Events → resend specific events, OR
stripe events resend evt_xxx --live  # with the stripe CLI
# idempotent processing means accidental double-resends are no-ops
```

## 4. Redis flush

Redis is a volatile cache — flushing is always safe, never destructive:
```bash
docker exec jinterview-redis redis-cli FLUSHALL
# effect: cold cache (slower first reads), rate-limit windows reset
```

## 5. Rollback procedure

```bash
# deployment is git-based: rollback = redeploy previous ref
git log --oneline -5            # find last good merge commit
git checkout <sha>
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose ps               # verify healthy
# database migrations are additive-only by policy — no down-migrations needed
```

## 6. First-deploy checklist (Hostinger VPS)

```bash
git clone <repo> && cd interview-questions
cp .env.example .env && chmod 600 .env
# edit .env: MONGO_PASSWORD, JWT_SECRET, DOMAIN, trust chain already correct
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose exec api npx ts-node dist/seed/run-seed.js   # seed the catalog
curl -s https://$DOMAIN/api/health                          # through the full chain
```
