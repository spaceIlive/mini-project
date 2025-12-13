[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/e5u8SWkd)
# CAS3135 (Cloud Computing) Mini Project

Near the end of the semester, we are planning to do a small project involving automated tests, build, deployment of a web application onto a remote Kubernetes cluster, using a CI/CD pipeline implemented on GitHub Actions. The resources will be created (and possibly later deleted) by Terraform IaC.

Our web app. has already been implemented in the template repository. When run, the application will look like:

![](sample.png)
 
It includes a frontend implemented with Vite (+ React) and a backend based on Express. The backend uses a MongoDB for storing and retrieving data.

In the final phase of your project, you will connect the application to a MongoDB shared by all our participants. Video clips shared by participants can be viewed in a list, and you can also register a video clip by pasting a Youtube URL and submit the form (by clicking the "Add" button). Note that our app checks whether the URL given corresponds to a valid Youtube link format. (Otherwise it is rejected).

## 프로젝트 개요

이 프로젝트는 YouTube URL을 공유하고 관리하는 웹 애플리케이션의 CI/CD 파이프라인을 구축한 것입니다. GitHub Actions를 사용하여 자동화된 테스트, 빌드, 배포 프로세스를 구현했으며, Terraform을 통해 Kubernetes 클러스터에 인프라를 배포합니다.

## 애플리케이션 구조

- **Frontend**: Vite + React로 구현된 SPA (Single Page Application)
- **Backend**: Express.js 기반 API 서버
- **Database**: MongoDB (공유 데이터베이스 사용)
- **Container**: Docker를 사용한 컨테이너화
- **Orchestration**: Kubernetes 클러스터

## CI/CD 파이프라인 구조

이 프로젝트는 4단계의 워크플로우로 구성되어 있습니다:

1. **Vidshare App Unit Tests** - 단위 테스트 및 기본 검증
2. **Vidshare App CI Pipeline** - Docker 이미지 빌드 및 ECR 푸시
3. **Vidshare App CD Pipeline** - Terraform을 통한 Kubernetes 배포
4. **Vidshare App Destroy Pipeline** - 리소스 해제 (수동 실행)

각 워크플로우는 이전 단계가 성공적으로 완료되어야 다음 단계로 진행됩니다.

## 단계별 상세 설명

### 1단계: Vidshare App Unit Tests 

**트리거 조건:**
- `main` 브랜치에 push 또는 pull request
- 수동 실행 (workflow_dispatch)

**작업 내용:**
- **backend_tests Job**: 백엔드 단위 테스트 실행
  - Node.js 22.x 환경 설정
  - 의존성 설치 (`npm install`)
  - Jest를 사용한 단위 테스트 실행 (`npm test`)
- **frontend_tests Job**: 프론트엔드 기본 헬스체크
  - Node.js 22.x 환경 설정
  - 의존성 설치 (`npm install`)
  - 개발 서버 실행 후 `GET /` 요청으로 응답 확인

**실행 방식**: 두 테스트는 병렬로 실행되어 전체 테스트 시간을 단축합니다.

**목적**: 코드 변경사항이 기본 기능을 정상적으로 동작하는지 확인

### 2단계: Vidshare App CI Pipeline

**트리거 조건:**
- "Vidshare App Unit Tests" 워크플로우가 성공적으로 완료된 후
- 수동 실행 (workflow_dispatch)

**작업 내용:**
- **Docker 이미지 빌드**
  - Backend: `vidshare-be:latest` 이미지 빌드
  - Frontend: React 앱 빌드 후 `vidshare-fe:latest` 이미지 빌드
- **Health Check 검증**
  - MongoDB 컨테이너 실행 (Docker network 사용)
  - Backend 컨테이너 실행 및 MongoDB 연결 테스트
  - Backend: `http://localhost:8000/api/health` 검증
  - Frontend: `http://localhost:9000` 검증
  - 테스트 완료 후 모든 컨테이너 정리
- **AWS ECR에 이미지 푸시**
  - GitHub OIDC를 사용한 AWS 인증
  - 타임스탬프 기반 버전 태그 생성 (`YYYYMMDD-HHMMSS`)
  - ECR 레지스트리에 이미지 푸시
  - 이미지 URI를 Artifact로 저장 (다음 워크플로우에서 사용)

**필수 설정:**
- GitHub Repository Variables:
  - `AWS_REGION`: AWS 리전 (예: `ap-northeast-2`)
  - `ECR_REPOSITORY_BE`: Backend ECR 리포지토리 이름
  - `ECR_REPOSITORY_FE`: Frontend ECR 리포지토리 이름
- GitHub Repository Secrets:
  - `ECR_ACCOUNT_ID`: AWS 계정 ID
- AWS IAM Role:
  - GitHub Actions가 assume할 수 있는 IAM Role (OIDC 연동)

**목적**: 애플리케이션을 컨테이너 이미지로 패키징하고 ECR에 저장

### 3단계: Vidshare App CD Pipeline

**트리거 조건:**
- "Vidshare App CI Pipeline" 워크플로우가 성공적으로 완료된 후
- 수동 실행 (workflow_dispatch)

**작업 내용:**
- **이미지 URI 다운로드**
  - 이전 워크플로우에서 저장한 이미지 URI Artifact 다운로드
  - Terraform 변수로 설정 (`TF_VAR_backend_image`, `TF_VAR_frontend_image`)
- **AWS 인증 설정**
  - GitHub OIDC를 사용한 AWS 인증 (Terraform 백엔드 접근용)
- **Kubernetes 설정**
  - Base64로 인코딩된 kubeconfig를 디코딩하여 저장
  - Terraform 변수로 설정 (`TF_VAR_kubernetes_config_path`)
- **Terraform 환경변수 설정**
  - GitHub Repository Variables와 Secrets에서 환경변수 설정
  - AWS 리전, 백엔드 URL, MongoDB 연결 정보 등
- **Terraform 배포**
  - Terraform 초기화 (`terraform init`)
  - Terraform 적용 (`terraform apply -auto-approve`)

**필수 설정:**
- GitHub Repository Variables:
  - `AWS_REGION`: AWS 리전
  - `BACKEND_URL`: Backend 공개 URL
- GitHub Repository Secrets:
  - `KUBECONFIG_BASE64`: Base64로 인코딩된 kubeconfig 파일
  - `MONGO_HOST`: MongoDB 호스트 주소
  - `MONGO_DATABASE`: MongoDB 데이터베이스 이름
  - `MONGO_USER`: MongoDB 사용자 이름
  - `MONGO_PASSWORD`: MongoDB 비밀번호

**목적**: Terraform을 사용하여 Kubernetes 클러스터에 애플리케이션 배포

**공유 데이터베이스 사용**: MongoDB는 별도의 EC2 인스턴스에서 실행되는 공유 데이터베이스를 사용하며, 모든 참가자의 데이터를 수집합니다.

### 4단계: Vidshare App Destroy Pipeline

**트리거 조건:**
- 수동 실행만 가능 (workflow_dispatch)

**작업 내용:**
- **Terraform 변수 설정**: Dummy 값으로 placeholder 변수 설정
- **Terraform Destroy**: `terraform destroy -auto-approve` 실행하여 모든 Kubernetes 리소스 삭제

**주의사항**: 
- ECR에 푸시된 이미지나 데이터베이스 레코드는 삭제하지 않습니다.
- Namespace를 포함한 모든 Kubernetes 리소스가 삭제됩니다.

**목적**: 애플리케이션 배포에 사용된 리소스를 안전하게 해제

## Terraform 인프라 구성

### 주요 리소스 (총 8개)

1. **Kubernetes Namespace** (`main.tf`)
   - `vidshare` 네임스페이스 생성

2. **ECR 인증 Secret** (`image_pull_secret.tf`)
   - AWS ECR에서 이미지를 가져오기 위한 인증 정보
   - `kubernetes.io/dockerconfigjson` 타입의 Secret 생성

3. **MongoDB Secret** (`mongo_secrets.tf`)
   - MongoDB 연결 정보를 담은 Secret (`backend-secret`)
   - `Opaque` 타입의 Secret 생성
   - MONGO_HOST, MONGO_DATABASE, MONGO_USER, MONGO_PASSWORD 포함

4. **Backend 리소스** (`backend.tf`)
   - ConfigMap: `PORT` 환경변수 설정
   - Deployment: Backend 애플리케이션 배포
     - ECR 이미지 사용
     - ConfigMap과 Secret에서 환경변수 주입
     - Health check 프로브 설정
   - Service: NodePort 타입 (포트 30031)

5. **Frontend 리소스** (`frontend.tf`)
   - Deployment: Frontend 애플리케이션 배포
     - ECR 이미지 사용
     - Backend URL 환경변수 설정
     - Health check 프로브 설정
   - Service: NodePort 타입 (포트 30030)

### Terraform Backend

- **S3 Backend**: Terraform 상태 파일을 S3에 저장
  - Bucket: `cas3135-2025-tfstates`
  - Key: `cas3135-2019147605/final-project`
- **DynamoDB**: 상태 파일 잠금 관리
  - Table: `cas3135-terraform-locks`

## 배포된 애플리케이션 접속

배포가 완료되면 다음 주소로 접속할 수 있습니다:

- **프론트엔드**: `http://2019147605.cas3135.kr:30030`
- **백엔드 API**: `http://2019147605.cas3135.kr:30031/api`

## 사용된 기술 스택

- **CI/CD**: GitHub Actions
- **컨테이너**: Docker
- **컨테이너 레지스트리**: AWS ECR (Elastic Container Registry)
- **인프라 코드**: Terraform
- **오케스트레이션**: Kubernetes (EC2 인스턴스에서 실행)
- **프로그래밍 언어**: Node.js (Backend), React (Frontend)
- **데이터베이스**: MongoDB (공유 인스턴스)
- **인증**: GitHub OIDC, AWS IAM Role


## 참고사항

- Kubernetes 매니페스트 파일(`infra/k8s/`)은 참고용이며, 실제 배포는 Terraform을 통해 수행됩니다.
- 모든 환경변수와 시크릿은 GitHub Repository Settings에서 설정해야 합니다.
- EC2 인스턴스에 Kubernetes 클러스터가 사전에 설정되어 있어야 합니다.
- MongoDB는 별도의 EC2 인스턴스에서 실행되는 공유 데이터베이스를 사용합니다.
