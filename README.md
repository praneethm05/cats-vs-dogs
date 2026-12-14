# Cats vs Dogs

Small Node.js voting app used for the DevOps assessment: Kubernetes deployment, Helm, CI/CD with GitHub Actions and monitoring with Prometheus and Grafana.

| Path | What it is |
| --- | --- |
| `app/` | Node.js app, tests and Dockerfile |
| `k8s/` | Deployment, Service, ConfigMap, Secret, Job, CronJob |
| `helm/cats-vs-dogs/` | Helm chart |
| `monitoring/` | Prometheus, Alertmanager and Grafana config |
| `.github/workflows/ci-cd.yml` | Build, test, publish to Docker Hub, deploy to minikube |

Image: https://hub.docker.com/r/praneethm05/cats-vs-dogs
