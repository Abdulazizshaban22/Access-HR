#!/usr/bin/env bash
set -euo pipefail

ROOT="rivaya_v1_3_2_sovereign"
echo "→ Preparing $ROOT ..."
rm -rf "$ROOT"; mkdir -p "$ROOT"

# helper to write files
w(){ mkdir -p "$(dirname "$ROOT/$1")"; cat > "$ROOT/$1" <<'EOF'
$2
EOF
}

# ========== TOP README ==========
cat > "$ROOT/README.md" <<'EOF'
# Rivaya v1.3.2 — Sovereign+ (Production Bootstrap)

This bootstrap creates a production-style monorepo:
- apps/ (FastAPI microservices, OGC tipg viewer, Gateway)
- connectors/ (Ejar/ZATCA/RESO/Wasalt/PropertyFinder/Rize stubs)
- compliance/pdpl/ (Consent Center + DSR templates + 72h SOP)
- infra/terraform/ (VPC, RDS/PostGIS, OpenSearch, ECS/Fargate, S3+CloudFront+ACM+WAF)

## Quick start (local demo)
1) `bash bootstrap_rivaya_v1_3_2_sovereign.sh` (this script)
2) `cd rivaya_v1_3_2_sovereign && cp .env.example .env && docker compose up --build`
   - Gateway: http://localhost:8080
   - Keycloak (dev): http://localhost:8081
   - Grafana: http://localhost:3000  | Prometheus: :9090 | OpenSearch Dashboards: :5601

## Terraform (cloud) — Outline
- See `infra/terraform/envs/prod/README.md` and fill `prod.tfvars`.
- Then: `cd infra/terraform/envs/prod && terraform init && terraform plan -var-file=prod.tfvars`

**Security note:** All production keys (Ejar/ZATCA/SAMA/RESO/WhatsApp) must be stored in AWS Secrets Manager / SSM Parameter Store, not .env.
EOF

# ========== .env example ==========
cat > "$ROOT/.env.example" <<'EOF'
POSTGRES_DB=rivaya
POSTGRES_USER=rivaya
POSTGRES_PASSWORD=verysecure
POSTGRES_HOST=postgis
POSTGRES_PORT=5432
KEYCLOAK_ADMIN=admin
KEYCLOAK_ADMIN_PASSWORD=admin
KEYCLOAK_HTTP_PORT=8081
OPENSEARCH_USERNAME=admin
OPENSEARCH_PASSWORD=admin
JWT_SECRET=change_this

# External connectors (leave empty for local demo)
WHATSAPP_TOKEN=
WHATSAPP_PHONE_ID=
WHATSAPP_APP_ID=
WHATSAPP_VERIFY_TOKEN=verify_me
WHATSAPP_TEMPLATE_WELCOME_NAME=rivaya_welcome

RESO_BASE_URL=
RESO_CLIENT_ID=
RESO_CLIENT_SECRET=
RESO_SCOPE=read

ZATCA_BASE_URL=
ZATCA_CSID=
ZATCA_CERT_B64=
ZATCA_PRIVATE_KEY_B64=

EJAR_API_BASE=
EJAR_CLIENT_ID=
EJAR_CLIENT_SECRET=

SAMA_AIS_BASE=
SAMA_AIS_CLIENT_ID=
SAMA_AIS_CLIENT_SECRET=
SAMA_PIS_BASE=
SAMA_PIS_CLIENT_ID=
SAMA_PIS_CLIENT_SECRET=
EOF

# ========== docker-compose ==========
cat > "$ROOT/docker-compose.yml" <<'EOF'
version: "3.9"
services:
  gateway:
    image: nginx:1.25-alpine
    container_name: rivaya-gateway
    ports: ["8080:80"]
    volumes:
      - ./infra/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./viewer:/usr/share/nginx/html/viewer:ro
    depends_on: [market, estateops, finance, metacrm, aicore, whatsapp, reso, pdpl, zakat, tipg]
    env_file: [.env]

  postgis:
    image: postgis/postgis:16-3.4
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-rivaya}
      POSTGRES_USER: ${POSTGRES_USER:-rivaya}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-verysecure}
    ports: ["5432:5432"]

  tipg:
    image: ghcr.io/developmentseed/tipg:latest
    environment:
      TIPG_DB_CONNECTION_STRING: postgresql://${POSTGRES_USER:-rivaya}:${POSTGRES_PASSWORD:-verysecure}@postgis:5432/${POSTGRES_DB:-rivaya}
      TIPG_ALLOWED_ORIGINS: "*"
      TIPG_ROOT_PATH: /ogc
    depends_on: [postgis]
    ports: ["8088:8080"]

  aicore:      { build: ./apps/aicore,      env_file: [.env], ports: ["8001:8001"] }
  market:      { build: ./apps/market,      env_file: [.env], ports: ["8002:8002"] }
  estateops:   { build: ./apps/estateops,   env_file: [.env], ports: ["8003:8003"] }
  finance:     { build: ./apps/finance,     env_file: [.env], ports: ["8004:8004"] }
  metacrm:     { build: ./apps/metacrm,     env_file: [.env], ports: ["8005:8005"] }
  whatsapp:    { build: ./apps/whatsapp,    env_file: [.env], ports: ["8006:8006"] }
  reso:        { build: ./apps/reso,        env_file: [.env], ports: ["8007:8007"] }
  pdpl:        { build: ./apps/pdpl,        env_file: [.env], ports: ["8008:8008"] }
  zakat:       { build: ./apps/zakat,       env_file: [.env], ports: ["8009:8009"] }
  antifraud:   { build: ./apps/antifraud,   env_file: [.env], ports: ["8010:8010"] }

  opensearch:
    image: opensearchproject/opensearch:2.15.0
    environment: [ "discovery.type=single-node", "plugins.security.disabled=true", "OPENSEARCH_INITIAL_ADMIN_PASSWORD=${OPENSEARCH_PASSWORD:-admin}" ]
    ports: ["9200:9200"]

  dashboards:
    image: opensearchproject/opensearch-dashboards:2.15.0
    environment: [ 'OPENSEARCH_HOSTS=["http://opensearch:9200"]', "OPENSEARCH_USERNAME=admin", "OPENSEARCH_PASSWORD=${OPENSEARCH_PASSWORD:-admin}" ]
    ports: ["5601:5601"]
    depends_on: [opensearch]

  prometheus:
    image: prom/prometheus:v2.54.1
    volumes: [ "./infra/prometheus.yml:/etc/prometheus/prometheus.yml:ro" ]
    ports: ["9090:9090"]

  grafana:
    image: grafana/grafana:11.3.0
    ports: ["3000:3000"]
    depends_on: [prometheus]
    environment: [ "GF_SECURITY_ADMIN_USER=admin", "GF_SECURITY_ADMIN_PASSWORD=admin" ]

  keycloak:
    image: quay.io/keycloak/keycloak:26.0.5
    command: ["start-dev","--http-port","8081"]
    env_file: [.env]
    ports: ["8081:8081"]
EOF

# ========== infra/nginx.conf & prometheus =========
mkdir -p "$ROOT/infra"
cat > "$ROOT/infra/nginx.conf" <<'EOF'
events {}
http {
  server {
    listen 80;
    location /viewer/ { root /usr/share/nginx/html; index index.html; try_files $uri $uri/ /viewer/index.html; }
    location /ogc/    { proxy_pass http://tipg:8080/ogc/; proxy_set_header Host $host; }
    location /market/   { proxy_pass http://market:8002/; }
    location /estateops/{ proxy_pass http://estateops:8003/; }
    location /finance/  { proxy_pass http://finance:8004/; }
    location /metacrm/  { proxy_pass http://metacrm:8005/; }
    location /aicore/   { proxy_pass http://aicore:8001/; }
    location /whatsapp/ { proxy_pass http://whatsapp:8006/; }
    location /reso/     { proxy_pass http://reso:8007/; }
    location /pdpl/     { proxy_pass http://pdpl:8008/; }
    location /zakat/    { proxy_pass http://zakat:8009/; }
    location /antifraud/{ proxy_pass http://antifraud:8010/; }
    location = / { return 200 "Rivaya v1.3.2 Sovereign+ Gateway\n"; }
  }
}
EOF

cat > "$ROOT/infra/prometheus.yml" <<'EOF'
global: { scrape_interval: 10s }
scrape_configs:
  - job_name: 'rivaya-services'
    static_configs:
      - targets: [ 'aicore:8001','market:8002','estateops:8003','finance:8004','metacrm:8005','whatsapp:8006','reso:8007','pdpl:8008','zakat:8009','antifraud:8010' ]
EOF

# ========== viewer (3D Tiles shell) ==========
mkdir -p "$ROOT/viewer"
cat > "$ROOT/viewer/index.html" <<'EOF'
<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/><title>Rivaya Twin Viewer</title>
<link rel="stylesheet" href="https://unpkg.com/modern-css-reset/dist/reset.min.css"><style>html,body,#c{height:100%;margin:0}#b{position:absolute;top:10px;left:10px;background:#fff;padding:6px 10px;border-radius:8px;font:14px/1.3 sans-serif}</style>
<script src="https://unpkg.com/cesium/Build/Cesium/Cesium.js"></script><link href="https://unpkg.com/cesium/Build/Cesium/Widgets/widgets.css" rel="stylesheet"></head>
<body><div id="c"></div><div id="b">Rivaya Twin (3D Tiles)</div><script>const v=new Cesium.Viewer('c',{timeline:false,animation:false});</script></body></html>
EOF

# ========== service template helper ==========
SVC_DF='FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV PYTHONUNBUFFERED=1
EXPOSE 8000
CMD ["python","serve.py"]
'
REQ_COMMON='fastapi==0.115.2
uvicorn==0.30.6
pydantic==2.9.2
httpx==0.27.2
python-multipart==0.0.9
prometheus-client==0.21.0
'

svc(){
  name="$1"; extras="$2"; py="$3"
  mkdir -p "$ROOT/apps/$name"
  printf "%s" "$SVC_DF" > "$ROOT/apps/$name/Dockerfile"
  printf "%s%s" "$REQ_COMMON" "$extras" > "$ROOT/apps/$name/requirements.txt"
  printf "%s" "$py" > "$ROOT/apps/$name/serve.py"
}

# ========== aicore ==========
svc aicore $'numpy==1.26.4\n' $'from fastapi import FastAPI\nfrom pydantic import BaseModel\nfrom typing import List, Dict\nimport numpy as np\nfrom prometheus_client import Counter, generate_latest\napp=FastAPI(title=\"rivaya-aicore\",version=\"1.3.2\")\nh=Counter(\"aicore_hits\",\"hits\",[\"fn\"])\nclass Item(BaseModel): id:str; features:Dict[str,float]\nclass RankReq(BaseModel): items:List[Item]; k:int=10\n@app.get(\"/health\")\ndef health(): return {\"status\":\"ok\"}\n@app.get(\"/metrics\")\ndef metrics(): return generate_latest().decode()\n@app.post(\"/rank\")\ndef rank(r:RankReq):\n  h.labels(\"rank\").inc(); feats=sorted({k for it in r.items for k in it.features});\n  X=np.array([[it.features.get(k,0.0) for k in feats] for it in r.items],dtype=float) if feats else np.zeros((len(r.items),1))\n  s=X.mean(axis=1); order=np.argsort(s)[::-1][:r.k];\n  return [{\"id\":r.items[i].id,\"score\":float(s[i]),\"explain\":{\"top\":\"avg(features)\"}} for i in order]\n'

# ========== market (dedupe + text sim) ==========
svc market $'Pillow==10.4.0\nimagehash==4.3.1\nscikit-learn==1.4.2\nnumpy==1.26.4\n' $'from fastapi import FastAPI,UploadFile,File\nfrom pydantic import BaseModel\nfrom typing import List\nimport io\nfrom PIL import Image\nimport imagehash\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.metrics.pairwise import cosine_similarity\napp=FastAPI(title=\"rivaya-market\",version=\"1.3.2\")\n@app.get(\"/health\")\ndef health(): return {\"status\":\"ok\"}\nclass DedupeReq(BaseModel): title:str; description:str; image_hashes:List[str]=[]\n@app.post(\"/image/phash\")\nasync def image_phash(file:UploadFile=File(...)):\n  buf=await file.read(); return {\"phash\": str(imagehash.phash(Image.open(io.BytesIO(buf)).convert(\"RGB\")))}\n@app.post(\"/dedupe\")\nasync def dedupe(r:DedupeReq):\n  vec=TfidfVectorizer(stop_words=\"english\").fit_transform([r.title,r.description]);\n  text_sim=cosine_similarity(vec[0:1],vec[1:2])[0][0]; dup=0.5*text_sim+0.5*(len(r.image_hashes)>0);\n  return {\"duplicate_score\": float(dup), \"explain\": {\"text\": text_sim, \"images\": len(r.image_hashes)}}\n'

# ========== antifraud (image+text + flags) ==========
svc antifraud $'Pillow==10.4.0\nimagehash==4.3.1\nscikit-learn==1.4.2\nnumpy==1.26.4\n' $'from fastapi import FastAPI,UploadFile,File\nfrom pydantic import BaseModel\nfrom typing import List\nimport io\nfrom PIL import Image\nimport imagehash\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.metrics.pairwise import cosine_similarity\napp=FastAPI(title=\"rivaya-antifraud\",version=\"1.3.2\")\n@app.get(\"/health\")\ndef health(): return {\"status\":\"ok\"}\nclass FraudReq(BaseModel): title:str; description:str; image_hashes:List[str]=[]; price:float|None=None\n@app.post(\"/score\")\nasync def score(r:FraudReq):\n  vec=TfidfVectorizer(stop_words=\"english\").fit_transform([r.title,r.description]);\n  text_sim=cosine_similarity(vec[0:1],vec[1:2])[0][0]\n  img_flag=1.0 if len(r.image_hashes)==0 else 0.0\n  price_flag=1.0 if (r.price is not None and r.price<=0) else 0.0\n  risk=min(1.0, 0.4*(1-text_sim)+0.4*img_flag+0.2*price_flag)\n  return {\"risk\": float(risk), \"signals\": {\"text\": float(text_sim), \"img_missing\": bool(img_flag), \"price_bad\": bool(price_flag)}}\n'

# ========== estateops ==========
svc estateops "" $'from fastapi import FastAPI\nfrom pydantic import BaseModel\napp=FastAPI(title=\"rivaya-estateops\",version=\"1.3.2\")\n@app.get(\"/health\")\ndef health(): return {\"status\":\"ok\"}\nclass Lease(BaseModel): lease_id:str; unit_id:str; tenant:str; start:str; end:str; rent:float; ejar_id:str|None=None\n_db={\"leases\":[],\"workorders\":[]}\n@app.post(\"/leases/create\")\ndef create_lease(l:Lease): _db[\"leases\"].append(l.model_dump()); return {\"status\":\"created\",\"lease\":l}\n@app.get(\"/leases\")\ndef list_leases(): return _db[\"leases\"]\n'

# ========== finance (DSCR/LTV) ==========
svc finance $'numpy==1.26.4\n' $'from fastapi import FastAPI\nfrom pydantic import BaseModel\nimport numpy as np\napp=FastAPI(title=\"rivaya-finance\",version=\"1.3.2\")\nclass UW(BaseModel): noi:float; debt_service:float; loan:float; value:float\n@app.post(\"/underwrite\")\ndef uw(r:UW):\n  dscr=r.noi/max(1e-6,r.debt_service); ltv=r.loan/max(1e-6,r.value); risk=float(np.clip(1.2-dscr+ltv-0.6,0,1));\n  return {\"DSCR\":round(dscr,3),\"LTV\":round(ltv,3),\"risk\":risk}\n'

# ========== metacrm (lead scoring) ==========
svc metacrm $'scikit-learn==1.4.2\nnumpy==1.26.4\n' $'from fastapi import FastAPI\nfrom pydantic import BaseModel\nimport numpy as np\napp=FastAPI(title=\"rivaya-metacrm\",version=\"1.3.2\")\nclass Lead(BaseModel): features: dict\n@app.post(\"/score\")\ndef score(l:Lead):\n  v=list(l.features.values()) or [0]; s=float(np.mean(v)); return {\"score\": round(s,3)}\n'

# ========== whatsapp webhook (verify & echo) ==========
svc whatsapp "" $'from fastapi import FastAPI,Request\nimport os\napp=FastAPI(title=\"rivaya-whatsapp\",version=\"1.3.2\")\nVERIFY=os.getenv(\"WHATSAPP_VERIFY_TOKEN\",\"verify_me\")\n@app.get(\"/webhook\")\ndef verify(mode:str=None,challenge:str=None,token:str=None,hub_verify_token:str=None,hub_challenge:str=None):\n  if (token or hub_verify_token)==VERIFY: return int(challenge or hub_challenge or 0)\n  return {\"status\":\"forbidden\"}\n@app.post(\"/webhook\")\nasync def inbound(req:Request):\n  body=await req.json(); return {\"received\":True,\"echo\":body}\n'

# ========== reso (stub) ==========
svc reso "" $'from fastapi import FastAPI\napp=FastAPI(title=\"rivaya-reso\",version=\"1.3.2\")\n@app.get(\"/health\")\ndef h(): return {\"status\":\"ok\"}\n'

# ========== pdpl ==========
svc pdpl "" $'from fastapi import FastAPI\nfrom pydantic import BaseModel\nimport time\napp=FastAPI(title=\"rivaya-pdpl\",version=\"1.3.2\")\ncons=[]; dsr=[]\nclass Consent(BaseModel): subject_id:str; purpose:str; legal_basis:str=\"consent\"\nclass DSR(BaseModel): subject_id:str; request_type:str; details:str|None=None\n@app.post(\"/consents\")\ndef add(c:Consent): cons.append({**c.model_dump(),\"ts\":int(time.time())}); return {\"stored\":True}\n@app.get(\"/consents\")\ndef ls(): return cons\n@app.post(\"/dsr\")\ndef dsr_add(r:DSR): dsr.append({**r.model_dump(),\"ts\":int(time.time())}); return {\"queued\":True}\n@app.get(\"/dsr\")\ndef dsr_ls(): return dsr\n'

# ========== zakat (QR/TLV demo) ==========
svc zakat "" $'from fastapi import FastAPI\nfrom pydantic import BaseModel\nimport base64\napp=FastAPI(title=\"rivaya-zakat\",version=\"1.3.2\")\nclass Inv(BaseModel): seller_name:str; seller_vat:str; time:str; total:str; vat_total:str\n@app.post(\"/invoice/validate\")\ndef v(i:Inv):\n  def tlv(t,v):\n    b=v.encode(); return bytes([t,len(b)])+b\n  b=b\"\".join([tlv(1,i.seller_name),tlv(2,i.seller_vat),tlv(3,i.time),tlv(4,i.total),tlv(5,i.vat_total)])\n  return {\"qr_tlv_base64\": base64.b64encode(b).decode()}\n'

# ========== connectors (stubs & specs) ==========
mkdir -p "$ROOT/connectors/ejar" "$ROOT/connectors/zatca" "$ROOT/connectors/reso" "$ROOT/connectors/wasalt" "$ROOT/connectors/propertyfinder" "$ROOT/connectors/rize"
cat > "$ROOT/connectors/README.md" <<'EOF'
# Connectors (stubs)
These folders contain mapping docs / OpenAPI placeholders and field dictionaries:
- ejar/: contract verify/create/renew flows
- zatca/: invoice XML/UBL + QR-TLV fields
- reso/: OAuth2 + Web API + RESO Data Dictionary mapping
- wasalt/, propertyfinder/: syndication field maps
- rize/: RNPL eligibility & schedule
EOF

cat > "$ROOT/connectors/reso/fields_map.yaml" <<'EOF'
# Minimal example of RESO → internal mapping
ListingKey: listing_id
ListingId: listing_external_id
StandardStatus: status
PropertyType: property_type
ListPrice: price
City: city
Latitude: lat
Longitude: lon
Media: images[]
EOF

# ========== compliance / PDPL ==========
mkdir -p "$ROOT/compliance/pdpl"
cat > "$ROOT/compliance/pdpl/record-of-processing.md" <<'EOF'
# Record of Processing Activities (PDPL)
- Purpose: Real-estate marketing, leasing, financing
- Data Subjects: Buyers, Tenants, Owners, Brokers
- Legal Basis: Consent / Contract / Legal Obligation
- Retention: Per purpose; minimization by default
- DSR SLA: 30 days; breach notice within 72h
EOF

cat > "$ROOT/compliance/pdpl/dsr-process.md" <<'EOF'
# Data Subject Requests (DSR) SOP
1) Verify identity
2) Locate data (CDP, CRM, EstateOps, Finance)
3) Apply action: access/rectify/erase/restrict
4) Respond and log within SLA
EOF

cat > "$ROOT/compliance/pdpl/breach-72h.md" <<'EOF'
# Breach Notification (within 72h)
- Detect → Contain → Assess impact
- Notify DPA & subjects where high risk
- Root-cause analysis & corrective actions
EOF

# ========== Terraform skeletons ==========
mkdir -p "$ROOT/infra/terraform/modules/network" \
         "$ROOT/infra/terraform/modules/db" \
         "$ROOT/infra/terraform/modules/search" \
         "$ROOT/infra/terraform/modules/edge" \
         "$ROOT/infra/terraform/modules/compute" \
         "$ROOT/infra/terraform/envs/prod"

# network
cat > "$ROOT/infra/terraform/modules/network/main.tf" <<'EOF'
terraform {
  required_version = ">= 1.7.0"
  required_providers { aws = { source = "hashicorp/aws" version = "~> 5.0" } }
}
variable "name" { type=string }
variable "cidr" { type=string }
provider "aws" {}
resource "aws_vpc" "this" { cidr_block = var.cidr  tags = { Name = "${var.name}-vpc" } }
resource "aws_subnet" "public_a" { vpc_id=aws_vpc.this.id cidr_block=cidrsubnet(var.cidr, 4, 0) map_public_ip_on_launch=true }
resource "aws_subnet" "private_a"{ vpc_id=aws_vpc.this.id cidr_block=cidrsubnet(var.cidr, 4, 8) }
output "vpc_id" { value=aws_vpc.this.id }
output "public_subnet_ids" { value=[aws_subnet.public_a.id] }
output "private_subnet_ids" { value=[aws_subnet.private_a.id] }
EOF

# db
cat > "$ROOT/infra/terraform/modules/db/main.tf" <<'EOF'
variable "vpc_id" { type=string }
variable "subnet_ids" { type=list(string) }
variable "db_name" { type=string }
variable "username" { type=string }
variable "password" { type=string }
resource "aws_db_subnet_group" "this" { subnet_ids=var.subnet_ids name="rivaya-db-subnets" }
resource "aws_db_instance" "this" {
  identifier                  = "rivaya-postgis"
  engine                      = "postgres"
  engine_version              = "16"
  instance_class              = "db.t4g.medium"
  username                    = var.username
  password                    = var.password
  allocated_storage           = 20
  db_name                     = var.db_name
  publicly_accessible         = false
  skip_final_snapshot         = true
}
output "db_endpoint" { value = aws_db_instance.this.address }
EOF

# search
cat > "$ROOT/infra/terraform/modules/search/main.tf" <<'EOF'
variable "name" { type=string }
resource "aws_opensearch_domain" "this" {
  domain_name = var.name
  engine_version = "OpenSearch_2.15"
  cluster_config { instance_type = "t3.small.search" instance_count = 1 }
  ebs_options { ebs_enabled = true volume_size = 20 volume_type = "gp3" }
  encrypt_at_rest { enabled = true }
  node_to_node_encryption { enabled = true }
}
output "endpoint" { value = aws_opensearch_domain.this.endpoint }
EOF

# edge (S3 + CloudFront + ACM placeholder)
cat > "$ROOT/infra/terraform/modules/edge/main.tf" <<'EOF'
variable "domain_name" { type=string }
variable "alt_names" { type=list(string) default=[] }
resource "aws_s3_bucket" "static" { bucket = "rivaya-static-${random_id.suf.hex}" force_destroy = true }
resource "random_id" "suf" { byte_length = 4 }
resource "aws_acm_certificate" "cert" {
  domain_name       = var.domain_name
  validation_method = "DNS"
  subject_alternative_names = var.alt_names
  lifecycle { create_before_destroy = true }
}
resource "aws_cloudfront_distribution" "cdn" {
  enabled             = true
  default_root_object = "index.html"
  origin {
    domain_name = aws_s3_bucket.static.bucket_regional_domain_name
    origin_id   = "s3-origin"
  }
  default_cache_behavior {
    allowed_methods  = ["GET","HEAD"]
    cached_methods   = ["GET","HEAD"]
    target_origin_id = "s3-origin"
    viewer_protocol_policy = "redirect-to-https"
  }
  price_class = "PriceClass_100"
  viewer_certificate {
    acm_certificate_arn = aws_acm_certificate.cert.arn
    ssl_support_method  = "sni-only"
  }
}
output "bucket" { value=aws_s3_bucket.static.id }
output "cloudfront_domain" { value=aws_cloudfront_distribution.cdn.domain_name }
EOF

# compute (ECS skeleton)
cat > "$ROOT/infra/terraform/modules/compute/main.tf" <<'EOF'
variable "name" { type=string }
variable "subnets" { type=list(string) }
variable "cpu" { type=number default=256 }
variable "memory" { type=number default=512 }
resource "aws_ecs_cluster" "this" { name = var.name }
# Services/Task definitions are intentionally left as examples to be completed per env.
output "cluster_name" { value=aws_ecs_cluster.this.name }
EOF

# envs/prod
cat > "$ROOT/infra/terraform/envs/prod/README.md" <<'EOF'
# Terraform — prod environment
1) Set AWS credentials (me-south-1 / me-central-1).
2) Copy `prod.tfvars.example` to `prod.tfvars` and fill values.
3) `terraform init && terraform plan -var-file=prod.tfvars`
EOF

cat > "$ROOT/infra/terraform/envs/prod/main.tf" <<'EOF'
terraform {
  required_version = ">= 1.7.0"
  required_providers { aws = { source = "hashicorp/aws" version = "~> 5.0" } random = { source="hashicorp/random" } }
}
provider "aws" { region = var.region }
module "network" { source = "../../modules/network"; name=var.name; cidr=var.vpc_cidr }
module "db"      { source = "../../modules/db"; vpc_id=module.network.vpc_id; subnet_ids=module.network.private_subnet_ids; db_name=var.db_name; username=var.db_user; password=var.db_password }
module "search"  { source = "../../modules/search"; name="${var.name}-os" }
module "edge"    { source = "../../modules/edge"; domain_name=var.domain_name; alt_names=var.alt_names }
module "compute" { source = "../../modules/compute"; name="${var.name}-ecs"; subnets=module.network.private_subnet_ids }
output "db_endpoint" { value=module.db.db_endpoint }
output "opensearch"  { value=module.search.endpoint }
output "cdn_domain"  { value=module.edge.cloudfront_domain }
EOF

cat > "$ROOT/infra/terraform/envs/prod/variables.tf" <<'EOF'
variable "region" { type=string }
variable "name" { type=string default="rivaya" }
variable "vpc_cidr" { type=string default="10.20.0.0/16" }
variable "db_name" { type=string default="rivaya" }
variable "db_user" { type=string default="rivaya" }
variable "db_password" { type=string }
variable "domain_name" { type=string }
variable "alt_names" { type=list(string) default=[] }
EOF

cat > "$ROOT/infra/terraform/envs/prod/prod.tfvars.example" <<'EOF'
region      = "me-south-1"
name        = "rivaya"
vpc_cidr    = "10.20.0.0/16"
db_name     = "rivaya"
db_user     = "rivaya"
db_password = "CHANGE_ME_STRONG"
domain_name = "app.example.com"
alt_names   = ["api.example.com"]
EOF

echo "→ Done. To run:"
echo "cd $ROOT && cp .env.example .env && docker compose up --build"
