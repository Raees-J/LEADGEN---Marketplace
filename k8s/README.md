# DigiLead Kubernetes Manifests

**IMPORTANT:** These Kubernetes manifests are for portfolio showcase purposes. They demonstrate container orchestration expertise but are NOT currently deployed.

## Overview

This directory contains production-ready Kubernetes manifests for deploying DigiLead on any Kubernetes cluster (EKS, GKE, AKS, or self-hosted).

## Features

- **Deployments:** Backend and frontend with rolling updates
- **Services:** ClusterIP services for internal communication
- **Ingress:** NGINX ingress with SSL/TLS termination
- **Auto Scaling:** HPA based on CPU and memory
- **Secrets:** Kubernetes secrets for sensitive data
- **Health Checks:** Liveness and readiness probes
- **Resource Limits:** CPU and memory limits
- **Security:** Non-root containers, security contexts

## Architecture

```
Internet
    |
    v
[Ingress Controller]
    |
    +-- Frontend Service (ClusterIP)
    |       |
    |       +-- Frontend Pods (2-10 replicas)
    |
    +-- Backend Service (ClusterIP)
            |
            +-- Backend Pods (2-10 replicas)
                    |
                    +-- External Database (RDS/Neon)
                    +-- External Redis (ElastiCache)
```

## Prerequisites

1. **Kubernetes Cluster** (v1.24+)
2. **kubectl** configured
3. **NGINX Ingress Controller** installed
4. **cert-manager** for SSL certificates (optional)
5. **Metrics Server** for HPA

## Quick Start

### 1. Create Namespace

```bash
kubectl apply -f namespace.yaml
```

### 2. Create Secrets

```bash
# Create secrets from literals
kubectl create secret generic digilead-secrets \
  --from-literal=database-url="postgresql://..." \
  --from-literal=jwt-secret="your-jwt-secret" \
  --from-literal=redis-url="redis://..." \
  --from-literal=payfast-merchant-id="your-merchant-id" \
  --from-literal=payfast-merchant-key="your-merchant-key" \
  --from-literal=payfast-passphrase="your-passphrase" \
  --from-literal=sms-factory-api-key="your-api-key" \
  --from-literal=sms-factory-api-secret="your-api-secret" \
  --from-literal=smtp-password="your-smtp-password" \
  --namespace=digilead-prod

# Or apply the secrets.yaml (after updating values)
kubectl apply -f secrets.yaml
```

### 3. Deploy Backend

```bash
kubectl apply -f backend-deployment.yaml
```

### 4. Deploy Frontend

```bash
kubectl apply -f frontend-deployment.yaml
```

### 5. Configure Ingress

```bash
# Update domain names in ingress.yaml
kubectl apply -f ingress.yaml
```

## Configuration

### Update Docker Images

Edit deployment files to use your container registry:

```yaml
# backend-deployment.yaml
image: your-registry/digilead-backend:latest

# frontend-deployment.yaml
image: your-registry/digilead-frontend:latest
```

### Update Domain Names

Edit `ingress.yaml`:

```yaml
spec:
  tls:
  - hosts:
    - your-domain.com
    - www.your-domain.com
    - api.your-domain.com
```

### Adjust Resources

Edit resource limits based on your needs:

```yaml
resources:
  requests:
    memory: "512Mi"
    cpu: "250m"
  limits:
    memory: "1Gi"
    cpu: "500m"
```

### Configure Auto Scaling

Edit HPA settings:

```yaml
spec:
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

## Deployment Strategies

### Rolling Update (Default)

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

### Blue-Green Deployment

```bash
# Deploy new version with different label
kubectl apply -f backend-deployment-v2.yaml

# Test new version
kubectl port-forward svc/backend-v2 5000:5000

# Switch traffic
kubectl patch svc backend-service -p '{"spec":{"selector":{"version":"v2"}}}'

# Cleanup old version
kubectl delete deployment backend-v1
```

### Canary Deployment

```bash
# Deploy canary with 10% traffic
kubectl apply -f backend-canary.yaml

# Monitor metrics
kubectl top pods -l app=backend

# Gradually increase traffic
kubectl scale deployment backend-canary --replicas=5

# Promote or rollback
kubectl apply -f backend-deployment.yaml  # Promote
kubectl delete deployment backend-canary  # Rollback
```

## Monitoring

### Check Pod Status

```bash
# List all pods
kubectl get pods -n digilead-prod

# Watch pod status
kubectl get pods -n digilead-prod -w

# Describe pod
kubectl describe pod <pod-name> -n digilead-prod
```

### View Logs

```bash
# View logs
kubectl logs <pod-name> -n digilead-prod

# Follow logs
kubectl logs -f <pod-name> -n digilead-prod

# Previous container logs
kubectl logs <pod-name> -n digilead-prod --previous
```

### Check HPA Status

```bash
# View HPA
kubectl get hpa -n digilead-prod

# Describe HPA
kubectl describe hpa digilead-backend-hpa -n digilead-prod
```

### Check Ingress

```bash
# View ingress
kubectl get ingress -n digilead-prod

# Describe ingress
kubectl describe ingress digilead-ingress -n digilead-prod
```

## Scaling

### Manual Scaling

```bash
# Scale backend
kubectl scale deployment digilead-backend --replicas=5 -n digilead-prod

# Scale frontend
kubectl scale deployment digilead-frontend --replicas=3 -n digilead-prod
```

### Auto Scaling

HPA automatically scales based on:
- CPU utilization (target: 70%)
- Memory utilization (target: 80%)

```bash
# Check current metrics
kubectl top pods -n digilead-prod

# Check HPA status
kubectl get hpa -n digilead-prod
```

## Updates

### Rolling Update

```bash
# Update image
kubectl set image deployment/digilead-backend \
  backend=your-registry/digilead-backend:v2 \
  -n digilead-prod

# Check rollout status
kubectl rollout status deployment/digilead-backend -n digilead-prod

# View rollout history
kubectl rollout history deployment/digilead-backend -n digilead-prod
```

### Rollback

```bash
# Rollback to previous version
kubectl rollout undo deployment/digilead-backend -n digilead-prod

# Rollback to specific revision
kubectl rollout undo deployment/digilead-backend --to-revision=2 -n digilead-prod
```

## Troubleshooting

### Pods Not Starting

```bash
# Check pod events
kubectl describe pod <pod-name> -n digilead-prod

# Check logs
kubectl logs <pod-name> -n digilead-prod

# Common issues:
# - Image pull errors: Check image name and registry credentials
# - CrashLoopBackOff: Check application logs
# - Pending: Check resource availability
```

### Service Not Accessible

```bash
# Check service
kubectl get svc -n digilead-prod
kubectl describe svc digilead-backend-service -n digilead-prod

# Check endpoints
kubectl get endpoints -n digilead-prod

# Test service internally
kubectl run -it --rm debug --image=busybox --restart=Never -n digilead-prod -- sh
wget -O- http://digilead-backend-service:5000/health
```

### Ingress Not Working

```bash
# Check ingress controller
kubectl get pods -n ingress-nginx

# Check ingress
kubectl describe ingress digilead-ingress -n digilead-prod

# Check cert-manager (if using)
kubectl get certificates -n digilead-prod
kubectl describe certificate digilead-frontend-tls -n digilead-prod
```

### High Resource Usage

```bash
# Check resource usage
kubectl top pods -n digilead-prod
kubectl top nodes

# Check resource limits
kubectl describe pod <pod-name> -n digilead-prod | grep -A 5 Limits
```

## Security

### Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-network-policy
  namespace: digilead-prod
spec:
  podSelector:
    matchLabels:
      app: digilead-backend
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: digilead-frontend
    ports:
    - protocol: TCP
      port: 5000
```

### Pod Security

```yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 1001
  fsGroup: 1001
  capabilities:
    drop:
    - ALL
  readOnlyRootFilesystem: true
```

### Secrets Management

```bash
# Rotate secrets
kubectl create secret generic digilead-secrets-new \
  --from-literal=jwt-secret="new-secret" \
  --namespace=digilead-prod

# Update deployment to use new secret
kubectl set env deployment/digilead-backend \
  --from=secret/digilead-secrets-new \
  -n digilead-prod

# Delete old secret
kubectl delete secret digilead-secrets -n digilead-prod
```

## Backup & Recovery

### Backup

```bash
# Backup all manifests
kubectl get all -n digilead-prod -o yaml > backup.yaml

# Backup secrets
kubectl get secrets -n digilead-prod -o yaml > secrets-backup.yaml

# Backup configmaps
kubectl get configmaps -n digilead-prod -o yaml > configmaps-backup.yaml
```

### Recovery

```bash
# Restore from backup
kubectl apply -f backup.yaml
kubectl apply -f secrets-backup.yaml
kubectl apply -f configmaps-backup.yaml
```

## Cost Optimization

### Resource Right-Sizing

```bash
# Monitor actual usage
kubectl top pods -n digilead-prod --containers

# Adjust requests/limits based on actual usage
# Update deployment files with optimized values
```

### Cluster Autoscaler

```bash
# Enable cluster autoscaler (cloud-specific)
# AWS EKS example:
kubectl apply -f https://raw.githubusercontent.com/kubernetes/autoscaler/master/cluster-autoscaler/cloudprovider/aws/examples/cluster-autoscaler-autodiscover.yaml
```

## Best Practices

1. **Use Namespaces:** Separate environments
2. **Resource Limits:** Always set requests and limits
3. **Health Checks:** Configure liveness and readiness probes
4. **Rolling Updates:** Use rolling update strategy
5. **Auto Scaling:** Enable HPA for production
6. **Monitoring:** Use Prometheus and Grafana
7. **Logging:** Centralized logging with ELK or Loki
8. **Security:** Network policies and pod security
9. **Backups:** Regular backups of manifests and data
10. **Documentation:** Keep this README updated

## Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [NGINX Ingress Controller](https://kubernetes.github.io/ingress-nginx/)
- [cert-manager](https://cert-manager.io/docs/)
- [Horizontal Pod Autoscaler](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)

## Support

For issues or questions:
1. Check pod logs and events
2. Review Kubernetes documentation
3. Consult cluster administrator
4. Contact DevOps team

---

**Note:** These manifests are production-ready but not currently deployed. They demonstrate Kubernetes expertise for portfolio purposes.
