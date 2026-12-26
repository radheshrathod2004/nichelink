# NicheLink — Entity-Relationship (ER) Diagram

Below is the relational schema modeled with **Mongoose references (`ObjectId`)** in MongoDB across all 7 collections.

```mermaid
erDiagram
    SECTOR_PORTAL ||--o{ COMMUNITY : groups
    SECTOR_PORTAL ||--o{ PROJECT : lists
    SECTOR_PORTAL ||--o{ USER : primary_sector
    USER ||--o{ POST : authors
    USER ||--o{ COMMENT : writes
    USER ||--o{ PROJECT : posts
    USER ||--o{ MESSAGE : sends
    USER ||--o{ MESSAGE : receives
    USER }o--o{ COMMUNITY : joins
    USER }o--o{ CONVERSATION : participates_in
    COMMUNITY ||--o{ POST : contains
    COMMUNITY ||--o{ PROJECT : hosts
    COMMUNITY }o--|| USER : created_by
    POST ||--o{ COMMENT : has
    COMMENT ||--o{ COMMENT : replies_to
    CONVERSATION ||--o{ MESSAGE : stores

    SECTOR_PORTAL {
        ObjectId _id PK
        string name UK
        string slug UK
        enum group "Tech & Digital | Creative & Media | Business & Services"
        string tagline
        string description
        string accentColor
        string icon
        string avgRateRange
        enum remoteDemand "Very High | High | Growing"
        string[] highlights
        string[] featuredTools
        number order
    }

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "BCrypt hash"
        enum role "Guest | FreeMember | ProMember | Admin"
        string headline
        string bio
        string location
        string[] skills
        string avatar
        enum subscriptionStatus "free | active | canceled"
        string stripeCustomerId
        string stripeSubscriptionId
        ObjectId[] joinedCommunities FK
        date createdAt
    }

    COMMUNITY {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        string category
        string accentColor
        string icon
        boolean isProOnly
        string[] rules
        ObjectId[] members FK
        ObjectId createdBy FK
        number postCount
        date createdAt
    }

    POST {
        ObjectId _id PK
        string title
        string content "Sanitized HTML"
        string excerpt
        string image
        ObjectId author FK
        ObjectId community FK
        string[] tags
        ObjectId[] likes FK
        number commentCount
        boolean isPinned
        date createdAt
    }

    COMMENT {
        ObjectId _id PK
        string content
        ObjectId author FK
        ObjectId post FK
        ObjectId parentComment FK "nullable (nested replies)"
        ObjectId[] likes FK
        date createdAt
    }

    CONVERSATION {
        ObjectId _id PK
        ObjectId[] participants FK
        ObjectId lastMessage FK
        date updatedAt
    }

    MESSAGE {
        ObjectId _id PK
        ObjectId conversation FK
        ObjectId sender FK
        ObjectId recipient FK
        string text
        date readAt "nullable"
        date createdAt
    }

    PROJECT {
        ObjectId _id PK
        string title
        string description
        string category
        string compensation
        string commitment
        string[] skillsRequired
        ObjectId community FK "nullable"
        ObjectId postedBy FK
        object[] applicants "user + message + appliedAt"
        enum status "open | closed"
        date createdAt
    }
```

## Key Relationship Notes
- **RBAC & Subscription Enforcement:** `User.role` and `User.subscriptionStatus` are checked server-side on every protected write route (`POST /api/posts`, `POST /api/comments`, `POST /api/messages`, `POST /api/projects`, and Pro-only `POST /api/communities/:id/join`).
- **Nested Comments:** `Comment.parentComment` self-references `Comment._id`. The backend builds a recursive tree structure when returning comments for a post.
- **Persistent Messaging:** Each unique pair of users maps to a single `Conversation` document. Every `Message` links back to both `conversation`, `sender`, and `recipient`, allowing fast history pagination and unread badge queries.
- **Cascade Integrity:** Deleting a `Post` removes its `Comment` documents and decrements `Community.postCount`. Deleting a `Community` cleans up its associated `Post` and `Comment` records and pulls the community ID from `User.joinedCommunities`.
