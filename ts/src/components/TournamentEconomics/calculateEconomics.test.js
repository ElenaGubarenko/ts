import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEconomics } from './calculateEconomics.js';

const parameters = {
    mode: 'rounds',
    rounds: '1000',
    averageBet: '0.2',
    expectedRtp: '96',
    participants: '1000',
    prizePool: '5000',
    desiredIncome: '10000',
};

test('rounds determine turnover and income, with prizes deducted once', () => {
    const result = calculateEconomics(parameters);
    assert.equal(result.totalSpins, 1000000);
    assert.equal(result.turnoverPerPlayer, 200);
    assert.equal(result.turnoverAll, 200000);
    assert.equal(result.grossRevenuePerPlayer, 8);
    assert.equal(result.grossRevenueAll, 8000);
    assert.equal(result.netIncomeAll, 3000);
    assert.equal(result.netIncomePerPlayer, 3);
});

test('target mode includes the prize fund when finding rounds', () => {
    const result = calculateEconomics({ ...parameters, mode: 'target' });
    assert.equal(result.spinsPerPlayer, 1875);
    assert.equal(result.netIncomeAll, 10000);
    assert.equal(result.incomeDifference, 0);
});

test('required rounds are rounded up to reach the target', () => {
    const result = calculateEconomics({ ...parameters, mode: 'target', desiredIncome: '1', prizePool: '0', participants: '3' });
    assert.equal(result.spinsPerPlayer, 42);
    assert.ok(result.netIncomeAll >= 1);
});

test('participant counts change income in rounds mode and required rounds in target mode', () => {
    assert.equal(calculateEconomics({ ...parameters, participants: '500' }).netIncomeAll, -1000);
    assert.equal(calculateEconomics({ ...parameters, mode: 'target', participants: '500' }).spinsPerPlayer, 3750);
});

test('zero players, zero bet and RTP 100 cannot reach a positive target', () => {
    for (const changes of [{ participants: '0' }, { averageBet: '0' }, { expectedRtp: '100' }]) {
        const result = calculateEconomics({ ...parameters, mode: 'target', ...changes });
        assert.equal(result.cannotReachTarget, true);
        assert.equal(result.spinsPerPlayer, null);
        assert.equal(result.netIncomeAll, null);
    }
});

test('RTP 100 in rounds mode has zero income before prizes and retains the loss', () => {
    const result = calculateEconomics({ ...parameters, expectedRtp: '100' });
    assert.equal(result.grossRevenueAll, 0);
    assert.equal(result.netIncomeAll, -5000);
});

test('comma decimals work and RTP changes the actual calculation', () => {
    const result = calculateEconomics({ ...parameters, averageBet: '0,2', expectedRtp: '95,5' });
    assert.equal(result.grossRevenueAll, 9000);
    assert.equal(result.netIncomeAll, 4000);
});

test('rounds mode ignores the income target and handles empty inputs', () => {
    assert.equal(calculateEconomics({ ...parameters, desiredIncome: '99999' }).netIncomeAll, 3000);
    const empty = calculateEconomics({ rounds: '', averageBet: '', expectedRtp: '', participants: '', prizePool: '' });
    assert.equal(empty.totalSpins, 0);
    assert.equal(empty.netIncomeAll, 0);
    assert.equal(empty.netIncomePerPlayer, null);
});
