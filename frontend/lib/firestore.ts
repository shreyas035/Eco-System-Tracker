'use client';

import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';
import { addDays, eachDayOfInterval, endOfMonth, format, isSameDay, parseISO, startOfMonth, subDays } from 'date-fns';

import { db } from '@/lib/firebase';
import { calculateCarbonScore } from '@/lib/carbonScore';
import type {
  Badge,
  Challenge,
  DailyLogDocument,
  DailySummary,
  ElectricityLog,
  FoodLog,
  LeaderboardEntry,
  Recommendation,
  TravelLog,
  UserProfile,
  UserStats,
} from '@/types';

const defaultStats: UserStats = {
  totalEmissionKg: 0,
  currentStreak: 0,
  longestStreak: 0,
  totalXP: 0,
  carbonScore: 0,
  carbonSavedKg: 0,
  tipsFollowed: 0,
};

const defaultDailySummary: DailySummary = {
  totalKg: 0,
  travelKg: 0,
  electricityKg: 0,
  foodKg: 0,
  score: 0,
  recommendations: [],
};

export const weeklyChallenges: Challenge[] = [
  {
    id: 'car-free-week',
    title: 'Go car-free for 3 days',
    description: 'Use bus, metro, bike, or walking for at least three days this week.',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    targetCategory: 'travel',
    xpReward: 50,
  },
  {
    id: 'plant-powered',
    title: 'Plant-Based Week',
    description: 'Choose vegetarian or vegan meals during lunch for seven days.',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    targetCategory: 'food',
    xpReward: 50,
  },
];

function userRoot(uid: string) {
  return doc(db, 'users', uid);
}

function logDoc(uid: string, date: string) {
  return doc(db, 'users', uid, 'logs', date);
}

export async function ensureChallengeSeeds() {
  await Promise.all(
    weeklyChallenges.map((challenge) => setDoc(doc(db, 'challenges', challenge.id), challenge, { merge: true }))
  );
}

export async function saveUserProfile(uid: string, profile: UserProfile) {
  const profileRef = doc(db, 'users', uid, 'profile', 'data');
  const statsRef = doc(db, 'users', uid, 'stats', 'data');
  const rootRef = doc(db, 'users', uid);
  const nextProfile = { ...profile, createdAt: profile.createdAt ?? new Date().toISOString() };
  await setDoc(profileRef, nextProfile, { merge: true });
  await setDoc(statsRef, defaultStats, { merge: true });
  await setDoc(rootRef, { profile: nextProfile, stats: defaultStats }, { merge: true });
  await ensureChallengeSeeds();
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snapshot = await getDoc(doc(db, 'users', uid, 'profile', 'data'));
  if (snapshot.exists()) return snapshot.data() as UserProfile;
  const rootSnapshot = await getDoc(doc(db, 'users', uid));
  return rootSnapshot.exists() ? ((rootSnapshot.data().profile as UserProfile) ?? null) : null;
}

export async function updateUserProfile(uid: string, profile: Partial<UserProfile>) {
  await setDoc(doc(db, 'users', uid, 'profile', 'data'), profile, { merge: true });
  await setDoc(doc(db, 'users', uid), { profile }, { merge: true });
}

export async function getUserStats(uid: string): Promise<UserStats> {
  const snapshot = await getDoc(doc(db, 'users', uid, 'stats', 'data'));
  if (snapshot.exists()) return { ...defaultStats, ...snapshot.data() } as UserStats;
  const rootSnapshot = await getDoc(doc(db, 'users', uid));
  return rootSnapshot.exists() ? ({ ...defaultStats, ...(rootSnapshot.data().stats as UserStats) } as UserStats) : defaultStats;
}

export async function getBadges(uid: string): Promise<Badge[]> {
  const snapshot = await getDoc(doc(db, 'users', uid, 'badges', 'data'));
  if (snapshot.exists()) return (snapshot.data().items as Badge[]) ?? [];
  const rootSnapshot = await getDoc(doc(db, 'users', uid));
  return rootSnapshot.exists() ? ((rootSnapshot.data().badges as Badge[]) ?? []) : [];
}

async function awardBadge(uid: string, badge: Badge) {
  const badgeRef = doc(db, 'users', uid, 'badges', 'data');
  const current = await getBadges(uid);
  if (current.some((item) => item.id === badge.id)) return;
  await setDoc(badgeRef, { items: arrayUnion(badge) }, { merge: true });
  await setDoc(doc(db, 'users', uid), { badges: arrayUnion(badge) }, { merge: true });
  await updateDoc(doc(db, 'users', uid, 'stats', 'data'), { totalXP: increment(25) });
}

async function evaluateBadges(uid: string, summary: DailySummary, logs: DailyLogDocument, stats: UserStats) {
  if (logs.travel.length + logs.electricity.length + logs.food.length > 0) {
    await awardBadge(uid, { id: 'first-log', name: 'First Log', earnedAt: new Date().toISOString() });
  }
  if (stats.currentStreak >= 7) {
    await awardBadge(uid, { id: 'seven-streak', name: '7-Day Streak', earnedAt: new Date().toISOString() });
  }
  if (stats.currentStreak >= 30) {
    await awardBadge(uid, { id: 'thirty-streak', name: '30-Day Streak', earnedAt: new Date().toISOString() });
  }
  if (summary.score >= 80) {
    await awardBadge(uid, { id: 'eco-hero', name: 'Eco Hero', earnedAt: new Date().toISOString() });
  }
  if (logs.travel.filter((item) => ['metro', 'bus'].includes(item.mode)).length >= 1) {
    await awardBadge(uid, { id: 'green-commuter', name: 'Green Commuter', earnedAt: new Date().toISOString() });
  }
  if (stats.carbonSavedKg >= 25) {
    await awardBadge(uid, { id: 'energy-saver', name: 'Energy Saver', earnedAt: new Date().toISOString() });
  }
  if (stats.carbonSavedKg >= 100) {
    await awardBadge(uid, { id: 'climate-champion', name: 'Climate Champion', earnedAt: new Date().toISOString() });
  }
  if (stats.tipsFollowed >= 5) {
    await awardBadge(uid, { id: 'carbon-coach', name: 'Carbon Coach Convert', earnedAt: new Date().toISOString() });
  }
}

export async function getLogForDate(uid: string, date: string): Promise<DailyLogDocument> {
  const snapshot = await getDoc(logDoc(uid, date));
  if (!snapshot.exists()) {
    return { travel: [], electricity: [], food: [], summary: defaultDailySummary };
  }
  const data = snapshot.data();
  return {
    travel: (data.travel as TravelLog[]) ?? [],
    electricity: (data.electricity as ElectricityLog[]) ?? [],
    food: (data.food as FoodLog[]) ?? [],
    summary: (data.summary as DailySummary) ?? defaultDailySummary,
  };
}

export async function getDateRangeLogs(uid: string, start: Date, end: Date) {
  const dates = eachDayOfInterval({ start, end }).map((date) => format(date, 'yyyy-MM-dd'));
  const records = await Promise.all(dates.map((date) => getLogForDate(uid, date)));
  return dates.map((date, index) => ({ date, ...records[index] }));
}

export async function saveRecommendations(uid: string, date: string, recommendations: Recommendation[]) {
  const existing = await getLogForDate(uid, date);
  await setDoc(logDoc(uid, date), { ...existing, summary: { ...existing.summary, recommendations } }, { merge: true });
}

export async function updateTipFollowing(uid: string, date: string, action: string, following: boolean) {
  const existing = await getLogForDate(uid, date);
  const targetTip = existing.summary.recommendations.find((tip) => tip.action === action);
  const recommendations = existing.summary.recommendations.map((tip) => (tip.action === action ? { ...tip, following } : tip));
  await setDoc(logDoc(uid, date), { ...existing, summary: { ...existing.summary, recommendations } }, { merge: true });
  if (following && targetTip && !targetTip.following) {
    const statsRef = doc(db, 'users', uid, 'stats', 'data');
    const rootRef = doc(db, 'users', uid);
    const currentStats = await getUserStats(uid);
    const carbonSavedKg = Number((currentStats.carbonSavedKg + targetTip.savings_kg_month).toFixed(2));
    const tipsFollowed = currentStats.tipsFollowed + 1;
    const xpGain = targetTip.impact === 'high' ? 25 : targetTip.impact === 'medium' ? 15 : 10;
    await updateDoc(statsRef, {
      totalXP: increment(xpGain),
      carbonSavedKg,
      tipsFollowed,
    });
    await setDoc(
      rootRef,
      {
        stats: {
          totalEmissionKg: currentStats.totalEmissionKg,
          currentStreak: currentStats.currentStreak,
          longestStreak: currentStats.longestStreak,
          totalXP: currentStats.totalXP + xpGain,
          carbonScore: currentStats.carbonScore,
          carbonSavedKg,
          tipsFollowed,
          lastLogDate: currentStats.lastLogDate,
        },
      },
      { merge: true }
    );
  }
}

export async function saveDailyLogs(
  uid: string,
  date: string,
  payload: Partial<Pick<DailyLogDocument, 'travel' | 'electricity' | 'food'>>,
  recommendations: Recommendation[] = []
) {
  const existing = await getLogForDate(uid, date);

  const nextTravel = payload.travel ?? existing.travel;
  const nextElectricity = payload.electricity ?? existing.electricity;
  const nextFood = payload.food ?? existing.food;

  // 🔥 NEW: CALL BACKEND APIs
  let travelKg = 0;
  let electricityKg = 0;

  try {
    // 🚗 TRAVEL API CALL
    if (nextTravel.length > 0) {
      const t = nextTravel[0]; // assuming single entry for now

      const travelRes = await fetch("http://127.0.0.1:8000/travel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: t.from || "Bangalore",
          to: t.to || "Mysore",
          fuel: t.fuel || "petrol",
          mileage: t.mileage || 15
        })
      });

      const travelData = await travelRes.json();
      travelKg = travelData.emission || 0;

      // update emission inside log
      nextTravel[0].emissionKg = travelKg;
    }

    // ⚡ ELECTRICITY API CALL
    if (nextElectricity.length > 0) {
      const e = nextElectricity[0];

      const electricityRes = await fetch("http://127.0.0.1:8000/electricity", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          units: e.units || 100
        })
      });

      const electricityData = await electricityRes.json();
      electricityKg = electricityData.emission || 0;

      nextElectricity[0].emissionKg = electricityKg;
    }

  } catch (err) {
    console.error("API ERROR:", err);
  }

  // 🍔 KEEP FOOD SAME (you said skip it)
  const foodKg = nextFood.reduce((sum, item) => sum + item.totalEmissionKg, 0);

  const totalKg = Number((travelKg + electricityKg + foodKg).toFixed(2));

  const { score } = calculateCarbonScore(totalKg);

  const summary: DailySummary = {
    totalKg,
    travelKg: Number(travelKg.toFixed(2)),
    electricityKg: Number(electricityKg.toFixed(2)),
    foodKg: Number(foodKg.toFixed(2)),
    score,
    recommendations: recommendations.length ? recommendations : existing.summary.recommendations,
  };

  await setDoc(
    logDoc(uid, date),
    {
      travel: nextTravel,
      electricity: nextElectricity,
      food: nextFood,
      summary,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await recalculateStats(uid, date, existing.summary, summary);
}

async function recalculateStats(uid: string, date: string, previousSummary: DailySummary, summary: DailySummary) {
  const statsRef = doc(db, 'users', uid, 'stats', 'data');
  const profile = await getUserProfile(uid);
  const logs = await getLogForDate(uid, date);
  const emissionDelta = Number((summary.totalKg - previousSummary.totalKg).toFixed(2));

  await runTransaction(db, async (transaction) => {
    const currentSnapshot = await transaction.get(statsRef);
    const currentStats = currentSnapshot.exists() ? ({ ...defaultStats, ...currentSnapshot.data() } as UserStats) : defaultStats;
    const lastLogDate = currentStats.lastLogDate ? parseISO(currentStats.lastLogDate) : null;
    const currentDate = parseISO(date);
    const yesterday = subDays(currentDate, 1);
    const alreadyCountedToday = lastLogDate ? isSameDay(lastLogDate, currentDate) : false;
    const isConsecutive = lastLogDate ? isSameDay(lastLogDate, yesterday) : false;
    const currentStreak = alreadyCountedToday ? currentStats.currentStreak : isConsecutive ? currentStats.currentStreak + 1 : 1;
    const longestStreak = Math.max(currentStats.longestStreak, currentStreak);
    transaction.set(
      statsRef,
      {
        totalEmissionKg: Number((currentStats.totalEmissionKg + emissionDelta).toFixed(2)),
        currentStreak,
        longestStreak,
        totalXP: increment(10),
        carbonScore: summary.score,
        lastLogDate: date,
      },
      { merge: true }
    );
    transaction.set(
      doc(db, 'users', uid),
      {
        stats: {
          totalEmissionKg: Number((currentStats.totalEmissionKg + emissionDelta).toFixed(2)),
          currentStreak,
          longestStreak,
          totalXP: currentStats.totalXP + 10,
          carbonScore: summary.score,
          carbonSavedKg: currentStats.carbonSavedKg,
          tipsFollowed: currentStats.tipsFollowed,
          lastLogDate: date,
        },
      },
      { merge: true }
    );
  });

  const stats = await getUserStats(uid);
  await evaluateBadges(uid, summary, logs, stats);
  if (profile) {
    await setDoc(
      doc(db, 'leaderboard', uid),
      {
        displayName: profile.name,
        carbonScore: summary.score,
        totalReductionPct: profile.targetReduction,
        city: profile.city,
        weeklyEmissionKg: await getWeeklyEmission(uid),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  }
}

export async function getWeeklyEmission(uid: string) {
  const logs = await getDateRangeLogs(uid, subDays(new Date(), 6), new Date());
  return Number(logs.reduce((sum, item) => sum + item.summary.totalKg, 0).toFixed(2));
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const snapshots = await getDocs(query(collection(db, 'leaderboard'), orderBy('carbonScore', 'desc'), limit(20)));
  return snapshots.docs.map((item) => ({ uid: item.id, ...(item.data() as Omit<LeaderboardEntry, 'uid'>) }));
}

export async function getChallenges(uid: string): Promise<Challenge[]> {
  const challengeDocs = await getDocs(collection(db, 'challenges'));
  const entries = await Promise.all(
    challengeDocs.docs.map(async (challengeDoc) => {
      const participantRef = doc(db, 'challenges', challengeDoc.id, 'participants', uid);
      const participant = await getDoc(participantRef);
      return {
        id: challengeDoc.id,
        ...(challengeDoc.data() as Omit<Challenge, 'id'>),
        ...(participant.exists() ? participant.data() : {}),
      } as Challenge;
    })
  );
  return entries;
}

export async function joinChallenge(uid: string, challengeId: string) {
  await setDoc(doc(db, 'challenges', challengeId, 'participants', uid), { joined: true, completed: false, progress: 0 }, { merge: true });
}

export async function completeChallenge(uid: string, challenge: Challenge) {
  await setDoc(doc(db, 'challenges', challenge.id, 'participants', uid), { completed: true, progress: 100 }, { merge: true });
  await updateDoc(doc(db, 'users', uid, 'stats', 'data'), { totalXP: increment(challenge.xpReward) });
}

export async function exportLogsToCsv(uid: string, start: Date, end: Date) {
  const logs = await getDateRangeLogs(uid, start, end);
  const rows = logs.map((entry) => ({
    date: entry.date,
    totalKg: entry.summary.totalKg,
    travelKg: entry.summary.travelKg,
    electricityKg: entry.summary.electricityKg,
    foodKg: entry.summary.foodKg,
    score: entry.summary.score,
  }));
  const header = Object.keys(rows[0] ?? { date: '', totalKg: '', travelKg: '', electricityKg: '', foodKg: '', score: '' }).join(',');
  const body = rows.map((row) => Object.values(row).join(',')).join('\n');
  return [header, body].filter(Boolean).join('\n');
}

export async function getMonthlySummary(uid: string, month = new Date()) {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const current = await getDateRangeLogs(uid, start, end);
  const previous = await getDateRangeLogs(uid, startOfMonth(subDays(start, 1)), endOfMonth(subDays(start, 1)));
  const total = current.reduce((sum, entry) => sum + entry.summary.totalKg, 0);
  const previousTotal = previous.reduce((sum, entry) => sum + entry.summary.totalKg, 0);
  const bestDay = [...current].sort((a, b) => a.summary.totalKg - b.summary.totalKg)[0];
  const worstDay = [...current].sort((a, b) => b.summary.totalKg - a.summary.totalKg)[0];
  return {
    totalEmissionKg: Number(total.toFixed(2)),
    travelKg: Number(current.reduce((sum, entry) => sum + entry.summary.travelKg, 0).toFixed(2)),
    electricityKg: Number(current.reduce((sum, entry) => sum + entry.summary.electricityKg, 0).toFixed(2)),
    foodKg: Number(current.reduce((sum, entry) => sum + entry.summary.foodKg, 0).toFixed(2)),
    bestDay,
    worstDay,
    trendPct: previousTotal === 0 ? 0 : Number((((total - previousTotal) / previousTotal) * 100).toFixed(1)),
    days: current,
  };
}

export async function deleteUserAccount(user: { uid: string; authUser: Parameters<typeof deleteUser>[0] }) {
  await deleteDoc(doc(db, 'users', user.uid, 'profile', 'data'));
  await deleteDoc(doc(db, 'users', user.uid, 'stats', 'data'));
  await deleteDoc(doc(db, 'users', user.uid, 'badges', 'data'));
  await deleteDoc(doc(db, 'users', user.uid));
  await deleteDoc(doc(db, 'leaderboard', user.uid));
  await deleteUser(user.authUser);
}

