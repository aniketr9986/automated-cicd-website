# DeployFlow — Automated CI/CD Website Deployment

A responsive portfolio website plus deployment configuration for a practical DevOps project.

## Included files
- `index.html`, `styles.css`, `script.js` — website
- `Dockerfile` — packages the site into an Nginx container
- `nginx.conf` — Nginx configuration and health endpoint
- `Jenkinsfile` — validates, builds, deploys and verifies the container

## Deployment design
GitHub repository → Jenkins checkout → Docker image build → Docker container on AWS EC2 → Nginx serves the website.

**Assumption:** Jenkins and Docker are running on the same Ubuntu EC2 instance. The pipeline deploys locally on that host and publishes the website on port `8000`. Nginx runs inside the container on port 80.

## 1. Prepare Ubuntu EC2
Install Docker and allow the Jenkins service account to run Docker commands:

```bash
sudo apt-get update
sudo apt-get install -y docker.io
sudo systemctl enable --now docker
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

Ensure the Jenkins agent has `git`, `docker`, and `curl`. Group membership changes require the Jenkins process to restart. Verify Docker access from the Jenkins service account before running the job. Do not make the Docker socket world-writable.

## 2. Push this folder to GitHub
Create an empty GitHub repository, then run these commands from this folder:

```bash
git init
git add .
git commit -m "Add automated CI/CD website deployment"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own repository.

## 3. Create the Jenkins pipeline
1. Jenkins → **New Item** → choose **Pipeline**.
2. Under Pipeline, select **Pipeline script from SCM**.
3. Select **Git**, enter your repository URL and branch (`*/main`).
4. Set Script Path to `Jenkinsfile`, save, then choose **Build Now**.

For automatic builds on GitHub pushes, configure a GitHub webhook ending in `/github-webhook/`, enable the GitHub hook trigger in the Jenkins job, and ensure Jenkins is securely reachable from GitHub. Do not expose Jenkins publicly without access controls.

## 4. Allow website traffic
In the EC2 security group, add an inbound TCP rule for port `8000`, using the narrowest source range appropriate for your use. Keep SSH restricted to your own IP. Then open:

```text
http://EC2-PUBLIC-IP:8000
```

The Jenkins log should show `healthy` in the Verify deployment stage.

## 5. Useful checks on EC2

```bash
docker ps
docker logs deployflow-website
docker inspect deployflow-website
curl -i http://127.0.0.1:8000/health
```

## Important scope notes
- This starter pipeline builds the image locally on EC2; it does not push to Docker Hub or deploy to a separate production server.
- Nginx runs **inside Docker** and listens on container port 80. Docker maps EC2 port 8000 to it.
- If Jenkins is on a different machine from the deployment host, adapt the pipeline to deploy remotely over a secured connection.
- For production, add HTTPS, a domain, restricted network access, image cleanup and a tested rollback strategy.
- This website demonstrates the pipeline; it does not claim a third-party production service is operating.

## Resume description
**Automated CI/CD Pipeline for Website Deployment**  
Designed a Jenkins-based CI/CD pipeline integrated with GitHub to automate source checkout, Docker image creation, and container deployment on AWS EC2. Configured Nginx inside the Docker container to serve a responsive website and added a deployment health check to verify availability.
