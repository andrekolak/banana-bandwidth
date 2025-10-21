# OIDC (Keyless) GitHub Actions → Google Cloud Run

## 1) Create Workload Identity Pool + Provider
```bash
PROJECT_ID=$(gcloud config get-value project)
PROJECT_NUM=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')

gcloud iam workload-identity-pools create github-pool   --project="$PROJECT_ID" --location="global"   --display-name="GitHub Actions Pool"

gcloud iam workload-identity-pools providers create-oidc github-provider   --project="$PROJECT_ID" --location="global"   --workload-identity-pool="github-pool"   --display-name="GitHub OIDC"   --issuer-uri="https://token.actions.githubusercontent.com"   --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref"
```

## 2) Service Account + IAM
```bash
SA=ci-deployer
gcloud iam service-accounts create $SA --display-name="CI Deployer"

# Grant minimal roles
gcloud projects add-iam-policy-binding "$PROJECT_ID"   --member="serviceAccount:${SA}@${PROJECT_ID}.iam.gserviceaccount.com"   --role="roles/artifactregistry.writer"
gcloud projects add-iam-policy-binding "$PROJECT_ID"   --member="serviceAccount:${SA}@${PROJECT_ID}.iam.gserviceaccount.com"   --role="roles/run.admin"
gcloud projects add-iam-policy-binding "$PROJECT_ID"   --member="serviceAccount:${SA}@${PROJECT_ID}.iam.gserviceaccount.com"   --role="roles/iam.serviceAccountUser"

# Allow GitHub repo to impersonate this SA
# Replace OWNER/REPO with your GitHub org/repo
gcloud iam service-accounts add-iam-policy-binding ${SA}@${PROJECT_ID}.iam.gserviceaccount.com   --role="roles/iam.workloadIdentityUser"   --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUM}/locations/global/workloadIdentityPools/github-pool/attribute.repository/OWNER/REPO"
```

## 3) Add GitHub Secrets
- `GCP_PROJECT_ID` — your project id
- `GCP_WIF_PROVIDER` — `projects/${PROJECT_NUM}/locations/global/workloadIdentityPools/github-pool/providers/github-provider`
- `GCP_WIF_SERVICE_ACCOUNT` — `${SA}@${PROJECT_ID}.iam.gserviceaccount.com`

Push to `main` → pipeline builds, pushes, and deploys to Cloud Run.

## Optional: Protect branch / restrict provider to main
You can further restrict by attribute conditions (e.g., `attribute.ref == 'refs/heads/main'`). See Google docs for provider attribute conditions.
