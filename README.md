How I built this
Pagination: I skipped using skip() because it's a performance killer on big datasets. Instead, I used Cursor-based pagination. It basically uses the createdAt timestamp as a bookmark to find the next batch, keeping it fast even at 1M+ rows.

Isolation: To keep data separate, every query is locked to a tenantId. I also added a Compound Index on tenantId and createdAt so the database doesn't have to scan the whole collection.

Frontend: Used Intersection Observer for the infinite scroll because it's much smoother than listening to scroll events.

Optimistic UI: When you add an activity, it shows up instantly. If the API fails, I have a rollback function that removes it from the list so the UI stays in sync with the DB.

Answers to Questions
Task 2: Why is skip() slow?
Because MongoDB has to read every single document from the start just to get to your offset. For 500k records, it reads 500k docs then throws them away. Using a cursor query is much better because it jumps right to the timestamp using the index.

Task 5: How to scale to 50M activities?

Sharding: Use tenantId as the shard key to spread the load across servers.

Hot Tenants: If one client is huge, move them to their own dedicated hardware so they don't lag the others.

Retention: Use TTL indexes to auto-delete old data (e.g., older than 3 months) to save space.

SSE: I'd use Server-Sent Events for real-time. It's way easier to scale than WebSockets for one-way feeds.

Task 6: The React Hook Bug
The bug is an infinite loop. fetch updates activities, and since activities is a dependency, it triggers the fetch again forever.

Impact: Crashes the browser and hammers the API.

Fix: Remove activities from the dependency array. Only run it on mount or when the page/cursor changes.

Setup
npm install

Add your MONGODB_URI to .env.local

Whitelist your IP in MongoDB Atlas (Network Access).

npm run dev
