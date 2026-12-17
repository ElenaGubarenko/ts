export const parseAmount = (value) => {
    const number = Number(String(value).replace(',', '.'));
    return Number.isFinite(number) ? Math.max(0, number) : 0;
};

export const calculateEconomics = ({ mode = 'rounds', rounds, averageBet, expectedRtp, participants: participantCount, prizePool, desiredIncome }) => {
    const participants = Math.floor(parseAmount(participantCount));
    const bet = parseAmount(averageBet);
    const marginRate = (100 - Math.min(100, parseAmount(expectedRtp))) / 100;
    const requiredRevenue = parseAmount(desiredIncome) + parseAmount(prizePool);
    const revenuePerRound = participants * bet * marginRate;
    const cannotReachTarget = mode === 'target' && requiredRevenue > 0 && revenuePerRound === 0;
    const spinsPerPlayer = mode === 'target'
        ? (requiredRevenue === 0 ? 0 : Math.ceil(requiredRevenue / revenuePerRound))
        : Math.floor(parseAmount(rounds));

    if (cannotReachTarget) {
        return {
            participants,
            spinsPerPlayer: null,
            totalSpins: null,
            turnoverPerPlayer: null,
            turnoverAll: null,
            grossRevenuePerPlayer: null,
            grossRevenueAll: null,
            netIncomePerPlayer: null,
            netIncomeAll: null,
            marginRatio: marginRate * 100,
            incomeDifference: null,
            cannotReachTarget,
        };
    }
    const turnoverPerPlayer = spinsPerPlayer * bet;
    const turnoverAll = turnoverPerPlayer * participants;
    const grossRevenuePerPlayer = turnoverPerPlayer * marginRate;
    const grossRevenueAll = grossRevenuePerPlayer * participants;
    const netIncomeAll = grossRevenueAll - parseAmount(prizePool);

    return {
        participants,
        spinsPerPlayer,
        totalSpins: spinsPerPlayer * participants,
        turnoverPerPlayer,
        turnoverAll,
        grossRevenuePerPlayer,
        grossRevenueAll,
        netIncomePerPlayer: participants > 0 ? netIncomeAll / participants : null,
        netIncomeAll,
        marginRatio: marginRate * 100,
        incomeDifference: netIncomeAll - parseAmount(desiredIncome),
        cannotReachTarget,
    };
};
