# Portail Web des Normes Internationales

Projet de Fin d'Études (PFE 5IIR 2025-2026). C'est une plateforme web de consultation et de gestion de normes internationales (ISO, IEC, EN). Elle propose un catalogue public, des abonnements payants, le téléchargement des PDF selon l'abonnement et un back-office d'administration complet.

| Couche | Technologies |
|---|---|
| **Frontend** | React 18 · TypeScript · Vite 6 · Tailwind CSS 4 · shadcn/ui (Radix) · MUI · React Router 7 · Axios · Recharts |
| **Backend** | Spring Boot 4.0.5 · Java 17 · Spring Security + JWT (JJWT) · Spring Data JPA · Flyway · MapStruct · Lombok · Apache POI · Springdoc OpenAPI |
| **Base de données** | PostgreSQL 15 |
| **DevOps** | Docker / Docker Compose · Nginx · Jenkins · SonarQube · JaCoCo · JMeter |
| **Tests** | JUnit 5 · Mockito · MockMvc · Testcontainers · ArchUnit |

---

## 1. Structure du dépôt

```
portail web/
├── README.md                          ← ce fichier
├── docker-compose.yml                 ← orchestration : postgres + backend + frontend + pgAdmin (build local)
├── docker-compose.hub.yml             ← même stack à partir des images Docker Hub
│
├── portail-web-backend/               ← API REST Spring Boot
│   ├── src/main/java/.../backend/     ← code source (voir §3)
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── db/migration/              ← scripts Flyway V1 → V6
│   ├── src/test/java/.../backend/
│   │   ├── junit_test/                ← tests unitaires des services
│   │   ├── mockmvc_test/              ← tests des contrôleurs (MockMvc)
│   │   └── testcontainers_test/       ← test des migrations sur un vrai PostgreSQL
│   ├── Dockerfile
│   ├── Jenkinsfile                    ← pipeline CI/CD
│   ├── load-test.jmx                  ← scénario de charge JMeter
│   ├── pom.xml
│   └── README.md                      ← documentation détaillée de l'API
│
├── Web Portal Design for Standards/   ← application React (portail public + back-office)
│   ├── src/
│   │   ├── main.tsx                   ← point d'entrée
│   │   ├── app/                       ← portail public (voir §4)
│   │   ├── admin/                     ← back-office /gestion (voir §4)
│   │   ├── styles/                    ← Tailwind, thème, polices
│   │   └── utils/jwt.ts
│   ├── swagger.json                   ← spécification OpenAPI utilisée pour générer le client
│   ├── vite.config.ts                 ← proxy /api → http://localhost:8080
│   ├── nginx.conf                     ← configuration Nginx de production
│   ├── Dockerfile
│   └── .env.example
│
└── data d analyse/                    ← résultats des tests de charge JMeter (captures + CSV)
```

---

## 2. Architecture générale

```
┌────────────────────────┐     HTTP / JSON + JWT     ┌────────────────────────┐      JDBC      ┌──────────────┐
│  Frontend React (Vite) │ ───────────────────────▶ │  Backend Spring Boot   │ ─────────────▶ │ PostgreSQL 15│
│  servi par Nginx :80   │ ◀─────────────────────── │  API REST :8080        │                │  (Flyway)    │
└────────────────────────┘                           └───────────┬────────────┘                └──────────────┘
                                                                 │
                                                                 ▼
                                                     storage/normes/ (fichiers PDF)
```

- **Authentification sans état (stateless)** : le login renvoie un `accessToken` (15 min) et un `refreshToken` (14 jours), signés en HS256. Les mots de passe sont hachés avec BCrypt.
- **Rôles** : `USER` (abonné) et `ADMIN`. Les règles sont posées avec `@PreAuthorize` sur les contrôleurs.
- **Contrôle d'accès aux PDF** : `AbonnementGuard` vérifie que l'abonnement est actif et décompte les consultations restantes. Il lève `SubscriptionRequiredException` ou `ConsultationLimitExceededException`.

---

## 3. Backend (`portail-web-backend`)

### Organisation des packages

Racine : `src/main/java/portail/web/backend/exemple/portail/web/backend/`

| Package | Rôle | Classes principales |
|---|---|---|
| `auth/` | Inscription, connexion, profil | `AuthController`, DTO `AuthRequest`/`AuthResponse`/`RegisterRequest` |
| `user/` | Utilisateurs et Spring Security | `User`, `UserService`, `UserDetailsServiceImpl` |
| `security/` | JWT et configuration de la sécurité | `SecurityConfig`, `JwtService`, `JwtAuthenticationFilter` |
| `controller/` | Endpoints du cœur métier | `NormeController`, `LookupController`, `AdminUserController`, `UserController` |
| `service/` | Logique métier des normes | `NormeService`, `NormeExcelImportService`, `LookupService`, `UserAdminService` |
| `service/support/` | Utilitaires internes | `NormePdfStorage`, `NormeRelationResolver`, `LookupCatalog` |
| `entity/` | Entités JPA | `Norme` + 10 référentiels (`Statut`, `DocumentType`, `NormeCollection`, `IndustrialBranch`, `ProductFamily`, `SubFamily`, `Filter1`, `IcsLevel1/2/3`) qui héritent de `AbstractLookupEntity` |
| `abonnement/` | Plans et abonnements SaaS | `PlanAbonnement`, `Abonnement`, `AbonnementService`, `AbonnementGuard` |
| `paiement/` | Paiements | `Paiement`, `PaiementService`, `PaiementController` |
| `consultation/` | Historique des consultations | `Consultation`, `ConsultationService` |
| `exception/` | Gestion centralisée des erreurs | `GlobalExceptionHandler`, `ResourceNotFoundException`, `BadRequestException`… |
| `config/` | Configuration | `OpenApiConfig`, `AdminUserInitializer` (crée l'administrateur au démarrage) |
| `mapper/`, `dto/`, `repository/`, `common/` | MapStruct, objets de transfert, Spring Data, `BaseTimestampEntity` | |

Chaque package suit l'architecture en couches **Controller → Service → Repository → Entity**. Le test `ArchitectureTest` (ArchUnit) vérifie que ces dépendances sont respectées.

### Endpoints REST

| Préfixe | Accès | Description |
|---|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Public / authentifié | Authentification |
| `POST /api/auth/refresh` | Public (refresh token) | Body `{"refreshToken": "..."}` → nouveaux `accessToken` + `refreshToken` |
| `/api/normes` (GET, GET `/{id}`) | Public | Catalogue paginé et filtré (`search`, `reference`, `statutId`, `icsLevel1Id`…) |
| `/api/normes` (POST, PUT, DELETE) | ADMIN | CRUD des normes |
| `POST /api/normes/{id}/pdf` · `GET /api/normes/{id}/pdf` | ADMIN · USER abonné | Envoi et téléchargement du PDF |
| `POST /api/normes/import/excel` | ADMIN | Import en masse depuis un fichier `.xlsx` (`onDuplicate=SKIP|UPDATE`) |
| `/api/lookups/{type}` | Lecture publique / écriture ADMIN | CRUD générique des référentiels |
| `POST /api/lookups/import/excel` · `POST /api/lookups/{type}/import/excel` | ADMIN | Import Excel des compléments de norme : un onglet par type (`STATUT`, `ICS_LEVEL1`…), ou un seul type. Colonnes `code`, `name`, `description`, `parentCode` |
| `/api/admin/plans` | Lecture publique / écriture ADMIN | Plans d'abonnement |
| `/api/admin/abonnements` | ADMIN | Gestion des abonnements |
| `GET /api/abonnements/me`, `GET /api/abonnements/me/consultations` | USER | Abonnement actif et historique |
| `/api/admin/paiements` | ADMIN | Paiements (dont `/abonnement/{abonnementId}`) |
| `/api/admin/users`, `/api/users` | ADMIN / USER | Gestion des utilisateurs |

Swagger UI : `http://localhost:8080/swagger-ui.html` (en local) ou `http://localhost:8081/swagger-ui.html` (avec Docker).
Le détail des champs, du format Excel et des réponses se trouve dans [`portail-web-backend/README.md`](portail-web-backend/README.md).

### Migrations Flyway (`db/migration`)

| Version | Contenu |
|---|---|
| V1 | Schéma initial (utilisateurs…) |
| V2 | Catégories et standards |
| V3 | Table `normes` et 10 tables de référentiels |
| V4 | Champs PDF des normes |
| V5 | Tables d'abonnement : plans, abonnements, paiements, consultations |
| V6 | Suppression des tables orphelines |

Hibernate fonctionne en mode `ddl-auto=validate` : le schéma est géré uniquement par Flyway.

---

## 4. Frontend (`Web Portal Design for Standards`)

### Organisation

```
src/
├── app/                         ← PORTAIL PUBLIC
│   ├── routes.tsx               ← toutes les routes (React Router 7)
│   ├── auth.ts                  ← gestion de la session et du token
│   ├── api/                     ← catalogue.ts, abonnements.ts
│   ├── pages/                   ← HomePage, StandardsPage, StandardDetailPage, CategoriesPage,
│   │                              PricingPage, PlansPage, LoginPage, RegisterPage, AccountPage,
│   │                              MonAbonnementPage, MesConsultationsPage, NotFoundPage…
│   └── components/              ← Header, Footer, HeroSection, StatisticsSection…
│       └── ui/                  ← ~45 composants shadcn/ui (button, dialog, table, chart…)
│
└── admin/                       ← BACK-OFFICE (/gestion)
    ├── AdminShell.tsx, components/   ← DashboardLayout, Sidebar, Navbar, ProtectedRoute, ExcelImportModal
    ├── auth/AuthProvider.tsx
    ├── api/                     ← axios.ts, refreshToken.ts, normes.ts, lookups.ts, plans.ts,
    │   │                          abonnements.ts, paiements.ts, users.ts
    │   └── generated/           ← client généré depuis swagger.json (npm run generate-api)
    └── pages/                   ← DashboardStats, NormesList/Form/Show, ComplementDeNorme*,
                                   UsersList/Form, PlansList, AbonnementsList/Form, PaiementsList
```

### Routes principales

| Route | Page | Accès |
|---|---|---|
| `/` | Accueil | Public |
| `/standards`, `/catalogue`, `/standard/:id` | Catalogue et détail d'une norme | Public |
| `/categories`, `/categories/:branchId` | Navigation par branche industrielle | Public |
| `/abonnements`, `/plans` | Offres et tarifs | Public |
| `/login`, `/register` | Authentification | Public |
| `/mon-abonnement`, `/mes-consultations`, `/compte` | Espace abonné | Connecté |
| `/gestion/dashboard` | Statistiques | ADMIN |
| `/gestion/normes[/new|/:id|/:id/show]` | CRUD des normes et import Excel | ADMIN |
| `/gestion/complement-de-norme/:type` | Référentiels (statut, ICS, familles…) | ADMIN |
| `/gestion/utilisateurs`, `/gestion/plans`, `/gestion/abonnements`, `/gestion/paiements` | Administration | ADMIN |

Les anciennes routes `/admin/*` et `/lookups/*` redirigent vers `/gestion`.

---

## 5. Démarrage

### Option A : Docker Compose (tout le projet)

```bash
docker compose up -d --build
```

| Service | URL |
|---|---|
| Frontend (Nginx) | http://localhost |
| Backend API | http://localhost:8081 |
| Swagger UI | http://localhost:8081/swagger-ui.html |
| pgAdmin | http://localhost:5050 |
| PostgreSQL | localhost:5432 (base `portail_web_db`) |

Un compte administrateur est créé automatiquement au démarrage (`APP_ADMIN_SEED_ENABLED=true`). Ses identifiants sont définis dans `docker-compose.yml`.

> ⚠️ Les identifiants et le `JWT_SECRET` de `docker-compose.yml` servent uniquement au développement. Changez-les avant tout déploiement.

### Option A bis : images Docker Hub (sans build)

Les images sont publiées sur Docker Hub : `anwarbanner/portail:backend` et `anwarbanner/portail:frontend` (versions figées : `backend-1.0`, `frontend-1.0`).

```bash
docker compose -f docker-compose.hub.yml up -d                    # dernières images
PORTAIL_TAG=1.0 docker compose -f docker-compose.hub.yml up -d    # version 1.0
docker compose -f docker-compose.hub.yml --profile tools up -d    # + pgAdmin
```

Les ports, mots de passe et `JWT_SECRET` peuvent être surchargés par des variables d'environnement ou un fichier `.env` (voir l'en-tête de `docker-compose.hub.yml`).

### Option B : développement local

**Prérequis :** Java 17, Node.js 18 ou plus, PostgreSQL 15 avec une base `portail_web_db`.

```bash
# Backend (port 8080)
cd portail-web-backend
./mvnw spring-boot:run

# Frontend (port 5173, proxy /api → localhost:8080)
cd "Web Portal Design for Standards"
npm install
npm run dev
```

Pour régénérer le client API après une modification du backend : `npm run generate-api`.

### Variables d'environnement du backend

| Variable | Défaut | Description |
|---|---|---|
| `SPRING_DATASOURCE_URL` / `_USERNAME` / `_PASSWORD` | localhost:5432 | Connexion à PostgreSQL |
| `JWT_SECRET` | (aucun) | Clé HS256, au moins 32 caractères |
| `JWT_ACCESS_TOKEN_EXPIRATION_MS` | 900000 (15 min) | Durée de vie de l'access token |
| `JWT_REFRESH_TOKEN_EXPIRATION_MS` | 1209600000 (14 j) | Durée de vie du refresh token |
| `APP_CORS_ALLOWED_ORIGINS` | http://localhost:5173 | Origines CORS autorisées |
| `APP_ADMIN_SEED_ENABLED` / `_USERNAME` / `_PASSWORD` | false | Création de l'administrateur au démarrage |
| `APP_STORAGE_NORME_PDF_DIR` | storage/normes | Dossier de stockage des PDF |

---

## 6. Tests

```bash
cd portail-web-backend
./mvnw test            # Docker est nécessaire pour le test Testcontainers
```

| Dossier | Type | Exemples |
|---|---|---|
| `junit_test/` | Tests unitaires (Mockito) | `NormeServiceTest`, `AbonnementGuardTest`, `JwtServiceTest`, `NormeExcelImportServiceTest` |
| `mockmvc_test/` | Tests des contrôleurs et de la sécurité | `AuthControllerMvcTest`, `NormeControllerMvcTest`, `PaiementControllerMvcTest` |
| `testcontainers_test/` | Intégration | `FlywayMigrationTest` (migrations sur un vrai PostgreSQL) |
| `ArchitectureTest` | ArchUnit | Respect des couches |

---

## 7. CI/CD et performance

Le pipeline Jenkins (`portail-web-backend/Jenkinsfile`) enchaîne les étapes **Build → Tests → Code Coverage (JaCoCo) → SonarQube Analysis → Load Test (JMeter)**.

- Scénario de charge : `portail-web-backend/load-test.jmx` (login et consultation des normes).
- Résultats (500 utilisateurs, graphes de temps de réponse, arbres de résultats) : dossier `data d analyse/`.
- Le backend est réglé pour la charge : Tomcat jusqu'à 400 threads, pool HikariCP de 20 connexions.

---

## 8. Auteur

**Anwar Laklaty**, PFE 5IIR 2025-2026.
