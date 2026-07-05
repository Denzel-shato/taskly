// lib/mock/team-directory.ts
//
// Placeholder for whatever your real team/members directory turns out to
// be (an agencyMembers collection, most likely). Kept in sync with the
// names already used in client-mock-data.ts's assignedTeam so mock data
// looks consistent across the page.

export interface TeamMember {
  uid: string;
  name: string;
  avatarUrl?: string;
}

export const MOCK_TEAM_DIRECTORY: TeamMember[] = [
  { uid: "u1", name: "Priya Sharma" },
  { uid: "u2", name: "Tom Reyes" },
  { uid: "u3", name: "Sam Patel" },
  { uid: "u9", name: "Jordan Lee" },
];
