import type { Access } from 'payload'

// Drafts with autosave: edits save as a draft every few seconds while you work,
// so closing the tab loses nothing. Publish makes them live.
export const drafts = {
  drafts: { autosave: { interval: 3000 } },
  maxPerDoc: 25,
}

// Visitors only ever see published content; signed-in editors also see drafts.
export const publishedOrEditor: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }
