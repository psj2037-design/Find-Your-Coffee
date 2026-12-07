import { QUESTIONS, resolveRecommendedBean, getBeanNotes } from './coffeeData.js';

const STEP_ITEMS = [
    { num: 1, label: '원두 선택' },
    { num: 2, label: '물 붓기' },
    { num: 3, label: '컵에 따르기' },
    { num: 4, label: '커피 완성' }
];

export function createCoffeeUi({
    onEnterBrew,
    onPourWater,
    onPourCoffee,
    onRestart
}) {
    let screenMode = 'intro';
    let currentPhase = 0;
    let answers = { flavor: null, style: null, caffeine: null, roast: null };
    let selectedBeanName = resolveRecommendedBean(answers);
    let currentQuestionIndex = 0;
    let showSummary = false;

    const styleTag = document.createElement('style');
    styleTag.textContent = `
        @keyframes pulseClickPrompt {
            0%, 100% { opacity: 1; transform: translate(-50%, -50%); }
            50% { opacity: 0.5; transform: translate(-50%, calc(-50% + 2px)); }
        }
    `;
    document.head.appendChild(styleTag);

    const uiLayer = document.createElement('div');
    uiLayer.style.cssText = `
        position: fixed; inset: 0; z-index: 20;
        pointer-events: none; font-family: 'Pretendard Variable', 'Pretendard', 'Saira', sans-serif;
        font-weight: 300;
        min-width: 320px;
    `;
    document.body.appendChild(uiLayer);

    const preBrewBackdrop = document.createElement('div');
    preBrewBackdrop.style.cssText = `
        position: absolute; inset: 0;
        background: rgba(18, 13, 9, 0.56);
        pointer-events: none;
        display: block; opacity: 1;
        transition: opacity 0.6s ease;
    `;
    uiLayer.appendChild(preBrewBackdrop);

    const introOverlay = document.createElement('div');
    introOverlay.style.cssText = `
        position: absolute; inset: 0;
        pointer-events: auto; cursor: pointer;
        display: block; opacity: 1;
        transition: opacity 0.55s ease;
    `;
    introOverlay.innerHTML = `
        <h1 style="
            position: absolute; top: 41%; left: 50%; transform: translate(-50%, -50%);
            margin: 0; font-size: clamp(34px, 6vw, 82px); line-height: 1.08; white-space: nowrap;
            color: #fffaf2; font-family: 'Saira', 'Pretendard Variable', 'Pretendard', sans-serif;
            font-weight: 200; letter-spacing: 0.04em;
        ">Find Your Coffee</h1>
        <div style="
            position: absolute; top: 56%; left: 50%; transform: translate(-50%, -50%);
            padding: 15px 34px; border-radius: 999px; white-space: nowrap;
            background: rgba(42, 30, 21, 0.78);
            border: 1px solid rgba(255, 250, 242, 0.28);
            color: #fffaf2; font-size: clamp(20px, 2.1vw, 24px); font-weight: 400;
            letter-spacing: 0.04em;
            animation: pulseClickPrompt 2.1s ease-in-out infinite;
        ">화면을 클릭해 주세요</div>
    `;
    uiLayer.appendChild(introOverlay);

    const quizOverlay = document.createElement('div');
    quizOverlay.style.cssText = `
        display: none; opacity: 0;
        position: absolute; inset: 0;
        align-items: center; justify-content: center;
        pointer-events: auto; padding: clamp(14px, 3vw, 28px);
        overflow-y: auto;
        transition: opacity 0.6s ease;
    `;
    const quizCard = document.createElement('div');
    quizCard.style.cssText = `
        width: min(840px, 100%);
        max-height: calc(100vh - 28px);
        overflow-y: auto;
        background: rgba(251, 246, 238, 0.95); backdrop-filter: blur(12px);
        border: 1px solid rgba(140, 109, 83, 0.18);
        border-radius: 22px; padding: clamp(24px, 3.8vw, 38px) clamp(24px, 4.2vw, 42px);
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.28); color: #3b2a1d;
    `;
    quizOverlay.appendChild(quizCard);
    uiLayer.appendChild(quizOverlay);

    const brewHud = document.createElement('div');
    brewHud.style.cssText = `
        display: none; opacity: 0;
        position: absolute; inset: 0;
        pointer-events: none; transition: opacity 0.6s ease;
    `;
    brewHud.innerHTML = `
        <div id="brew-steps" style="
            position: absolute; top: clamp(16px, 3.5vh, 36px); left: clamp(14px, 2.5vw, 36px);
            background: rgba(248, 242, 233, 0.8); backdrop-filter: blur(8px);
            border: 1px solid rgba(140, 109, 83, 0.16);
            border-radius: 20px; padding: clamp(16px, 2.4vh, 24px) clamp(18px, 2.3vw, 26px);
            min-width: 195px; max-width: 280px;
            color: #3b2a1d;
        "></div>

        <div id="brew-hint" style="
            position: absolute; top: clamp(16px, 3vh, 28px); left: 50%; transform: translateX(-50%);
            max-width: min(680px, calc(100vw - 560px));
            background: rgba(58, 39, 25, 0.8); color: #fff8ee;
            padding: 11px 22px; border-radius: 999px;
            font-size: clamp(17px, 1.9vw, 20px); font-weight: 400;
            backdrop-filter: blur(6px); text-align: center; line-height: 1.35;
        ">물 붓기 버튼을 눌러 2단계를 시작하세요</div>

        <div id="brew-complete-banner" style="
            display: none; opacity: 0;
            position: absolute; top: clamp(22px, 4vh, 42px); right: clamp(20px, 3vw, 44px);
            max-width: clamp(195px, 26vw, 390px);
            background: rgba(248, 242, 233, 0.8); backdrop-filter: blur(8px);
            border: 1px solid rgba(140, 109, 83, 0.16);
            border-radius: 20px;
            padding: clamp(16px, 2.4vh, 24px) clamp(18px, 2.3vw, 26px);
            text-align: center; color: #3b2a1d;
            transition: opacity 0.45s ease;
        ">
            <span id="brew-used-bean" style="
                font-size: clamp(21px, 2.2vw, 33px); font-weight: 600;
                line-height: 1.22; word-break: keep-all;
            ">
                콜롬비아 우일라
            </span>
        </div>

        <div style="
            position: absolute; right: clamp(14px, 2.5vw, 36px); bottom: clamp(62px, 9.5vh, 84px);
            pointer-events: auto;
        ">
            <button id="btn-pour-water" type="button" style="
                display: none;
                min-width: clamp(140px, 14vw, 270px);
                padding: clamp(18px, 2.5vh, 32px) clamp(24px, 2.8vw, 46px);
                border-radius: 22px; border: none;
                background: #6f4e37; color: #fffaf2;
                font-family: inherit;
                font-size: clamp(21px, 2.2vw, 33px); font-weight: 500; letter-spacing: 0.02em;
                white-space: nowrap;
                cursor: pointer; box-shadow: 0 12px 28px rgba(58, 39, 25, 0.28);
                transition: transform 0.14s ease, background 0.16s ease;
            ">물 붓기</button>
            <button id="btn-pour-coffee" type="button" style="
                display: none;
                min-width: clamp(140px, 14vw, 270px);
                padding: clamp(18px, 2.5vh, 32px) clamp(24px, 2.8vw, 46px);
                border-radius: 22px; border: none;
                background: #6f4e37; color: #fffaf2;
                font-family: inherit;
                font-size: clamp(21px, 2.2vw, 33px); font-weight: 500; letter-spacing: 0.02em;
                white-space: nowrap;
                cursor: pointer; box-shadow: 0 12px 28px rgba(58, 39, 25, 0.28);
                transition: transform 0.14s ease, background 0.16s ease;
            ">컵에 따르기</button>
            <button id="btn-restart-experience" type="button" style="
                display: none;
                min-width: clamp(140px, 14vw, 270px);
                padding: clamp(18px, 2.5vh, 32px) clamp(24px, 2.8vw, 46px);
                border-radius: 22px; border: none;
                background: #6f4e37; color: #fffaf2;
                font-family: inherit;
                font-size: clamp(21px, 2.2vw, 33px); font-weight: 500; letter-spacing: 0.02em;
                white-space: nowrap;
                cursor: pointer; box-shadow: 0 12px 28px rgba(58, 39, 25, 0.28);
                transition: transform 0.14s ease, background 0.16s ease;
            ">다시 체험하기</button>
        </div>

        <div style="
            position: absolute; left: clamp(14px, 2.5vw, 36px); right: clamp(14px, 2.5vw, 36px); bottom: clamp(14px, 2.5vh, 20px);
            display: flex; align-items: center; gap: 14px;
        ">
            <div style="
                flex: 1; height: 8px; border-radius: 999px;
                background: rgba(255, 250, 242, 0.55); overflow: hidden;
                box-shadow: 0 1px 6px rgba(58, 39, 25, 0.12);
            ">
                <div id="brew-progress-fill" style="
                    width: 0%; height: 100%; border-radius: 999px;
                    background: #6f4e37; transition: width 0.12s linear;
                "></div>
            </div>
            <span id="brew-progress-text" style="
                font-size: clamp(18px, 1.9vw, 21px); font-weight: 500; color: #3b2a1d;
                background: rgba(248, 242, 233, 0.82); padding: 5px 14px; border-radius: 999px;
                flex-shrink: 0;
            ">0%</span>
        </div>
    `;
    uiLayer.appendChild(brewHud);

    const stepsEl = brewHud.querySelector('#brew-steps');
    const hintEl = brewHud.querySelector('#brew-hint');
    const completeBannerEl = brewHud.querySelector('#brew-complete-banner');
    const usedBeanEl = brewHud.querySelector('#brew-used-bean');
    const btnPourWater = brewHud.querySelector('#btn-pour-water');
    const btnPourCoffee = brewHud.querySelector('#btn-pour-coffee');
    const btnRestartExperience = brewHud.querySelector('#btn-restart-experience');
    const progressFillEl = brewHud.querySelector('#brew-progress-fill');
    const progressTextEl = brewHud.querySelector('#brew-progress-text');

    function showPreBrewBackdrop() {
        preBrewBackdrop.style.display = 'block';
        requestAnimationFrame(() => {
            preBrewBackdrop.style.opacity = '1';
        });
    }

    function hidePreBrewBackdrop() {
        preBrewBackdrop.style.opacity = '0';
        window.setTimeout(() => {
            if (screenMode === 'brew') {
                preBrewBackdrop.style.display = 'none';
            }
        }, 620);
    }

    function setCompleteBannerVisible(visible) {
        if (visible) {
            usedBeanEl.textContent = selectedBeanName;
            completeBannerEl.style.display = 'block';
            requestAnimationFrame(() => {
                completeBannerEl.style.opacity = '1';
            });
        } else {
            completeBannerEl.style.opacity = '0';
            completeBannerEl.style.display = 'none';
        }
    }

    function syncBrewButtons() {
        btnPourWater.style.display = 'none';
        btnPourCoffee.style.display = 'none';
        btnRestartExperience.style.display = 'none';

        if (screenMode !== 'brew') return;

        if (currentPhase === 0) {
            btnPourWater.style.display = 'inline-block';
        } else if (currentPhase === 2) {
            btnPourCoffee.style.display = 'inline-block';
        } else if (currentPhase === 4) {
            btnRestartExperience.style.display = 'inline-block';
        }
    }

    function updateBrewHud(progressRatio, currentStepNum) {
        const clamped = Math.max(0, Math.min(1, progressRatio));
        const pct = Math.round(clamped * 100);

        stepsEl.innerHTML = STEP_ITEMS.map((item, idx) => {
            const active = item.num === currentStepNum;
            const done = item.num < currentStepNum;
            const badgeBg = active ? '#6f4e37' : done ? '#a68366' : 'rgba(111, 78, 55, 0.16)';
            const badgeColor = active || done ? '#fffaf2' : '#5c4738';
            const textColor = active ? '#2e1e12' : '#6e5a49';
            const fontWeight = active ? '600' : '400';

            return `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="
                        width: 30px; height: 30px; border-radius: 50%;
                        background: ${badgeBg}; color: ${badgeColor};
                        display: flex; align-items: center; justify-content: center;
                        font-size: 16px; font-weight: 500; flex-shrink: 0;
                    ">${item.num}</div>
                    <div style="font-size: clamp(18px, 1.9vw, 21px); color: ${textColor}; font-weight: ${fontWeight}; white-space: nowrap;">
                        ${item.label}
                    </div>
                </div>
                ${idx < STEP_ITEMS.length - 1 ? `
                    <div style="width: 2px; height: 15px; background: rgba(111, 78, 55, 0.22); margin: 4px 0 4px 14px;"></div>
                ` : ''}
            `;
        }).join('');

        progressFillEl.style.width = `${pct}%`;
        progressTextEl.textContent = `${pct}%`;
    }

    function renderQuizCard() {
        if (!showSummary) {
            const q = QUESTIONS[currentQuestionIndex];
            const selected = answers[q.key];
            const hasSelection = selected !== null;
            const progressBars = QUESTIONS.map((_, idx) => {
                const filled = idx <= currentQuestionIndex;
                return `<div style="flex: 1; height: 5px; border-radius: 999px; background: ${filled ? '#6f4e37' : '#e3d5c5'};"></div>`;
            }).join('');

            quizCard.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 16px;">
                    <span style="font-size: 13px; font-weight: 500; letter-spacing: 0.08em; color: #8c6d53;">${q.stepLabel}</span>
                    <div style="display: flex; gap: 6px; width: 136px;">${progressBars}</div>
                </div>
                <h2 style="margin: 0 0 8px; font-size: clamp(22px, 2.8vw, 29px); font-weight: 600; line-height: 1.3; color: #3b2a1d;">${q.title}</h2>
                <p style="margin: 0 0 22px; font-size: clamp(14px, 1.6vw, 16px); font-weight: 300; line-height: 1.5; color: #6e5a49;">${hasSelection ? q.desc : '보기를 하나 선택한 뒤 다음으로 넘어가 주세요.'}</p>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(156px, 1fr)); gap: 12px; margin-bottom: 26px;">
                    ${q.options.map((opt) => {
                        const active = hasSelection && opt.value === selected;
                        return `
                            <button type="button" class="quiz-choice" data-val="${opt.value}" style="
                                text-align: left; padding: 16px; border-radius: 16px;
                                border: 1.5px solid ${active ? '#6f4e37' : '#e2d3c1'};
                                background: ${active ? '#f2e5d5' : '#ffffff'};
                                color: #3b2a1d; font-family: inherit; cursor: pointer; transition: all 0.15s ease;
                            ">
                                <div style="font-size: 16px; font-weight: 500; margin-bottom: 5px;">${opt.label}</div>
                                <div style="font-size: 13.5px; font-weight: 400; color: #7c6857; line-height: 1.45;">${opt.sub}</div>
                            </button>
                        `;
                    }).join('')}
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
                    <button id="quiz-prev" type="button" ${currentQuestionIndex === 0 ? 'disabled' : ''} style="
                        padding: 11px 18px; border-radius: 12px; border: 1px solid #d7c5b2;
                        background: #fff; color: ${currentQuestionIndex === 0 ? '#b8a999' : '#5c4738'};
                        font-family: inherit; font-size: 14.5px; font-weight: 400; cursor: ${currentQuestionIndex === 0 ? 'default' : 'pointer'};
                    ">← 이전</button>
                    <button id="quiz-next" type="button" ${hasSelection ? '' : 'disabled'} style="
                        padding: 13px 24px; border-radius: 12px; border: none;
                        background: ${hasSelection ? '#6f4e37' : '#c8b8a8'};
                        color: #fffaf2; font-family: inherit; font-size: 15.5px; font-weight: 500;
                        cursor: ${hasSelection ? 'pointer' : 'not-allowed'};
                        box-shadow: ${hasSelection ? '0 6px 16px rgba(111, 78, 55, 0.25)' : 'none'};
                        transition: all 0.15s ease;
                    ">${currentQuestionIndex === QUESTIONS.length - 1 ? '추천 원두 확인 →' : '다음 →'}</button>
                </div>
            `;

            quizCard.querySelectorAll('.quiz-choice').forEach((btn) => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    answers[q.key] = btn.dataset.val;
                    renderQuizCard();
                });
            });

            quizCard.querySelector('#quiz-prev').addEventListener('click', (e) => {
                e.stopPropagation();
                if (currentQuestionIndex > 0) {
                    currentQuestionIndex -= 1;
                    renderQuizCard();
                }
            });

            quizCard.querySelector('#quiz-next').addEventListener('click', (e) => {
                e.stopPropagation();
                if (answers[q.key] === null) return;
                if (currentQuestionIndex < QUESTIONS.length - 1) {
                    currentQuestionIndex += 1;
                } else {
                    showSummary = true;
                }
                renderQuizCard();
            });
        } else {
            const beanName = resolveRecommendedBean(answers);
            const noteTags = getBeanNotes(beanName);
            selectedBeanName = beanName;
            quizCard.innerHTML = `
                <div style="font-size: 13px; font-weight: 500; letter-spacing: 0.08em; color: #8c6d53; margin-bottom: 10px;">
                    YOUR COFFEE RECIPE
                </div>
                <h2 style="margin: 0 0 14px; font-size: clamp(22px, 2.8vw, 29px); font-weight: 600; line-height: 1.3; color: #3b2a1d;">
                    추천 원두 · ${beanName}
                </h2>
                <div style="display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 24px;">
                    ${noteTags.map((note) => `
                        <span style="
                            padding: 7px 14px; border-radius: 999px;
                            background: #f2e5d5; border: 1px solid #dfd0be;
                            color: #5c4738; font-size: 13.5px; font-weight: 400;
                        ">#${note}</span>
                    `).join('')}
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
                    <button id="quiz-reset" type="button" style="
                        padding: 12px 20px; border-radius: 12px; border: 1px solid #d7c5b2;
                        background: #fff; color: #5c4738; font-family: inherit; font-size: 14.5px; font-weight: 400; cursor: pointer;
                    ">다시 선택</button>
                    <button id="enter-brew" type="button" style="
                        padding: 14px 26px; border-radius: 12px; border: none;
                        background: #6f4e37; color: #fffaf2; font-family: inherit; font-size: 15.5px; font-weight: 500;
                        cursor: pointer; box-shadow: 0 6px 16px rgba(111, 78, 55, 0.25);
                    ">핸드드립 체험 시작 →</button>
                </div>
            `;

            quizCard.querySelector('#quiz-reset').addEventListener('click', (e) => {
                e.stopPropagation();
                answers = { flavor: null, style: null, caffeine: null, roast: null };
                showSummary = false;
                currentQuestionIndex = 0;
                renderQuizCard();
            });

            quizCard.querySelector('#enter-brew').addEventListener('click', (e) => {
                e.stopPropagation();
                selectedBeanName = beanName;
                screenMode = 'brew';
                currentPhase = 0;
                setCompleteBannerVisible(true);
                hidePreBrewBackdrop();

                quizOverlay.style.pointerEvents = 'none';
                quizOverlay.style.opacity = '0';

                brewHud.style.display = 'block';
                updateBrewHud(0, 2);
                hintEl.textContent = '물 붓기 버튼을 눌러 2단계를 시작하세요';
                syncBrewButtons();
                requestAnimationFrame(() => {
                    brewHud.style.opacity = '1';
                });

                window.setTimeout(() => {
                    if (screenMode === 'brew') {
                        quizOverlay.style.display = 'none';
                    }
                }, 620);

                onEnterBrew?.();
            });
        }
    }

    function openQuizFromIntro() {
        if (screenMode !== 'intro') return;
        screenMode = 'quiz';
        answers = { flavor: null, style: null, caffeine: null, roast: null };
        currentQuestionIndex = 0;
        showSummary = false;

        introOverlay.style.pointerEvents = 'none';
        introOverlay.style.opacity = '0';

        quizOverlay.style.display = 'flex';
        quizOverlay.style.pointerEvents = 'auto';
        renderQuizCard();
        requestAnimationFrame(() => {
            quizOverlay.style.opacity = '1';
        });

        window.setTimeout(() => {
            if (screenMode === 'quiz') {
                introOverlay.style.display = 'none';
            }
        }, 580);
    }

    introOverlay.addEventListener('click', (e) => {
        e.stopPropagation();
        openQuizFromIntro();
    });

    btnPourWater.addEventListener('click', (e) => {
        e.stopPropagation();
        onPourWater?.();
    });

    btnPourCoffee.addEventListener('click', (e) => {
        e.stopPropagation();
        onPourCoffee?.();
    });

    btnRestartExperience.addEventListener('click', (e) => {
        e.stopPropagation();
        screenMode = 'intro';
        currentPhase = 0;
        answers = { flavor: null, style: null, caffeine: null, roast: null };
        selectedBeanName = resolveRecommendedBean(answers);
        currentQuestionIndex = 0;
        showSummary = false;

        setCompleteBannerVisible(false);
        updateBrewHud(0, 2);
        hintEl.textContent = '물 붓기 버튼을 눌러 2단계를 시작하세요';
        syncBrewButtons();

        quizOverlay.style.pointerEvents = 'none';
        quizOverlay.style.opacity = '0';
        quizOverlay.style.display = 'none';

        brewHud.style.opacity = '0';
        brewHud.style.display = 'none';

        showPreBrewBackdrop();

        introOverlay.style.display = 'block';
        introOverlay.style.pointerEvents = 'auto';
        requestAnimationFrame(() => {
            introOverlay.style.opacity = '1';
        });

        onRestart?.();
    });

    updateBrewHud(0, 2);

    return {
        getScreenMode: () => screenMode,
        setPhase: (phase) => {
            currentPhase = phase;
            syncBrewButtons();
        },
        setHint: (text) => {
            hintEl.textContent = text;
        },
        updateBrewHud,
        showCompleteBanner: () => setCompleteBannerVisible(true)
    };
}