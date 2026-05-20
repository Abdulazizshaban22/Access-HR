# Axis HR — Go‑Live Pack (ECS + ALB + ACM + Route53 + Secrets)

> Timezone: Asia/Riyadh (UTC+3).

## 1) Prerequisites
- Domain hosted in Route53 (public hosted zone).
- ECR images pushed for:
  - `image_copilot` : ai‑copilot service
  - `image_market`  : marketplace‑pro service
- IAM OIDC role for GitHub Actions (or run from local with AWS creds).
- OpenAI API key (will be stored in AWS Secrets Manager).

## 2) Configure Terraform variables
Create `terraform/terraform.tfvars`:
```
project      = "axis-hr"
aws_region   = "me-central-1"
domain_name  = "yourdomain.sa"
zone_id      = "Z123456789ABC"
subdomain    = "axis"
image_copilot = "xxxxxxxxxxx.dkr.ecr.me-central-1.amazonaws.com/ai-copilot:13.1"
image_market  = "xxxxxxxxxxx.dkr.ecr.me-central-1.amazonaws.com/marketplace-pro:12.5p"
```
> Optional: set `acm_alternative_names` if you want `api.axis.yourdomain.sa` etc.

## 3) Deploy
```
cd terraform
terraform init
terraform apply
```
Outputs:
- `https_url` → main HTTPS endpoint
- `alb_dns_name` → internal ALB DNS
- Secret ARNs → for reference

## 4) Post‑deploy smoke tests
```
curl -sSf https://axis.yourdomain.sa/health
curl -sSf https://axis.yourdomain.sa/copilot/health
curl -sSf https://axis.yourdomain.sa/marketplace/health
```

### STT test (Web)
Send `audio/webm` to `/speech/stt` after setting `OPENAI_API_KEY` in Secrets.
```
curl -X POST https://axis.yourdomain.sa/speech/stt   -H "Content-Type: audio/webm" --data-binary @sample.webm
```

## 5) GitHub Actions OIDC
- Create an IAM role with trust policy for `token.actions.githubusercontent.com` and repo conditions.
- Put its ARN in repo secret `AWS_OIDC_ROLE_ARN`, and region in `AWS_REGION`.
- Push to `main` to trigger plan/apply.

## 6) Partner connectors
- Put `bupa_api_key` / `tawuniya_api_key` secrets in AWS Secrets Manager (module already created).
- Update your service containers to read env `BUPA_API_KEY` / `TAWUNIYA_API_KEY` from the injected secrets.

## 7) Rollback (blue/green via ALB)
- The ALB listener rules route `/copilot*` and `/marketplace*` to separate target groups.
- Deploy a new `:tag` and let ECS shift traffic after health checks pass.
- To rollback, redeploy previous task definition or scale down the new one.

## 8) Vision 2030 / KPIs (for Launch Report)
- HR Marketplace: number of employees insured, % SMEs onboarded (Quality of Life Program alignment).
- Training (Doroob/HRDF): # trainees, hours completed, certifications.
- Employment compliance: % contracts documented on Qiwa, average time to authenticate.
- Platform reliability: p95 latency, error rate, anomaly_rate for payroll.

## 9) References
- Route53 → ALB alias records
- ACM DNS validation
- Terraform AWS modules: VPC, ECS (service), ALB, Route53, Secrets Manager
- OpenAI Audio Transcribe (Whisper / GPT‑4o Transcribe)

(See the chat message for official links.)
