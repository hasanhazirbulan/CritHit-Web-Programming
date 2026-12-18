# CritHit Web Programming

## Project retrospective

**Problem.** Game review workflows need coherent backend boundaries.

**Engineering decision & trade-off.** Separate Express routes for auth, games, reviews and users.

**What changed / evidence.** Backend defines route groups and health endpoint; deployment and usage not established. See [project source](server/index.js).

**What I would do differently today.** Test review ownership and auth, validate inputs, and make CORS configuration environment-specific.

