// Scoring weights: opponent variety is higher priority than partner variety
const OPP_WEIGHT = 3;
const PAR_WEIGHT = 1;

function pairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function makeHistories(players) {
  const opp = new Map();
  const par = new Map();
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const k = pairKey(players[i].id, players[j].id);
      opp.set(k, 0);
      par.set(k, 0);
    }
  }
  const getOpp = (a, b) => opp.get(pairKey(a, b)) ?? 0;
  const getPar = (a, b) => par.get(pairKey(a, b)) ?? 0;
  const addOpp = (a, b) => opp.set(pairKey(a, b), getOpp(a, b) + 1);
  const addPar = (a, b) => par.set(pairKey(a, b), getPar(a, b) + 1);
  return { getOpp, getPar, addOpp, addPar };
}

function computeConfig(numMen, numWomen, numCourts, roundType) {
  if (roundType === 'MIXED') {
    const mixedCourts = Math.min(numCourts, Math.floor(numWomen / 2), Math.floor(numMen / 2));
    const remainingMen = numMen - (mixedCourts * 2);
    const extraMenCourts = Math.min(numCourts - mixedCourts, Math.floor(remainingMen / 4));

    const totalCourts = Math.max(mixedCourts + extraMenCourts, numCourts);

    if (totalCourts === 0) return null;

    return {
      totalCourts,
      menCourts: extraMenCourts,
      womenCourts: 0,
      menByes: numMen - (mixedCourts * 2 + extraMenCourts * 4),
      womenByes: numWomen - (mixedCourts * 2),
      mixedCourts: mixedCourts,
    };
  }

  // SAME_GENDER
  const maxM = Math.floor(numMen / 4);
  const maxW = Math.floor(numWomen / 4);
  if (maxM + maxW === 0) return null;

  const totalAvail = maxM + maxW;
  const totalUsed = Math.min(numCourts, totalAvail);

  let mCourts, wCourts;
  if (totalAvail <= numCourts) {
    mCourts = maxM;
    wCourts = maxW;
  } else {
    const mFrac = maxM / totalAvail;
    mCourts = Math.round(totalUsed * mFrac);
    mCourts = Math.min(mCourts, maxM);
    wCourts = Math.min(totalUsed - mCourts, maxW);
    mCourts = Math.min(totalUsed - wCourts, maxM);
  }

  // BEST EFFORT: If we can't fill requested courts with same-gender,
  // allow mixed matches to fill the gaps if players are available.
  const currentTotal = mCourts + wCourts;
  let mixedFilling = 0;
  if (currentTotal < numCourts) {
    const remM = numMen - (mCourts * 4);
    const remW = numWomen - (wCourts * 4);
    mixedFilling = Math.min(numCourts - currentTotal, Math.floor(remM / 2), Math.floor(remW / 2));
  }

  const totalCourts = Math.max(currentTotal + mixedFilling, numCourts);

  return {
    totalCourts,
    menCourts: mCourts,
    womenCourts: wCourts,
    mixedCourts: mixedFilling,
    menByes: numMen - (mCourts * 4 + mixedFilling * 2),
    womenByes: numWomen - (wCourts * 4 + mixedFilling * 2),
  };
}

function scoreGroup(group, getOpp, getPar) {
  let score = 0;
  for (let i = 0; i < group.length; i++) {
    for (let j = i + 1; j < group.length; j++) {
      score += getOpp(group[i].id, group[j].id) * OPP_WEIGHT
             + getPar(group[i].id, group[j].id) * PAR_WEIGHT;
    }
  }
  return score;
}

function bestMixedSplit(twoMen, twoWomen, getOpp, getPar) {
  const [m1, m2] = twoMen;
  const [w1, w2] = twoWomen;
  const splits = [
    [[m1, w1], [m2, w2]],
    [[m1, w2], [m2, w1]],
  ];
  return splits.reduce((best, [t1, t2]) => {
    const s = getPar(t1[0].id, t1[1].id) * PAR_WEIGHT
            + getPar(t2[0].id, t2[1].id) * PAR_WEIGHT
            + (getOpp(t1[0].id, t2[0].id) + getOpp(t1[0].id, t2[1].id)
            +  getOpp(t1[1].id, t2[0].id) + getOpp(t1[1].id, t2[1].id)) * OPP_WEIGHT;
    return s < best.score ? { split: [t1, t2], score: s } : best;
  }, { split: splits[0], score: Infinity }).split;
}

function bestSameGenderSplit(four, getOpp, getPar) {
  const [a, b, c, d] = four;
  const splits = [
    [[a, b], [c, d]],
    [[a, c], [b, d]],
    [[a, d], [b, c]],
  ];
  return splits.reduce((best, [t1, t2]) => {
    const s = getPar(t1[0].id, t1[1].id) * PAR_WEIGHT
            + getPar(t2[0].id, t2[1].id) * PAR_WEIGHT
            + (getOpp(t1[0].id, t2[0].id) + getOpp(t1[0].id, t2[1].id)
            +  getOpp(t1[1].id, t2[0].id) + getOpp(t1[1].id, t2[1].id)) * OPP_WEIGHT;
    return s < best.score ? { split: [t1, t2], score: s } : best;
  }, { split: splits[0], score: Infinity }).split;
}

function assignMixedCourts(men, women, numCourts, getOpp, getPar) {
  const availM = [...men];
  const availW = [...women];
  const results = [];

  for (let c = 0; c < numCourts; c++) {
    if (availM.length < 2 || availW.length < 2) break;

    let bestM = null, bestW = null, bestScore = Infinity;

    for (let m1 = 0; m1 < availM.length - 1; m1++) {
      for (let m2 = m1 + 1; m2 < availM.length; m2++) {
        for (let w1 = 0; w1 < availW.length - 1; w1++) {
          for (let w2 = w1 + 1; w2 < availW.length; w2++) {
            const group = [availM[m1], availM[m2], availW[w1], availW[w2]];
            const score = scoreGroup(group, getOpp, getPar);
            if (score < bestScore) {
              bestScore = score;
              bestM = [availM[m1], availM[m2]];
              bestW = [availW[w1], availW[w2]];
            }
          }
        }
      }
    }

    if (!bestM) break;

    bestM.forEach(p => availM.splice(availM.indexOf(p), 1));
    bestW.forEach(p => availW.splice(availW.indexOf(p), 1));
    results.push({ teams: bestMixedSplit(bestM, bestW, getOpp, getPar), type: 'MIXED' });
  }

  return results;
}

function assignSameGenderCourts(players, numCourts, getOpp, getPar, type) {
  const avail = [...players];
  const results = [];

  for (let c = 0; c < numCourts; c++) {
    if (avail.length < 4) break;

    let bestGroup = null, bestScore = Infinity;

    for (let i = 0; i < avail.length - 3; i++) {
      for (let j = i + 1; j < avail.length - 2; j++) {
        for (let k = j + 1; k < avail.length - 1; k++) {
          for (let l = k + 1; l < avail.length; l++) {
            const group = [avail[i], avail[j], avail[k], avail[l]];
            const score = scoreGroup(group, getOpp, getPar);
            if (score < bestScore) {
              bestScore = score;
              bestGroup = group;
            }
          }
        }
      }
    }

    if (!bestGroup) break;

    bestGroup.forEach(p => avail.splice(avail.indexOf(p), 1));
    results.push({ teams: bestSameGenderSplit(bestGroup, getOpp, getPar), type });
  }

  return results;
}

export function generateSchedule({ players, numCourts, totalRounds, courtNames }) {
  const men = players.filter(p => p.gender === 'M');
  const women = players.filter(p => p.gender === 'F');
  const { getOpp, getPar, addOpp, addPar } = makeHistories(players);

  // Rotating bye queues — one per gender
  const menQueue = [...men];
  const womenQueue = [...women];

  const rounds = [];

  for (let r = 0; r < totalRounds; r++) {
    const intendedType = r % 2 === 0 ? 'MIXED' : 'SAME_GENDER';

    let config = computeConfig(men.length, women.length, numCourts, intendedType);
    let actualType = intendedType;

    if (!config) {
      actualType = intendedType === 'MIXED' ? 'SAME_GENDER' : 'MIXED';
      config = computeConfig(men.length, women.length, numCourts, actualType);
    }

    // Still no valid config — degenerate case, skip round gracefully
    if (!config || config.totalCourts === 0) {
      rounds.push({
        roundNumber: r + 1,
        type: actualType,
        intendedType,
        matches: [],
        byes: [...players],
        warning: true,
        error: 'Not enough players to fill any court this round.',
      });
      continue;
    }

    // Pull byes from rotating queues
    const menByes = config.menByes > 0 ? menQueue.splice(0, config.menByes) : [];
    if (menByes.length) menQueue.push(...menByes);

    const womenByes = config.womenByes > 0 ? womenQueue.splice(0, config.womenByes) : [];
    if (womenByes.length) womenQueue.push(...womenByes);

    const byeSet = new Set([...menByes, ...womenByes].map(p => p.id));
    const activeMen = men.filter(p => !byeSet.has(p.id));
    const activeWomen = women.filter(p => !byeSet.has(p.id));

    const courtSlots = [];
    let courtAssignments;

    if (actualType === 'MIXED') {
      // First, fill as many mixed courts as possible
      const mixedMatches = assignMixedCourts(activeMen, activeWomen, config.mixedCourts, getOpp, getPar);

      // Now, calculate how many men are actually left after the mixed matches
      const activeMenAfterMixed = [...activeMen];
      const activeWomenAfterMixed = [...activeWomen];

      const mixedResults = [];
      const tempM = [...activeMen];
      const tempW = [...activeWomen];
      for (let c = 0; c < config.mixedCourts; c++) {
        if (tempM.length < 2 || tempW.length < 2) break;
        let bestM = null, bestW = null, bestS = Infinity;
        for (let m1 = 0; m1 < tempM.length - 1; m1++) {
          for (let m2 = m1 + 1; m2 < tempM.length; m2++) {
            for (let w1 = 0; w1 < tempW.length - 1; w1++) {
              for (let w2 = w1 + 1; w2 < tempW.length; w2++) {
                const group = [tempM[m1], tempM[m2], tempW[w1], tempW[w2]];
                const s = scoreGroup(group, getOpp, getPar);
                if (s < bestS) { bestS = s; bestM = [tempM[m1], tempM[m2]]; bestW = [tempW[w1], tempW[w2]]; }
              }
            }
          }
        }
        if (!bestM) break;
        bestM.forEach(p => tempM.splice(tempM.indexOf(p), 1));
        bestW.forEach(p => tempW.splice(tempW.indexOf(p), 1));
        mixedResults.push({ teams: bestMixedSplit(bestM, bestW, getOpp, getPar), type: 'MIXED' });
      }

      const menMatches = assignSameGenderCourts(tempM, config.menCourts, getOpp, getPar, 'MENS');
      courtAssignments = [...mixedResults, ...menMatches];
    } else {
      // For SAME_GENDER rounds, we might now have mixedFilling courts to fill
      const menMatches = assignSameGenderCourts(activeMen, config.menCourts, getOpp, getPar, 'MENS');
      const womenMatches = assignSameGenderCourts(activeWomen, config.womenCourts, getOpp, getPar, 'WOMENS');

      const remainingMen = [...activeMen];
      const remainingWomen = [...activeWomen];

      // Remove players used in Men's/Women's matches
      menMatches.forEach(m => m.teams.forEach(t => t.forEach(p => {
        const idx = remainingMen.indexOf(p);
        if (idx > -1) remainingMen.splice(idx, 1);
      })));
      womenMatches.forEach(m => m.teams.forEach(t => t.forEach(p => {
        const idx = remainingWomen.indexOf(p);
        if (idx > -1) remainingWomen.splice(idx, 1);
      })));

      // Fill remaining courts with mixed matches (best effort)
      const mixedResults = [];
      const tempM = [...remainingMen];
      const tempW = [...remainingWomen];
      for (let c = 0; c < config.mixedCourts; c++) {
        if (tempM.length < 2 || tempW.length < 2) break;
        let bestM = null, bestW = null, bestS = Infinity;
        for (let m1 = 0; m1 < tempM.length - 1; m1++) {
          for (let m2 = m1 + 1; m2 < tempM.length; m2++) {
            for (let w1 = 0; w1 < tempW.length - 1; w1++) {
              for (let w2 = w1 + 1; w2 < tempW.length; w2++) {
                const group = [tempM[m1], tempM[m2], tempW[w1], tempW[w2]];
                const s = scoreGroup(group, getOpp, getPar);
                if (s < bestS) { bestS = s; bestM = [tempM[m1], tempM[m2]]; bestW = [tempW[w1], tempW[w2]]; }
              }
            }
          }
        }
        if (!bestM) break;
        bestM.forEach(p => tempM.splice(tempM.indexOf(p), 1));
        bestW.forEach(p => tempW.splice(tempW.indexOf(p), 1));
        mixedResults.push({ teams: bestMixedSplit(bestM, bestW, getOpp, getPar), type: 'MIXED' });
      }

      courtAssignments = [...menMatches, ...womenMatches, ...mixedResults];
    }

    const matches = courtAssignments.map((assignment, i) => {
      const courtName = courtNames[i] ?? `Court ${i + 1}`;
      return {
        id: `r${r + 1}-c${i}`,
        courtName,
        type: assignment.type,
        teams: assignment.teams,
      };
    });

    // Update histories
    matches.forEach(({ teams: [t1, t2] }) => {
      addPar(t1[0].id, t1[1].id);
      addPar(t2[0].id, t2[1].id);
      t1.forEach(a => t2.forEach(b => addOpp(a.id, b.id)));
    });

    rounds.push({
      roundNumber: r + 1,
      type: actualType,
      intendedType,
      matches,
      byes: [...menByes, ...womenByes],
      warning: actualType !== intendedType,
    });
  }

  return rounds;
}