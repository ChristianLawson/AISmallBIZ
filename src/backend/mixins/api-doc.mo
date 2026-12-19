mixin () {
  public query func getApiDoc() : async Text {
    "# Backend API\n" #
    "\n" #
    "This canister is the backend of a New York City small business guidance site. It serves published guides, community contributions with admin moderation, business profiles, a cloud and carrier outage tracker, NYC business courses, and a verified topic newsletter. Query methods are fast and read-only. Update methods change state and take longer.\n" #
    "\n" #
    "## Authentication and identity\n" #
    "\n" #
    "- Callers authenticate with Internet Identity. The principal a method sees is the caller principal derived by Internet Identity for this app.\n" #
    "- The anonymous principal is a valid caller. It can use every method marked public below and is treated as role `guest`.\n" #
    "- The frontend pins an Internet Identity derivation origin, published at `/.well-known/ii-derivation-origin` when available. An agent that already holds the user's Internet Identity authorization must derive the principal against that origin (for example `icp identity link web <name> --app <host>`). A principal derived against any other origin is a different principal than the one the website registered. Such a delegation acts with the full authority of the user in this app until it expires, so treat it as sensitive.\n" #
    "- Registration prerequisite: roles are stored per principal. Before any role-guarded call, a signed-in caller must call `_initializeAccessControl()` once. The first non-anonymous caller to ever initialize becomes `admin`. Every later caller becomes `user`. Calling it again is harmless, and the anonymous principal is ignored. The website makes this call only when a person signs in through its own frontend, so a principal that never signed in there is unregistered, even if it belongs to the site owner.\n" #
    "- An unregistered non-anonymous caller to any role-guarded method (and to `getCallerUserRole` or `isCallerAdmin`) traps with `User is not registered`. An anonymous caller to a method that needs `user` traps with that method's own message (`Unauthorized`, `Unauthorized: Login required`, or `Unauthorized: Admin only`).\n" #
    "\n" #
    "## Roles and authorization methods\n" #
    "\n" #
    "`UserRole` is the variant `#admin | #user | #guest`. An `admin` also satisfies every `user` requirement. Authorization failures are traps (rejects), not Result values.\n" #
    "\n" #
    "- `_initializeAccessControl() : ()` (update). Registers the caller as described above.\n" #
    "- `getCallerUserRole() : UserRole` (query). Returns `#guest` for anonymous, the stored role for registered callers, otherwise traps `User is not registered`.\n" #
    "- `isCallerAdmin() : Bool` (query). Same registration trap for unregistered callers.\n" #
    "- `assignCallerUserRole(user : Principal, role : UserRole) : ()` (update). Admin only. Traps `Unauthorized: Only admins can assign user roles`.\n" #
    "\n" #
    "### Contribution author approval\n" #
    "\n" #
    "- `isCallerApproved() : Bool` (query). True for admins and for principals whose status is `#approved`. Unregistered non-anonymous callers trap with `User is not registered`.\n" #
    "- `requestApproval() : ()` (update). Records the caller as `#pending` only when no status exists, so repeating it is safe.\n" #
    "- `setApproval(user : Principal, status : ApprovalStatus) : ()` (update). Admin only. `ApprovalStatus` is `#approved | #rejected | #pending`. Safe to repeat.\n" #
    "- `listApprovals() : [UserApprovalInfo]` (query). Admin only. Each item is `{ principal; status }`.\n" #
    "\n" #
    "## Business profiles\n" #
    "\n" #
    "One profile per caller principal.\n" #
    "\n" #
    "- `getBusinessProfile() : ?BusinessProfile` (query). Requires role `user`. Returns null when none is saved. A profile saved without a tier is returned with `subscriptionTier = ?#free`.\n" #
    "- `saveBusinessProfile(profile : BusinessProfile) : ()` (update). Requires role `user`. Replaces the caller's whole profile. Safe to retry with the same input.\n" #
    "\n" #
    "`BusinessProfile` fields: `businessName : Text`, `industryType : #deli | #salon | #retail | #restaurant | #consulting | #poolHall | #newBusiness | #onlineServices | #other`, `location : Text`, `teamSize : #solo | #small | #medium`, `goals : [#googleMaps | #socialAds | #businessPlanning]`, `name : ?Text`, `email : ?Text`, `signupDate : ?Int` (nanoseconds since the Unix epoch, UTC), `subscriptionTier : ?(#free | #paid)`. The subscription tier is whatever the client sends; this canister does not verify payment.\n" #
    "\n" #
    "## Guides\n" #
    "\n" #
    "`Topic` is `#googleMaps | #socialAds | #businessPlanning | #branding | #techUpgrades`. `Guide` has `id : Nat`, `title`, `topic`, `content` (Markdown text), `authorName`, `authorType : #admin | #community`, `businessTypeTags : [Text]`, `publishedAt : ?Int` (nanoseconds since the Unix epoch), `isPublished : Bool`, `readTimeMinutes : Nat`, `excerpt`, and `recommendedNext : [Nat]` (guide ids). `GuideInput` is the same minus `id`, `authorType`, `publishedAt` and `isPublished`. Sample guides are seeded on first install.\n" #
    "\n" #
    "Public:\n" #
    "\n" #
    "- `listGuides(filter : { topic : ?Topic; businessTypeTag : ?Text; keyword : ?Text }) : [Guide]` (query). Published guides only. All present filters must match. The keyword is a case-insensitive substring match on title and excerpt. Pass nulls for no filtering.\n" #
    "- `getGuide(id : Nat) : ?Guide` (query). Null for unknown or unpublished guides.\n" #
    "- `getFeaturedGuides() : [Guide]` (query).\n" #
    "\n" #
    "Signed in:\n" #
    "\n" #
    "- `getPersonalizedRecommendations() : [Guide]` (query). Requires role `user`. Empty when the caller has no saved business profile.\n" #
    "\n" #
    "Admin only (trap `Unauthorized: Admin only`):\n" #
    "\n" #
    "- `createGuide(input : GuideInput) : Guide` (update). Not idempotent: each call creates a new guide with a new id.\n" #
    "- `updateGuide(id : Nat, input : GuideInput) : Bool` (update). True when the guide existed. Safe to retry.\n" #
    "- `deleteGuide(id : Nat) : Bool` (update). True when something was removed. A retry returns false.\n" #
    "- `setGuidePublished(id : Nat, published : Bool) : Bool` (update). Safe to retry.\n" #
    "- `getAdminStats() : { totalPublished : Nat; pendingContributions : Nat; recentGuides : [Guide] }` (query).\n" #
    "\n" #
    "## Contributions\n" #
    "\n" #
    "A contribution is a community article awaiting moderation. `Contribution` has `id`, `authorPrincipal`, `authorName`, `title`, `topic`, `content`, `businessContext`, `status : #pending | #approved | #rejected`, `submittedAt : Int` (nanoseconds since the Unix epoch), `reviewedAt : ?Int`, `rejectionReason : ?Text`. `ContributionInput` has `authorName`, `title`, `topic`, `content`, `businessContext`.\n" #
    "\n" #
    "- `submitContribution(input : ContributionInput) : Contribution` (update). Requires role `user`; traps `Unauthorized: Login required`. Not idempotent: each call creates a new pending contribution, so do not blindly retry after a timeout.\n" #
    "- `getMyContributions() : [Contribution]` (query). Requires role `user`. Only the caller's own items.\n" #
    "- `listPendingContributions() : [Contribution]` (query). Admin only.\n" #
    "- `approveContribution(id : Nat) : Bool` (update). Admin only. On success it also creates and publishes a community guide from the contribution and returns true. It returns false for an unknown or already reviewed contribution, so a retry after success does not duplicate the guide.\n" #
    "- `rejectContribution(id : Nat, reason : ?Text) : Bool` (update). Admin only.\n" #
    "\n" #
    "## Outage tracker\n" #
    "\n" #
    "`OutageRecord` has `id : Nat`, `date : Text` (`YYYY-MM-DD`), `provider`, `regionScope`, `durationHours : Float`, `incidentType`, `nycImpactDescription`. Historical records are seeded on first install.\n" #
    "\n" #
    "- `listOutages(filter : { provider : ?Text; startDate : ?Text; endDate : ?Text; incidentType : ?Text }) : [OutageRecord]` (query, public). Provider and incident type are exact matches. `startDate` and `endDate` are inclusive and compared as `YYYY-MM-DD` text.\n" #
    "- `getProviderStats() : [ProviderStats]` (query, public). Each item has `provider`, `totalOutages`, `averageDurationHours`, `mostCommonIncidentType`.\n" #
    "- `getProviderHealthStatus() : [ProviderHealthStatus]` (query, public). Returns the cached result of the most recent poll without making an outcall. It can be empty right after a canister start until the first poll finishes.\n" #
    "- `fetchProviderHealthStatus() : [ProviderHealthStatus]` (update, public). Polls provider status pages with HTTPS outcalls and refreshes the cache. It is slow (seconds) and a backend timer already runs it every 5 minutes, so frontends should poll `getProviderHealthStatus` and not call this on every page view. Each item has `provider`, `statusUrl`, `isHealthy : ?Bool`, `lastCheckedAt : ?Text`, `errorMessage : ?Text`; a null `isHealthy` means the status could not be determined. Repeating it is safe.\n" #
    "\n" #
    "## NYC courses\n" #
    "\n" #
    "Courses come from NYC Open Data. A backend timer refreshes them on Friday at 4 pm and then every 7 days. `Course` has `id`, `title`, `description`, `startDate : Text`, `endDate : Text`, `borough`, `location`, `language`, `registrationUrl`, `contactPhone`, `courseType`, `category`, `isExpired : Bool`, `isNew : Bool`, and the `Int` timestamps `addedAt`, `fetchedAt`, `expiresAt` (nanoseconds since the Unix epoch).\n" #
    "\n" #
    "- `getCourses() : [Course]` (query, public). Everything stored.\n" #
    "- `getUpcomingCourses() : [Course]` (query, public). Courses whose `expiresAt` is in the future.\n" #
    "- `getExpiredCourses() : [Course]` (query, public). Courses that expired within the last two weeks.\n" #
    "- `getLastUpdated() : Int` (query, public). Nanoseconds since the Unix epoch of the last fetch attempt, 0 before the first fetch.\n" #
    "- `fetchCourses() : ()` (update, public). Fetches and parses the open data feed with an HTTPS outcall. It is slow and can fail if the feed is unreachable. Repeating is safe but costs an outcall each time.\n" #
    "- `transform(input) : TransformationOutput` (query). HTTP outcall response normalizer used by the platform. Not for application use.\n" #
    "\n" #
    "## Newsletter\n" #
    "\n" #
    "Topics (including `weekly` and `monthly`) each have a `Nat` id. Subscriptions are per email address and topic. Nobody receives a newsletter until the address is verified through the emailed link.\n" #
    "\n" #
    "- `subscribeToNewsletter(firstName : Text, email : Text, frequency : #weekly | #monthly | #both) : ()` (update, public). Adds the email to the matching topics, stores the first name, and sends a verification email. Repeating the call re-sends the verification email, so do not auto-retry. It traps with `Failed to send verification email: ...` when sending fails; the subscription is recorded before the email is attempted.\n" #
    "- `listNewsletterTopics() : [Topic]` (query, public). Each topic has `id` and `name`.\n" #
    "- `getNewsletterContent(topicId : Nat) : ?NewsletterContent` (query). Admin only. Returns `{ subject; htmlBody }` or null.\n" #
    "- `setNewsletterContent(topicId : Nat, subject : Text, htmlBody : Text) : ()` (update). Admin only. Replaces the content for that topic. Safe to retry.\n" #
    "- `addNewsletterTopic(name : Text) : Nat` (update). Admin only. Not idempotent; returns the new topic id.\n" #
    "- `renameNewsletterTopic(topicId : Nat, newName : Text) : ()` (update). Admin only. Traps `Failed to rename newsletter topic` for an unknown topic.\n" #
    "- `removeNewsletterTopic(topicId : Nat) : ()` (update). Admin only. Also removes the topic's saved content and unsubscribe tokens.\n" #
    "- `listNewsletterSubscribers(topicId : Nat) : [(Text, Bool)]` (query). Admin only. Pairs of email and verified flag. Empty for an unknown topic.\n" #
    "- `sendWeeklyNewsletter() : ()` and `sendMonthlyNewsletter() : ()` (update). Backend timers also run them (every 7 and 30 days). They send the saved content to verified subscribers of that topic, so each call sends real emails and must not be retried casually. They trap with `No newsletter content set for topic: <name>` when no content was set and with `Failed to send newsletter: ...` when sending fails. The source has no caller check on these two methods, so treat them as sensitive.\n" #
    "- `_caffeineEmailConfirmVerification(token : Text) : { #ok : Text; #err : Text }` and `_caffeineEmailUnsubscribe(token : Text) : { #ok : { topic : ?Text }; #err : Text }` (update). Called by the links in platform emails with single-use tokens from those emails. Tokens are secrets. `_caffeineEmailUnsubscribeFromTopic` is a further platform method for topic unsubscribe and takes the platform's own argument record.\n" #
    "\n" #
    "## Data Intelligence (OQL)\n" #
    "\n" #
    "`schema()` and `execute(...)` come from the OQL package and expose the entities `outage`, `newsletterTopic` and `newsletterSubscription` for read-only queries. All three are restricted to canister controllers; other callers are refused. Call `schema()` first for the exact fields, then pass a JSON query to `execute`.\n" #
    "\n" #
    "## Units and encodings\n" #
    "\n" #
    "- Timestamps typed `Int` are nanoseconds since 1970-01-01 UTC. Divide by 1,000,000 for JavaScript milliseconds. Candid `Int` and `Nat` arrive as `bigint` in JavaScript.\n" #
    "- Outage and course dates typed `Text` are plain strings such as `2026-05-07`, not timestamps.\n" #
    "- Optional values (`?T`) are `[]` or `[value]` in the JavaScript Candid mapping. Variants are single-key objects such as `{ weekly: null }`.\n" #
    "- `durationHours` is a 64-bit `Float` in hours. Ids are `Nat`.\n" #
    "\n" #
    "## Lifecycle, polling and errors\n" #
    "\n" #
    "- Data persists across canister upgrades. Sample guides and historical outages are seeded once on first install.\n" #
    "- Timers (provider health every 5 minutes, course fetch weekly, newsletters every 7 and 30 days) are re-created on every canister start. Failures inside timers are swallowed and retried at the next interval.\n" #
    "- Query results can be stale between timer runs. Polling `getProviderHealthStatus` every few minutes is enough; there is no push channel.\n" #
    "- Failures are canister traps (rejects) with the messages quoted above, not typed errors. An update call that timed out may still have succeeded, so for non-idempotent methods (`createGuide`, `submitContribution`, `addNewsletterTopic`, `subscribeToNewsletter`, newsletter sends) check state before retrying.\n"
  };
};
