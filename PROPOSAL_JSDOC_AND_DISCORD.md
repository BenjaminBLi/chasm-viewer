# JSDoc Documentation & Discord Integration Proposal

**Status:** ⚠️ Proposed for review  
**Target PR:** Add comprehensive JSDoc annotations to all code files  
**Goal:** Zero-cost hosting, static site with Discord bot integration via GitHub PRs

---

## Motivation

### 1. Why This Project Exists
- **Goal:** D&D campaign management tool for one DM with multiple simultaneous quests
- **Hosting Strategy:** Static site (GitHub Pages) to avoid hosting costs
- **User Access:** Other players/DMs can use the same site via a shared link
- **Maintenance:** Non-technical users should be able to update quest data easily

### 2. Why Discord Integration?
Discord is the natural home for D&D campaigns, so integration provides:
- Quick updates from multiple party members without DM logging in
- Automatic synchronization between Discord and site via PR workflow
- Real-time status tracking without manual data entry

---

## Problem Statement

Current state has:
- ✅ Clean, lightweight Svelte + JSON architecture
- ⚠️ Missing JSDoc annotations for all utilities
- ⚠️ No documented integration plan

**Why JSDoc?**  
Svelte's reactive system infers types at runtime. JSDoc provides:
- IDE autocomplete in VSCode/Neovim
- Documentation for non-Svelte developers (especially Discord bot builders)
- Minimal boilerplate compared to TypeScript

---

## Solution Design

### Architecture Pattern: Static + Webhook Updates

```mermaid
graph LR
A[Discord Bot] -->|Write JSON| B[GitHub Webhooks]
B -->|Create PR on static/*.json| C[GitHub Auto-Merge]
C -->|Trigger npm run build| D[GitHub Pages Update]
D -->|Serve Site| E[Users Access]
```

**Key Properties:**
- **No backend/server required** - Still zero-cost hosting
- **PR automation** - GitHub Actions merges JSON edits automatically
- **File-first updates** - Bot writes JSON files, not API endpoints

---

## Discord Command Specifications

### `/quest update [id] -severity [1-5]`
```bash
# Example: /quest update 1 -severity 3
# Discord bot writes to static/data.json:
{
  "id": "1",
  "current_stage": 3,
  "max_stage": 5,
  ...
}
```

### `/faction list [filter]`
```bash
# Example: /faction list The Empire
# Returns JSON array of faction quests
[{"faction": "The Empire", "planet": "Tessero", ...}, ...]
```

### `/status`
```bash
# Shows overall progress per faction and per quest
{
  "total_querists": 12,
  "completed_querists": 4,
  "faction_breakdown": {
    "The Empire": 3/5 completed,
    "The Barbs": 1/5 completed
  }
}
```

### `/create-quest [title] [faction] -severity [1-5]`
```bash
# Example: /create-quest "Infiltrate Citadel" The Empire -severe
# Bot adds new entry to static/data.json (with unique id)
```

---

## Implementation Plan

### Phase 1: JSDoc Documentation PR (Immediate)

**Scope:** Add comprehensive JSDoc to all source files  
**Files to update:**

| File | Files to Annotate |
|------|-------------------|
| `src/lib/quest.js` | `SEVERITIES`, `DEFAULT_MAX_STAGE`, `factionOf()`, `severityLabel()`, `assignedTo()`, `stageOf()`, `sortQuests()` |
| `src/lib/text.js` | `normalize()`, `matchesQuery()`, `plural()`, `toInt()` |
| `src/routes/+page.svelte` | All `$state`, `$derived`, functions, and event handlers |
| `src/lib/StageProgress.svelte` | Props definition and derived logic |
| `src/lib/Modal.svelte` | Props and close/open lifecycle |
| `src/routes/enhancements/+page.svelte` | `parse()` function, all component props |

**JSDoc Template Example:**

```javascript
/**
 * Get quest progress for stage bar. `max_stage` is optional fallback to 5.
 * @param {Record<string, any>} item - Quest data object
 * @returns {{ current: number; max: number; complete: boolean; tiles: Array }}
 */
export function stageOf(item) {
  const max = Math.max(0, toInt(item.max_stage, DEFAULT_MAX_STAGE));
  const current = Math.min(max, Math.max(0, toInt(item.current_stage, 0)));
  return {
    current,
    max,
    complete: max > 0 && current >= max,
    tiles: Array.from({ length: max }, (_, i) => ({ 
      key: i + 1, 
      active: i + 1 <= current 
    }))
  };
}
```

---

### Phase 2: Discord Bot Commands (Post-Documentation)

**Steps:**

1. **Add `.github/workflows/merge-pr.yml`** - Auto-merge PRs that touch `static/*.json`
   ```yaml
   name: Auto-Merge Quest Updates
   on: pull_request
   # Only merge if changing JSON files
   steps:
     - uses: actions/checkout@v4
       with: { fetch-depth: 0 }
   
     - name: Check JSON syntax
       run: |
         node -e "const fs = require('fs'); 
                 const data = JSON.parse(fs.readFileSync('static/data.json'));"
   ```

2. **Create `src/lib/discord.js`** with webhook helpers
   - No dependencies, pure Node.js fetch API
   - Webhook URL from environment variable (DISCORD_WEBHOOK_URL)

3. **Add `.vscode/settings.json` & `.gitattributes`**
   - Show JSON files in editor for easy PR editing

---

## Files to Edit (Before Testing)

```bash
/home/lime/stuff/chasm-viewer/src/
```

| File | Lines to Annotate | Estimated Lines |
|------|-------------------|-----------------|
| quest.js | 18-69 | ~52 |
| text.js | 11-47 | ~37 |
| StageProgress.svelte | 1-71 | ~68 |
| Modal.svelte | 1-20 | ~18 |
| enhancements/+page.svelte | 1-191 | ~181 |

**Total:** ~4 branches of code with ~50+ lines each = ~350 annotations needed

---

## JSDoc Patterns to Standardize

### Type Annotations (Svelte-native)

```javascript
// Instead of: const data = jsonResource('data.json')
// Use JSDoc:
/** @type {Array<Record<string, any>>} */
let items = [];
```

### Svelte State Declarations

```javascript
// Pattern for $state
const query = $state('');  // string | undefined

// Pattern for $derived
let factionQuests = $derived.by(() => {
  // returns filtered/sorted quests
});
```

---

## Testing Checklist

Before merging, verify:
- [ ] All utility functions have @param and @returns docs
- [ ] Svelte components have `$state` and `@type` annotations
- [ ] Discord commands documented in `/docs/discord_commands.md` (optional)
- [ ] GitHub Actions workflow created to auto-merge JSON PRs

---

## Alternative: TypeScript Migration

If JSDoc becomes limiting, migration steps:

```bash
# Add TypeScript without breaking changes
npm install -D typescript @types/node

# Update tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "strict": true,
    "skipLibCheck": true,
    "jsx": "preserve"
  }
}

# Replace JSDoc with TS types (example)
// src/lib/quest.js
const SEVERITIES: readonly string[] = [
  'Trivial', 'Minor', 'Moderate', 'Serious', 'Severe', 'Critical'
];
```

**Decision:** ✅ Keep JSDoc for now. Minimal effort, Svelte-native approach.

---

## Discord Bot Deployment Checklist

After PRs merge and site is ready:

1. **Create webhook URL in Discord Developer Portal**
2. **Set environment variable**: `DISCORD_WEBHOOK_URL`
3. **Deploy bot via npm script or GitHub Action**
4. **Test commands in staging environment first**
5. **Add error logging to console logs (no backend required)**

---

## Success Criteria

- ✅ JSDoc annotations complete on all source files
- ✅ IDE autocomplete works for developers editing JSON/queries
- ✅ Discord bot can update quests without code changes
- ✅ Zero-cost hosting maintained via static site pattern
