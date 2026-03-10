import { connectDb } from "../config/db.js";
import { User } from "../models/User.js";
import { Issue } from "../models/Issue.js";
import { IssueMedia } from "../models/IssueMedia.js";
import { IssueVote } from "../models/IssueVote.js";
import { IssueStatusHistory } from "../models/IssueStatusHistory.js";
import { IssueDispute } from "../models/IssueDispute.js";
import { ROLES } from "../constants/enums.js";
import { CAPTURE_MODE, ISSUE_PRIORITY, ISSUE_STATUS, MEDIA_KIND, VOTE_TYPE } from "../constants/enums.js";

const DEMO_PASSWORD = "password123";

const DEMO_USERS = [
  { name: "Citizen Demo", email: "citizen@civiclink.app", role: ROLES.CITIZEN },
  { name: "Staff Demo", email: "staff@civiclink.app", role: ROLES.STAFF },
  { name: "Admin Demo", email: "admin@civiclink.app", role: ROLES.ADMIN },
  { name: "Citizen Asha", email: "asha@civiclink.app", role: ROLES.CITIZEN },
  { name: "Citizen Rohit", email: "rohit@civiclink.app", role: ROLES.CITIZEN },
  { name: "Citizen Meera", email: "meera@civiclink.app", role: ROLES.CITIZEN }
];

const hashFromSeed = (seed) => `${seed.toString(16).padStart(64, "0")}`;

const makeStorage = (key) => ({
  provider: "local",
  key,
  url: `/uploads/${key}`,
  mimeType: "image/jpeg",
  sizeBytes: 245760
});

const baseCaptureMeta = {
  captureMode: CAPTURE_MODE.LIVE_CAMERA,
  serverReceivedAt: new Date(),
  serverVerifiedAt: new Date()
};

const ensureUser = async ({ name, email, role }) => {
  const existing = await User.findOne({ email });
  if (existing) return existing;

  const passwordHash = await User.hashPassword(DEMO_PASSWORD);

  return User.create({
    name,
    email,
    role,
    passwordHash,
    isActive: true
  });
};

const ensureMedia = async ({ userId, key, index }) => {
  const existing = await IssueMedia.findOne({ "storage.key": key });
  if (existing) return existing;

  return IssueMedia.create({
    uploadedBy: userId,
    kind: MEDIA_KIND.ISSUE_PHOTO,
    storage: makeStorage(key),
    hashSha256: hashFromSeed(index),
    captureMeta: {
      ...baseCaptureMeta,
      latitude: 28.6139 + index * 0.001,
      longitude: 77.209 + index * 0.001,
      accuracyM: 9,
      timeSkewMs: 1200
    },
    watermark: {
      isEmbedded: true,
      watermarkText: `CivicLink Demo #${index}`,
      processedUrl: `/uploads/processed-${key}`,
      processedKey: `processed-${key}`
    }
  });
};

const ensureIssue = async (issueSeed) => {
  const existing = await Issue.findOne({ title: issueSeed.title, category: issueSeed.category });
  if (existing) return existing;

  return Issue.create(issueSeed);
};

const ensureVote = async ({ issueId, userId, voteType }) => {
  const existing = await IssueVote.findOne({ issueId, userId, voteType });
  if (existing) return;

  await IssueVote.create({ issueId, userId, voteType });
};

const ensureStatusHistory = async ({ issueId, toStatus, changedBy, fromStatus = null, note }) => {
  const existing = await IssueStatusHistory.findOne({ issueId, toStatus, note });
  if (existing) return;

  await IssueStatusHistory.create({
    issueId,
    fromStatus,
    toStatus,
    changedBy,
    note
  });
};

const ensureDispute = async ({ issueId, raisedBy, reason }) => {
  const existing = await IssueDispute.findOne({ issueId, reason });
  if (existing) return existing;

  return IssueDispute.create({
    issueId,
    raisedBy,
    reason,
    status: "open"
  });
};

const recomputeIssueCounters = async (issueId) => {
  const [upvotesCount, verificationsCount] = await Promise.all([
    IssueVote.countDocuments({ issueId, voteType: VOTE_TYPE.UPVOTE }),
    IssueVote.countDocuments({ issueId, voteType: VOTE_TYPE.VERIFY })
  ]);

  await Issue.findByIdAndUpdate(issueId, { upvotesCount, verificationsCount });
};

const seedUsers = async () => {
  const users = {};
  for (const user of DEMO_USERS) {
    const created = await ensureUser(user);
    users[user.email] = created;
  }
  return users;
};

const seedIssues = async (users) => {
  const citizenDemo = users["citizen@civiclink.app"];
  const citizenAsha = users["asha@civiclink.app"];
  const citizenRohit = users["rohit@civiclink.app"];
  const citizenMeera = users["meera@civiclink.app"];
  const staffDemo = users["staff@civiclink.app"];

  const media1 = await ensureMedia({ userId: citizenDemo._id, key: "demo-pothole-1.jpg", index: 1 });
  const media2 = await ensureMedia({ userId: citizenAsha._id, key: "demo-garbage-2.jpg", index: 2 });
  const media3 = await ensureMedia({ userId: citizenRohit._id, key: "demo-streetlight-3.jpg", index: 3 });
  const media4 = await ensureMedia({ userId: citizenMeera._id, key: "demo-drainage-4.jpg", index: 4 });
  const media5 = await ensureMedia({ userId: citizenDemo._id, key: "demo-roadmarking-5.jpg", index: 5 });

  const issueIssued = await ensureIssue({
    reporterId: citizenDemo._id,
    title: "Large pothole near Sector 9 bus stop",
    description: "Deep pothole causing traffic slowdown and two-wheeler risk.",
    category: "Roads",
    department: "Public Works",
    priority: ISSUE_PRIORITY.HIGH,
    status: ISSUE_STATUS.ISSUED,
    location: { type: "Point", coordinates: [77.214, 28.619] },
    locationAccuracyM: 8,
    primaryMediaId: media1._id
  });

  const issueVerified = await ensureIssue({
    reporterId: citizenAsha._id,
    title: "Overflowing garbage bins near market gate",
    description: "Garbage not collected for three days and spilling onto road.",
    category: "Sanitation",
    department: "Municipal Sanitation",
    priority: ISSUE_PRIORITY.MEDIUM,
    status: ISSUE_STATUS.VERIFIED,
    location: { type: "Point", coordinates: [77.221, 28.614] },
    locationAccuracyM: 10,
    primaryMediaId: media2._id,
    verifiedAt: new Date()
  });

  const issueInProgress = await ensureIssue({
    reporterId: citizenRohit._id,
    title: "Streetlight not working on Ring Road",
    description: "Entire stretch is dark after 8 PM, safety concern for commuters.",
    category: "Electricity",
    department: "Power Department",
    priority: ISSUE_PRIORITY.HIGH,
    status: ISSUE_STATUS.IN_PROGRESS,
    location: { type: "Point", coordinates: [77.227, 28.611] },
    locationAccuracyM: 7,
    primaryMediaId: media3._id,
    currentAssigneeId: staffDemo._id,
    authorityFeedback: "Field team dispatched and repair is ongoing."
  });

  const issueResolved = await ensureIssue({
    reporterId: citizenMeera._id,
    title: "Drainage blockage causing water logging",
    description: "Water accumulates after light rain and blocks lane access.",
    category: "Drainage",
    department: "Water & Sewerage",
    priority: ISSUE_PRIORITY.CRITICAL,
    status: ISSUE_STATUS.RESOLVED,
    location: { type: "Point", coordinates: [77.232, 28.608] },
    locationAccuracyM: 11,
    primaryMediaId: media4._id,
    currentAssigneeId: staffDemo._id,
    authorityFeedback: "Blockage cleared and drain mesh replaced.",
    resolvedAt: new Date()
  });

  const issueDisputed = await ensureIssue({
    reporterId: citizenDemo._id,
    title: "Faded zebra crossing near primary school",
    description: "Road markings are barely visible during school hours.",
    category: "Road Safety",
    department: "Traffic & Roads",
    priority: ISSUE_PRIORITY.MEDIUM,
    status: ISSUE_STATUS.DISPUTED,
    location: { type: "Point", coordinates: [77.218, 28.605] },
    locationAccuracyM: 6,
    primaryMediaId: media5._id,
    currentAssigneeId: staffDemo._id
  });

  await ensureVote({ issueId: issueVerified._id, userId: citizenDemo._id, voteType: VOTE_TYPE.UPVOTE });
  await ensureVote({ issueId: issueVerified._id, userId: citizenRohit._id, voteType: VOTE_TYPE.VERIFY });
  await ensureVote({ issueId: issueInProgress._id, userId: citizenAsha._id, voteType: VOTE_TYPE.UPVOTE });
  await ensureVote({ issueId: issueDisputed._id, userId: citizenMeera._id, voteType: VOTE_TYPE.UPVOTE });

  await ensureStatusHistory({
    issueId: issueIssued._id,
    fromStatus: null,
    toStatus: ISSUE_STATUS.ISSUED,
    changedBy: citizenDemo._id,
    note: "Issue reported"
  });

  await ensureStatusHistory({
    issueId: issueVerified._id,
    fromStatus: null,
    toStatus: ISSUE_STATUS.ISSUED,
    changedBy: citizenAsha._id,
    note: "Issue reported"
  });
  await ensureStatusHistory({
    issueId: issueVerified._id,
    fromStatus: ISSUE_STATUS.ISSUED,
    toStatus: ISSUE_STATUS.VERIFIED,
    changedBy: citizenRohit._id,
    note: "Verified by community"
  });

  await ensureStatusHistory({
    issueId: issueInProgress._id,
    fromStatus: null,
    toStatus: ISSUE_STATUS.ISSUED,
    changedBy: citizenRohit._id,
    note: "Issue reported"
  });
  await ensureStatusHistory({
    issueId: issueInProgress._id,
    fromStatus: ISSUE_STATUS.ISSUED,
    toStatus: ISSUE_STATUS.IN_PROGRESS,
    changedBy: staffDemo._id,
    note: "Assigned to electrical maintenance team"
  });

  await ensureStatusHistory({
    issueId: issueResolved._id,
    fromStatus: null,
    toStatus: ISSUE_STATUS.ISSUED,
    changedBy: citizenMeera._id,
    note: "Issue reported"
  });
  await ensureStatusHistory({
    issueId: issueResolved._id,
    fromStatus: ISSUE_STATUS.ISSUED,
    toStatus: ISSUE_STATUS.IN_PROGRESS,
    changedBy: staffDemo._id,
    note: "Drain cleaning team scheduled"
  });
  await ensureStatusHistory({
    issueId: issueResolved._id,
    fromStatus: ISSUE_STATUS.IN_PROGRESS,
    toStatus: ISSUE_STATUS.RESOLVED,
    changedBy: staffDemo._id,
    note: "Drainage restored and lane reopened"
  });

  await ensureStatusHistory({
    issueId: issueDisputed._id,
    fromStatus: null,
    toStatus: ISSUE_STATUS.ISSUED,
    changedBy: citizenDemo._id,
    note: "Issue reported"
  });
  await ensureStatusHistory({
    issueId: issueDisputed._id,
    fromStatus: ISSUE_STATUS.ISSUED,
    toStatus: ISSUE_STATUS.DISPUTED,
    changedBy: citizenDemo._id,
    note: "Citizen dispute raised"
  });

  await ensureDispute({
    issueId: issueDisputed._id,
    raisedBy: citizenDemo._id,
    reason: "Marked resolved earlier but road markings are still not visible."
  });

  await Promise.all([
    recomputeIssueCounters(issueIssued._id),
    recomputeIssueCounters(issueVerified._id),
    recomputeIssueCounters(issueInProgress._id),
    recomputeIssueCounters(issueResolved._id),
    recomputeIssueCounters(issueDisputed._id)
  ]);
};

const seed = async () => {
  await connectDb();

  const users = await seedUsers();
  await seedIssues(users);

  const [userCount, issueCount, mediaCount, voteCount, disputeCount] = await Promise.all([
    User.countDocuments({}),
    Issue.countDocuments({}),
    IssueMedia.countDocuments({}),
    IssueVote.countDocuments({}),
    IssueDispute.countDocuments({})
  ]);

  console.log("Seed completed.");
  console.log(
    JSON.stringify(
      {
        demoLoginPassword: DEMO_PASSWORD,
        counts: {
          users: userCount,
          issues: issueCount,
          media: mediaCount,
          votes: voteCount,
          disputes: disputeCount
        },
        demoUsers: DEMO_USERS.map((u) => ({ email: u.email, role: u.role }))
      },
      null,
      2
    )
  );

  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed", err);
  process.exit(1);
});
