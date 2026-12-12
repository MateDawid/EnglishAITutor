# Architecture

This document describes a target design for an application.
It establishes domain and service boundaries; implementation choices not specified here are settled during development and recorded in ADRs when appropriate.

## 1. Design requirements

### Functional requirements

- Users can register, authenticate, retrieve their own profile, and update permitted profile fields.
- Authenticated users can create, retrieve, update, and delete resources owned by their account.
- Users can browse shared catalog resources, filter and sort them, and paginate results.
- The application can send notifications when a relevant resource or account event occurs.
- Long-running operations may be executed asynchronously and reported through notifications or task status.
- Authorized operators can manage shared catalog resources and review audit information.

### Non-functional requirements

- Security: Protect accounts and private data from unauthorized access and protect browser requests against common cross-origin and session attacks.
- Privacy and data handling: Minimize personal data collection, document external data sharing, and apply defined retention and deletion rules.
- Reliability and availability: Surface dependency failures clearly and keep core workflows dependable.
- Performance: Keep interactive workflows responsive as users and stored resources grow.
- Accessibility: Support keyboard, screen-reader, and responsive usage for core journeys.
- Observability and operations: Provide logs, metrics, traces, and alerts without exposing credentials or sensitive content.
- Scale and capacity: Support growth without assuming a fixed deployment size.
- Delivery quality: Use automated tests, dependency checks, and security checks to catch regressions.

Specific service-level targets and implementation mechanisms are intentionally left open for development and may be recorded in ADRs when decided.

## 2. Data model

### Users (`users`)

| Column | Database type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `email` | VARCHAR(320) | NOT NULL, UNIQUE |
| `password_hash` | VARCHAR(255) | NOT NULL |
| `status` | ENUM | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |

Each account has one identity record. Authentication-specific fields remain server-managed.

### Catalog items (`catalog_items`)

| Column | Database type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `name` | VARCHAR(200) | NOT NULL |
| `description` | TEXT | NULL |
| `status` | ENUM | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |

Catalog items are shared resources and are not owned by individual users.
Creation and status changes may be restricted to authorized operators.

### Accounts (`account_records`)

| Column | Database type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `user_id` | UUID | NOT NULL, FK → `users.id` |
| `catalog_item_id` | UUID | NOT NULL, FK → `catalog_items.id` |
| `state` | ENUM | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |
| `updated_at` | TIMESTAMPTZ | NOT NULL |

The composite relationship is unique on `(user_id, catalog_item_id)` when the application permits at most one account record per user and catalog item.

### Notifications (`notifications`)

| Column | Database type | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `user_id` | UUID | NOT NULL, FK → `users.id` |
| `kind` | ENUM | NOT NULL |
| `title` | VARCHAR(200) | NOT NULL |
| `body` | TEXT | NOT NULL |
| `read_at` | TIMESTAMPTZ | NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |

Notifications belong to one user. Reading or deleting a notification does not affect the source event.

### Relationships

The diagram shows the relationships between the domain models.

```mermaid
erDiagram
    USERS ||--o{ ACCOUNT_RECORDS : owns
    CATALOG_ITEMS ||--o{ ACCOUNT_RECORDS : referenced_by
    USERS ||--o{ NOTIFICATIONS : receives

    USERS {
        UUID id PK
        VARCHAR_320 email UK
        VARCHAR_255 password_hash
        enum status
        TIMESTAMPTZ created_at
    }
    CATALOG_ITEMS {
        UUID id PK
        VARCHAR_200 name
        TEXT description "nullable"
        enum status
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }
    ACCOUNT_RECORDS {
        UUID id PK
        UUID user_id FK
        UUID catalog_item_id FK
        enum state
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }
    NOTIFICATIONS {
        UUID id PK
        UUID user_id FK
        enum kind
        VARCHAR_200 title
        TEXT body
        TIMESTAMPTZ read_at "nullable"
        TIMESTAMPTZ created_at
    }
```

## 3. API design

HTTP paths are relative to the API base URL.
Examples illustrate expected contracts; fields not relevant to the example are omitted.
Authenticated endpoints require a valid credential, and each user may access only resources they own unless they have an authorized operator role.

### Healthcheck

| Endpoint | Goal | Example request | Example response |
|---|---|---|---|
| `GET /healthcheck` | Check application availability and required dependencies. | `GET /healthcheck` | `200 {"status":"healthy"}` or `503 {"status":"unhealthy","dependency":"database"}` |

### Authentication

| Endpoint | Goal | Example request | Example response |
|---|---|---|---|
| `POST /auth/register` | Create an account. | JSON `{"email":"user@example.com","password":"<password>"}` | `201 {"id":"<uuid>","email":"user@example.com"}` |
| `POST /auth/login` | Authenticate an account. | JSON `{"email":"user@example.com","password":"<password>"}` | `200 {"id":"<uuid>","email":"user@example.com"}` |
| `POST /auth/logout` | End the authenticated session. | `POST /auth/logout` | `204` with no response body |
| `GET /auth/me` | Retrieve the authenticated user's profile. | `GET /auth/me` | `200 {"id":"<uuid>","email":"user@example.com","status":"active"}` |

The authentication mechanism and session lifetime are significant implementation decisions.
When browser sessions are used, state-changing requests should include the chosen CSRF protection, trusted-origin rules should be documented, and cookies should use appropriate security attributes.

### Catalog

| Endpoint | Goal | Example request | Example response |
|---|---|---|---|
| `GET /catalog-items` | Browse, filter, sort, and paginate shared catalog items. | `GET /catalog-items?status=active&page=1&page_size=20` | `200 {"items":[{"id":"<uuid>","name":"Example item","status":"active"}],"total":1,"page":1,"page_size":20}` |
| `POST /catalog-items` | Create a shared catalog item when authorized. | JSON `{"name":"Example item","description":"Example description"}` | `201 {"id":"<uuid>","name":"Example item","status":"active"}` |
| `PATCH /catalog-items/{item_id}` | Update a shared catalog item when authorized. | JSON `{"status":"inactive"}` | `200 {"id":"<uuid>","name":"Example item","status":"inactive"}` |

Operator authorization rules and validation details should be decided during implementation.

### Account records

| Endpoint | Goal | Example request | Example response |
|---|---|---|---|
| `GET /account-records` | List resources associated with the authenticated user. | `GET /account-records?page=1&page_size=20` | `200 {"items":[{"id":"<uuid>","catalog_item_id":"<uuid>","state":"active"}],"total":1,"page":1,"page_size":20}` |
| `POST /account-records` | Associate a catalog item with the authenticated user. | JSON `{"catalog_item_id":"<uuid>","state":"active"}` | `201 {"id":"<uuid>","catalog_item_id":"<uuid>","state":"active"}` |
| `PATCH /account-records/{record_id}` | Update an owned account record. | JSON `{"state":"completed"}` | `200 {"id":"<uuid>","catalog_item_id":"<uuid>","state":"completed"}` |
| `DELETE /account-records/{record_id}` | Remove or close an owned account record. | `DELETE /account-records/<record_id>` | `204` with no response body |

The API should apply ownership checks before reads and mutations.

### Notifications

| Endpoint | Goal | Example request | Example response |
|---|---|---|---|
| `GET /notifications` | List notifications for the authenticated user. | `GET /notifications?page=1&page_size=20` | `200 {"items":[{"id":"<uuid>","title":"Resource updated","read_at":null}],"total":1,"page":1,"page_size":20}` |
| `POST /notifications/{notification_id}/read` | Mark an owned notification as read. | `POST /notifications/<notification_id>/read` | `200 {"id":"<uuid>","read_at":"2026-10-24T08:35:00Z"}` |
| `POST /account-records/{record_id}/process` | Queue an asynchronous operation for an owned account record. | `POST /account-records/<record_id>/process` | `202 {"task_id":"<uuid>","status":"queued"}` |
| `GET /tasks/{task_id}` | Retrieve the status and optional result of an asynchronous operation. | `GET /tasks/<task_id>` | `200 {"task_id":"<uuid>","status":"completed","result":{"state":"completed"}}` |

Exact validation limits, error codes, pagination defaults, and asynchronous delivery behavior are settled during implementation and recorded in ADRs when significant.
Asynchronous operations return quickly after enqueueing a Celery task.
Celery uses Redis as the task broker; task status and short-lived task results may also be stored in Redis.
Retries, result retention, idempotency keys, and whether Redis is used for application caching remain implementation decisions and require confirmation in an ADR when significant.

## 4. High-level system architecture

```mermaid
flowchart TD
    User[User]

    subgraph Client["Client"]
        Browser[Web application]
    end

    subgraph Platform["Platform boundaries: deployment-specific"]
        Ingress[HTTPS ingress]
        Config[Configuration and secrets]
        Telemetry[Logs, metrics, and traces]
    end

    subgraph App["Application tier"]
        Auth[Authentication service]
        Catalog[Catalog service]
        Accounts[Account records service]
        Notifications[Notifications service]
        Health[Healthcheck service]
    end

    subgraph Integration["External integrations"]
        Provider[External service provider]
    end

    subgraph Async["Asynchronous tier"]
        Redis[(Redis broker and cache)]
        Worker[Celery workers]
    end

    subgraph DB["Data tier"]
        Users[(users)]
        CatalogRows[(catalog_items)]
        AccountRows[(account_records)]
        NotificationRows[(notifications)]
    end

    User -->|uses| Browser
    Browser -->|HTTPS| Ingress
    Ingress -->|routes requests| App
    App -.->|reads deployment configuration| Config
    App -.->|emits operational telemetry| Telemetry
    Auth -->|read/write account data| Users
    Catalog -->|read/write catalog data| CatalogRows
    Accounts -->|read/write account records| AccountRows
    Notifications -->|read/write notifications| NotificationRows
    App -.->|optional integration calls| Provider
    App -->|enqueue tasks| Redis
    Redis -->|deliver tasks| Worker
    Worker -->|read/write application data| DB
    Worker -->|publish task state| Redis
    Worker -->|create notifications| NotificationRows
    Health -->|check required dependencies| DB
```

The platform boxes mark deployment boundaries without selecting products or a hosting topology.
External integrations should be included only when confirmed requirements need them.
Redis is an example message broker and cache tier; Celery workers execute asynchronous operations outside the request-response path.

### HTTPS request flow

```mermaid
sequenceDiagram
    actor User
    participant Browser as Web application
    participant Ingress as HTTPS ingress
    participant API as HTTP API
    participant Security as Authentication and request security
    participant Service as Feature service
    participant DB as Primary data store

    User->>Browser: Submit or view a resource
    Browser->>Ingress: HTTPS request
    Ingress->>API: Route request
    API->>Security: Apply authentication and authorization checks
    Security-->>API: Request allowed
    API->>Service: Execute requested operation
    Service->>DB: Read or update application data
    DB-->>Service: Query result
    Service-->>API: Response data
    API-->>Ingress: Response
    Ingress-->>Browser: HTTPS response
```

### External service flow

```mermaid
sequenceDiagram
    actor User
    participant Browser as Web application
    participant API as HTTP API
    participant Service as Feature service
    participant Provider as External service provider

    User->>Browser: Trigger an operation
    Browser->>API: Submit request
    API->>Service: Validate and authorize operation
    Service->>Provider: Send confirmed request data
    Provider-->>Service: Return result or error
    Service-->>API: Normalize result
    API-->>Browser: Return response
```

### Celery task flow

```mermaid
sequenceDiagram
    actor User
    participant Browser as Web application
    participant API as HTTP API
    participant Redis as Redis broker and task state
    participant Worker as Celery worker
    participant DB as Primary data store
    participant Notifications as Notifications service

    User->>Browser: Start an asynchronous operation
    Browser->>API: POST resource operation
    API->>API: Authenticate, authorize, and validate request
    API->>Redis: Enqueue Celery task with resource and user context
    Redis-->>API: Task queued
    API-->>Browser: 202 Accepted with task ID
    Redis->>Worker: Deliver task
    Worker->>DB: Load required application state
    DB-->>Worker: Application state
    Worker->>Worker: Execute operation and handle retry policy
    Worker->>DB: Persist task outcome
    Worker->>Redis: Store task status and result
    Worker->>Notifications: Create a completion or failure notification
    Notifications->>DB: Persist notification
    User->>Browser: Poll task status or refresh notifications
    Browser->>API: GET task or notification
    API->>Redis: Read task status when available
    Redis-->>API: Status and result
    API-->>Browser: Task status or notification
```
