import { useState } from 'react';
import { calculateEconomics } from './calculateEconomics';
import styles from './TournamentEconomics.module.scss';

const formatNumber = (value) => value === null ? '—' : new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 2,
}).format(Number(value) || 0);

const formatMoney = (value, currency = 'EUR') => 
    value === null ? '—' : `${formatNumber(value)} ${currency}`;

const translations = {
    ru: {
        documentLabel: 'Сводный документ',
        documentTitle: 'Экономика турнира',
        pageTitle: 'Экономика и маржа',
        parameters: 'Параметры',
        averageBet: 'Ставка за раунд, EUR',
        averageBetHint: 'Одинаковая или средняя ставка за один раунд',
        rtp: 'RTP, %',
        rtpHint: 'RTP игры или средний RTP, взвешенный по обороту',
        calculationMode: 'Режим расчёта',
        targetMode: 'От желаемого дохода',
        roundsMode: 'От раундов',
        rounds: 'Количество раундов на игрока',
        roundsHint: 'Число спинов (раундов), которое проходит каждый игрок',
        financialGoals: 'Доход и призы',
        desiredIncome: 'Желаемый доход, EUR',
        desiredIncomeHint: 'Цель после выплаты призового фонда, до операционных расходов',
        prizePool: 'Призы, EUR',
        prizePoolHint: 'Общий призовой фонд, вычитается из дохода один раз',
        scenarios: 'Сценарии',
        scenario: 'Сценарий',
        participants: 'участников',
        participantsLabel: 'уч.',
        spins: 'спинов',
        spinsPerPlayer: 'спинов на игрока',
        spinsTotal: 'спинов всего',
        netIncomePerPlayer: 'До призов/игрок',
        turnover: 'Оборот',
        turnoverPerPlayer: 'Оборот/игрок',
        turnoverAll: 'Оборот всего',
        netIncome: 'Доход после призов',
        netIncomePerPlayerFull: 'После призов/игрок',
        netIncomeAll: 'После призов всего',
        grossRevenueAll: 'До призов всего',
        incomeDifference: 'Разница с целью',
        cannotReachTarget: 'Цель недостижима: нужны игроки, положительная ставка и RTP ниже 100%.',
        margin: 'Преимущество (100% − RTP)',
        formula1Title: 'Расчет ожидаемого дохода',
        formula1Desc: 'Сколько зарабатываем с каждого участника',
        formula1: 'ставка × раунды × (1 − RTP / 100)',
        formula1Hint: 'Доход всего после призов = доход на игрока × игроки − призовой фонд',
        formula2Title: 'Расчет необходимого кол-ва спинов',
        formula2Desc: 'Число раундов на игрока для достижения цели',
        formula2: '(цель + призы) ÷ (игроки × ставка × (1 − RTP / 100))',
        formula2Hint: 'Округляем вверх до целого раунда. Цель — доход после призов.',
        disclaimer1: '* Параметры сценария не добавляются в конфиг турнира.',
        disclaimer2: '** Доход по RTP — математическое ожидание, фактический результат может отличаться. Операционные расходы не учтены. Дистанция турнира в расчёте не используется.',
        print: 'Печать',
        savePdf: 'Сохранить PDF',
        fileName: 'экономика-турнира',
        legend1: 'Доход до призов — ожидаемая разница между ставками и выигрышами',
        legend2: 'Оборот — сумма всех ставок',
        legend3: 'Доход после призов — доход до призов за вычетом призового фонда',
        legend4: 'Преимущество = 100% − введённый RTP; это не комиссия',
    },
    en: {
        documentLabel: 'Summary Document',
        documentTitle: 'Tournament Economics',
        pageTitle: 'Economics and Margin',
        parameters: 'Parameters',
        averageBet: 'Bet per round, EUR',
        averageBetHint: 'Fixed or average bet per round',
        rtp: 'RTP, %',
        rtpHint: 'Game RTP or turnover-weighted average RTP',
        calculationMode: 'Calculation mode',
        targetMode: 'From target income',
        roundsMode: 'From rounds',
        rounds: 'Rounds per player',
        roundsHint: 'Number of spins (rounds) played by each player',
        financialGoals: 'Income and prizes',
        desiredIncome: 'Target income, EUR',
        desiredIncomeHint: 'Target after prize payouts, before operating costs',
        prizePool: 'Prizes, EUR',
        prizePoolHint: 'Total prize pool, deducted from income once',
        scenarios: 'Scenarios',
        scenario: 'Scenario',
        participants: 'participants',
        participantsLabel: 'part.',
        spins: 'spins',
        spinsPerPlayer: 'spins per player',
        spinsTotal: 'total spins',
        netIncomePerPlayer: 'Before prizes/player',
        turnover: 'Turnover',
        turnoverPerPlayer: 'Turnover/player',
        turnoverAll: 'Total turnover',
        netIncome: 'Income after prizes',
        netIncomePerPlayerFull: 'After prizes/player',
        netIncomeAll: 'After prizes total',
        grossRevenueAll: 'Before prizes total',
        incomeDifference: 'Difference from target',
        cannotReachTarget: 'Target unreachable: players, a positive bet and RTP below 100% are required.',
        margin: 'House edge (100% − RTP)',
        formula1Title: 'Expected income calculation',
        formula1Desc: 'How much we earn from each participant',
        formula1: 'bet × rounds × (1 − RTP / 100)',
        formula1Hint: 'Total income after prizes = income per player × players − prize pool',
        formula2Title: 'Required spins calculation',
        formula2Desc: 'Rounds per player needed to reach the target',
        formula2: '(target + prizes) ÷ (players × bet × (1 − RTP / 100))',
        formula2Hint: 'Rounded up to a whole round. Target is income after prizes.',
        disclaimer1: '* Scenario params are not added to tournament config.',
        disclaimer2: '** RTP income is an expected value; actual results may differ. Operating costs are excluded. Tournament distance is not used.',
        print: 'Print',
        savePdf: 'Save PDF',
        fileName: 'tournament-economics',
        legend1: 'Income before prizes — expected bets minus winnings',
        legend2: 'Turnover — total bets sum',
        legend3: 'Income after prizes — income before prizes minus the prize pool',
        legend4: 'House edge = 100% − entered RTP; it is not a commission',
    },
};

// Цвета для сценариев
const scenarioColors = [
    { 
        input: 'rgba(117, 103, 232, 0.15)', 
        inputBorder: 'rgba(117, 103, 232, 0.4)',
        card: 'rgba(117, 103, 232, 0.06)',
        cardBorder: 'rgba(117, 103, 232, 0.2)',
        accent: '#a99ff5',
        headerBg: 'rgba(117, 103, 232, 0.12)'
    },
    { 
        input: 'rgba(53, 198, 181, 0.12)', 
        inputBorder: 'rgba(53, 198, 181, 0.4)',
        card: 'rgba(53, 198, 181, 0.06)',
        cardBorder: 'rgba(53, 198, 181, 0.2)',
        accent: '#7ed1c7',
        headerBg: 'rgba(53, 198, 181, 0.12)'
    },
    { 
        input: 'rgba(100, 143, 179, 0.12)', 
        inputBorder: 'rgba(100, 143, 179, 0.4)',
        card: 'rgba(100, 143, 179, 0.06)',
        cardBorder: 'rgba(100, 143, 179, 0.2)',
        accent: '#8fb3d9',
        headerBg: 'rgba(100, 143, 179, 0.12)'
    },
];

function TournamentEconomics() {
    const [language, setLanguage] = useState('ru');
    const [averageBet, setAverageBet] = useState('0.2');
    const [expectedRtp, setExpectedRtp] = useState('96');
    const [calculationMode, setCalculationMode] = useState('target');
    const [rounds, setRounds] = useState('1000');
    const [desiredTournamentIncome, setDesiredTournamentIncome] = useState('10000');
    const [prizePool, setPrizePool] = useState('5000');
    const [marginParticipantScenarios, setMarginParticipantScenarios] = useState([
        '500', '1000', '5000',
    ]);
    const [isSaving, setIsSaving] = useState(false);

    const t = translations[language];

    const updateScenario = (index, value) => {
        const scenarios = [...marginParticipantScenarios];
        scenarios[index] = value;
        setMarginParticipantScenarios(scenarios);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleSavePdf = async () => {
        setIsSaving(true);
        
        try {
            const html2canvas = (await import('html2canvas')).default;
            const { jsPDF } = await import('jspdf');
            
            const element = document.querySelector(`.${styles.page}`);
            
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#10141b',
            });
            
            const imgData = canvas.toDataURL('image/png');
            const imgWidth = 210;
            const pageHeight = 297;
            const imgHeight = canvas.height * imgWidth / canvas.width;
            
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            if (imgHeight <= pageHeight) {
                pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            } else {
                const scale = Math.min(imgWidth / canvas.width, pageHeight / canvas.height);
                const scaledWidth = canvas.width * scale;
                const scaledHeight = canvas.height * scale;
                const x = (imgWidth - scaledWidth) / 2;
                const y = (pageHeight - scaledHeight) / 2;
                
                pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight);
            }
            
            pdf.save(`${t.fileName}.pdf`);
            
        } catch (error) {
            console.error('Ошибка при сохранении PDF:', error);
            alert('Не удалось сохранить PDF. Пожалуйста, попробуйте еще раз.');
        } finally {
            setIsSaving(false);
        }
    };

    const calculateScenario = (participants) => calculateEconomics({
        mode: calculationMode,
        rounds,
        averageBet,
        expectedRtp,
        participants,
        prizePool,
        desiredIncome: desiredTournamentIncome,
    });

    const updateDecimal = (setter, value, maximum = Infinity) => {
        if (/^\d*(?:[.,]\d*)?$/.test(value) && Number(value.replace(',', '.')) <= maximum) {
            setter(value);
        }
    };

    return (
        <div className={styles.document}>
            <div className={styles.toolbar}>
                <div>
                    <span>{t.documentLabel}</span>
                    <h2>{t.documentTitle}</h2>
                </div>
                <div className={styles.toolbarActions}>
                    <button
                        className={language === 'ru' ? styles.active : ''}
                        type="button"
                        onClick={() => setLanguage('ru')}
                    >
                        RU
                    </button>
                    <button
                        className={language === 'en' ? styles.active : ''}
                        type="button"
                        onClick={() => setLanguage('en')}
                    >
                        EN
                    </button>
                    <button 
                        type="button" 
                        onClick={handleSavePdf}
                        className={styles.saveButton}
                        disabled={isSaving}
                    >
                        {isSaving ? '...' : t.savePdf}
                    </button>
                    <button type="button" onClick={handlePrint}>
                        {t.print}
                    </button>
                </div>
            </div>

            <div className={styles.pages}>
                <article className={`${styles.page} ${styles.visible}`}>
                    <fieldset className={styles.calculationModes}>
                        <legend>{t.calculationMode}</legend>
                        {['target', 'rounds'].map((mode) => (
                            <label key={mode}>
                                <input
                                    type="radio"
                                    name="calculationMode"
                                    value={mode}
                                    checked={calculationMode === mode}
                                    onChange={() => setCalculationMode(mode)}
                                />
                                {mode === 'target' ? t.targetMode : t.roundsMode}
                            </label>
                        ))}
                    </fieldset>
                    <section className={styles.section}>
                        <h4 className={styles.sectionTitle}>{t.parameters}</h4>
                        <div className={styles.modelInputs}>
                            <label>
                                <span>{t.averageBet}</span>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    value={averageBet}
                                    onChange={(e) => updateDecimal(setAverageBet, e.target.value)}
                                    placeholder="0"
                                />
                                <small>{t.averageBetHint}</small>
                            </label>
                            <label>
                                <span>{t.rtp}</span>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    value={expectedRtp}
                                    onChange={(e) => updateDecimal(setExpectedRtp, e.target.value, 100)}
                                    placeholder="0"
                                />
                                <small>{t.rtpHint}</small>
                            </label>
                            {calculationMode === 'rounds' && <label>
                                <span>{t.rounds}</span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={rounds}
                                    onChange={(e) => {
                                        if (/^\d*$/.test(e.target.value)) setRounds(e.target.value);
                                    }}
                                    placeholder="0"
                                />
                                <small>{t.roundsHint}</small>
                            </label>}
                        </div>
                    </section>

                    <section className={styles.section}>
                        <h4 className={styles.sectionTitle}>{t.financialGoals}</h4>
                        <div className={styles.financialInputs}>
                            {calculationMode === 'target' && <label>
                                <span>{t.desiredIncome}</span>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    value={desiredTournamentIncome}
                                    onChange={(e) => updateDecimal(setDesiredTournamentIncome, e.target.value)}
                                    placeholder="0"
                                />
                                <small>{t.desiredIncomeHint}</small>
                            </label>}
                            <label>
                                <span>{t.prizePool}</span>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    value={prizePool}
                                    onChange={(e) => updateDecimal(setPrizePool, e.target.value)}
                                    placeholder="0"
                                />
                                <small>{t.prizePoolHint}</small>
                            </label>
                        </div>
                    </section>

                    <section className={styles.section}>
                        <h4 className={styles.sectionTitle}>{t.scenarios}</h4>
                        <div className={styles.scenarioInputs}>
                            {marginParticipantScenarios.map((participants, index) => (
                                <label 
                                    key={`scenario-${index}`}
                                    style={{
                                        background: scenarioColors[index].input,
                                        borderColor: scenarioColors[index].inputBorder,
                                    }}
                                >
                                    <span style={{ color: scenarioColors[index].accent }}>
                                        {t.scenario} {index + 1}
                                    </span>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={participants}
                                        onChange={(e) => {
                                            if (/^\d*$/.test(e.target.value)) updateScenario(index, e.target.value);
                                        }}
                                        placeholder="0"
                                        style={{
                                            borderColor: scenarioColors[index].inputBorder,
                                        }}
                                    />
                                    <small>{t.participants}</small>
                                </label>
                            ))}
                        </div>
                    </section>

                    <div className={styles.economicsGrid}>
                        {marginParticipantScenarios.map((participants, index) => {
                            const scenario = calculateScenario(participants);
                            const colors = scenarioColors[index];
                            
                            return (
                                <article 
                                    key={`margin-${index}`}
                                    style={{
                                        background: colors.card,
                                        borderColor: colors.cardBorder,
                                    }}
                                >
                                    <div 
                                        className={styles.cardHeader}
                                        style={{
                                            background: colors.headerBg,
                                            borderBottom: `1px solid ${colors.cardBorder}`
                                        }}
                                    >
                                        <span style={{ color: colors.accent }}>
                                            {t.scenario} {index + 1} · {formatNumber(scenario.participants)} {t.participantsLabel}
                                        </span>
                                        <strong style={{ color: colors.accent }}>
                                            {formatNumber(scenario.spinsPerPlayer)} {t.spinsPerPlayer}
                                            <small className={styles.totalValue}>
                                                ({formatNumber(scenario.totalSpins)} {t.spinsTotal})
                                            </small>
                                        </strong>
                                        {scenario.cannotReachTarget && (
                                            <small className={styles.subValue}>{t.cannotReachTarget}</small>
                                        )}
                                    </div>
                                    <dl>
                                        <div>
                                            <dt>{t.netIncomePerPlayer}</dt>
                                            <dd>
                                                <span className={styles.mainValue}>
                                                    {formatMoney(scenario.grossRevenuePerPlayer)}
                                                </span>
                                                <span className={styles.subValue}>
                                                    {formatMoney(scenario.grossRevenueAll)} · {t.grossRevenueAll}
                                                </span>
                                            </dd>
                                        </div>
                                        <div>
                                            <dt>{t.turnover}</dt>
                                            <dd>
                                                <span className={styles.mainValue}>
                                                    {formatMoney(scenario.turnoverPerPlayer)}
                                                </span>
                                                <span className={styles.subValue}>
                                                    {formatMoney(scenario.turnoverAll)} · {t.turnoverAll}
                                                </span>
                                            </dd>
                                        </div>
                                        <div>
                                            <dt>{t.netIncome}</dt>
                                            <dd>
                                                <span className={styles.mainValue}>
                                                    {formatMoney(scenario.netIncomeAll)}
                                                </span>
                                                <span className={styles.subValue}>
                                                    {formatMoney(scenario.netIncomePerPlayer)} · {t.netIncomePerPlayerFull}
                                                </span>
                                            </dd>
                                        </div>
                                        {calculationMode === 'target' && <div>
                                            <dt>{t.incomeDifference}</dt>
                                            <dd className={styles.mainValue}>{formatMoney(scenario.incomeDifference)}</dd>
                                        </div>}
                                        <div>
                                            <dt>{t.margin}</dt>
                                            <dd>
                                                <span className={styles.mainValue}>
                                                    {formatNumber(scenario.marginRatio)}%
                                                </span>
                                            </dd>
                                        </div>
                                    </dl>
                                </article>
                            );
                        })}
                    </div>

                    <div className={styles.economicsFormula}>
                        <div>
                            <span>01 · {t.formula1Title}</span>
                            <strong>{t.formula1Desc}</strong>
                            <code>{t.formula1}</code>
                            <p>{t.formula1Hint}</p>
                        </div>
                        <div>
                            <span>02 · {t.formula2Title}</span>
                            <strong>{t.formula2Desc}</strong>
                            <code>{t.formula2}</code>
                            <p>{t.formula2Hint}</p>
                        </div>
                    </div>

                    <div className={styles.legend}>
                        <span>{t.legend1}</span>
                        <span>{t.legend2}</span>
                        <span>{t.legend3}</span>
                        <span>{t.legend4}</span>
                    </div>

                    <div className={styles.disclaimer}>
                        <p>{t.disclaimer1}</p>
                        <p>{t.disclaimer2}</p>
                    </div>
                </article>
            </div>
        </div>
    );
}

export default TournamentEconomics;
