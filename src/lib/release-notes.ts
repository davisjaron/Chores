export type ReleaseNote = {
  version: string; // semantic version, e.g. 0.2.0 (matches the git tag v0.2.0)
  date: string; // yyyy-MM-dd
  title: string;
  type: "fix" | "feature" | "improvement";
  items: string[];
};

// Newest first. Add new entries at the top and bump "version" in package.json
// to match the newest entry (new features: minor bump, fixes only: patch bump).
export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: "0.3.0",
    date: "2026-12-14",
    title: "Kids can request deposits",
    type: "feature",
    items: [
      "Kids can now tap \"Request a Deposit\" on the Account page to ask for cash or points, with an amount and a reason.",
      "Parents see pending requests in a Deposit Requests card on the Dashboard and can approve or deny them. Approving adds the cash or points to the kid's account.",
      "Kids can withdraw (delete) a request while it is still pending.",
      "Approved requests are removed once approved; the deposit shows up in the account's transaction history. Denied requests stay listed on the Account page.",
    ],
  },
  {
    version: "0.2.0",
    date: "2026-10-29",
    title: "Fixed app not loading after a server restart",
    type: "fix",
    items: [
      "Fixed an issue where the Chores web interface would not open after the server restarted, even though the server was reachable.",
      "Server container images are now stored on persistent disk instead of temporary memory, so the app starts back up on its own after a reboot.",
      "No data was lost; all chores, children, rewards and settings were preserved.",
    ],
  },
  {
    version: "0.2.0",
    date: "2026-10-29",
    title: "Release Notes and a tidier Settings page",
    type: "feature",
    items: [
      "Added this Release Notes page (Settings → Release Notes), with a version number for every release.",
      "Change Password and Reset All Data are now collapsible, matching the other Settings sections.",
      "Leaderboard daily, weekly, monthly and yearly periods now follow your configured timezone.",
    ],
  },
  {
    version: "0.1.1",
    date: "2026-09-09",
    title: "Mobile navigation improvements",
    type: "improvement",
    items: ["Improved mobile navigation sizing and layout for better usability."],
  },
  {
    version: "0.1.0",
    date: "2026-09-02",
    title: "Backup & Recovery",
    type: "feature",
    items: [
      "Added built-in automated backups to S3-compatible storage, with restore support (Settings → Backup & Recovery).",
    ],
  },
  {
    version: "0.1.0",
    date: "2026-09-02",
    title: "Initial release",
    type: "feature",
    items: ["Chores family chore & reward tracker."],
  },
];
