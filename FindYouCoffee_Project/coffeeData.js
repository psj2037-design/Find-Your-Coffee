export const QUESTIONS = [
    {
        stepLabel: 'QUESTION 01 / 04',
        title: '평소 어떤 맛과 향을 더 좋아하나요?',
        desc: '나에게 맞는 원두와 핸드드립 레시피를 찾기 위한 첫 질문이에요.',
        key: 'flavor',
        options: [
            { value: 'fruity', label: '상큼한 과일 향', sub: '화사하고 산뜻한 여운' },
            { value: 'nutty', label: '고소한 견과류 향', sub: '부드럽고 구수한 밸런스' },
            { value: 'chocolate', label: '진한 초콜릿 향', sub: '묵직하고 깊은 단맛' },
            { value: 'caramel', label: '달콤한 캐러멜 향', sub: '포근하고 은은한 스위트' }
        ]
    },
    {
        stepLabel: 'QUESTION 02 / 04',
        title: '어떤 커피 스타일을 선호하시나요?',
        desc: '즐겨 마시는 커피 무드를 선택해 주세요.',
        key: 'style',
        options: [
            { value: 'handdrip', label: '깔끔한 핸드드립', sub: '원두 본연의 향과 결을 느끼는 추출' },
            { value: 'balanced', label: '부드러운 데일리', sub: '매일 편하게 마시기 좋은 균형감' },
            { value: 'bold', label: '묵직한 바디감', sub: '진하고 힘 있는 한 잔' }
        ]
    },
    {
        stepLabel: 'QUESTION 03 / 04',
        title: '지금 마실 커피의 카페인은 어떤 게 좋을까요?',
        desc: '원하는 취향에 맞춰 핸드드립을 준비합니다.',
        key: 'caffeine',
        options: [
            { value: 'regular', label: '일반 카페인', sub: '또렷한 향미를 즐기는 한 잔' },
            { value: 'mild', label: '순한·디카페인', sub: '부드럽고 부담 없는 추출' }
        ]
    },
    {
        stepLabel: 'QUESTION 04 / 04',
        title: '어느 정도의 로스팅 강도를 원하시나요?',
        desc: '볶음 정도에 따라 산미와 바디감의 결이 달라져요.',
        key: 'roast',
        options: [
            { value: 'light', label: '라이트 로스트', sub: '산뜻한 꽃·과일 뉘앙스 강조' },
            { value: 'medium', label: '미디엄 로스트', sub: '단맛과 고소함의 균형' },
            { value: 'dark', label: '다크 로스트', sub: '짙은 카카오와 묵직한 여운' }
        ]
    }
];

export const BEAN_CATALOG = {
    fruity_handdrip_regular_light: '에티오피아 예가체프',
    fruity_handdrip_regular_medium: '코스타리카 타라주',
    fruity_handdrip_regular_dark: '케냐 AA',
    fruity_handdrip_mild_light: '에티오피아 시다마 디카페인',
    fruity_handdrip_mild_medium: '코스타리카 타라주 디카페인',
    fruity_handdrip_mild_dark: '에티오피아 시다마 디카페인',

    fruity_balanced_regular_light: '에티오피아 시다마',
    fruity_balanced_regular_medium: '르완다 키부',
    fruity_balanced_regular_dark: '케냐 AA',
    fruity_balanced_mild_light: '에티오피아 시다마 디카페인',
    fruity_balanced_mild_medium: '코스타리카 타라주 디카페인',
    fruity_balanced_mild_dark: '코스타리카 타라주 디카페인',

    fruity_bold_regular_light: '케냐 AA',
    fruity_bold_regular_medium: '부룬디 카얀자',
    fruity_bold_regular_dark: '인도네시아 플로레스',
    fruity_bold_mild_light: '에티오피아 시다마 디카페인',
    fruity_bold_mild_medium: '코스타리카 타라주 디카페인',
    fruity_bold_mild_dark: '코스타리카 타라주 디카페인',

    nutty_handdrip_regular_light: '브라질 옐로우 버번',
    nutty_handdrip_regular_medium: '브라질 세라도',
    nutty_handdrip_regular_dark: '온두라스 코판',
    nutty_handdrip_mild_light: '브라질 옐로우 버번 디카페인',
    nutty_handdrip_mild_medium: '브라질 세라도 디카페인',
    nutty_handdrip_mild_dark: '브라질 세라도 디카페인',

    nutty_balanced_regular_light: '브라질 옐로우 버번',
    nutty_balanced_regular_medium: '브라질 세라도',
    nutty_balanced_regular_dark: '인도네시아 만델링',
    nutty_balanced_mild_light: '브라질 옐로우 버번 디카페인',
    nutty_balanced_mild_medium: '브라질 세라도 디카페인',
    nutty_balanced_mild_dark: '브라질 세라도 디카페인',

    nutty_bold_regular_light: '브라질 세라도',
    nutty_bold_regular_medium: '인도네시아 만델링',
    nutty_bold_regular_dark: '베트남 달랏 다크',
    nutty_bold_mild_light: '브라질 옐로우 버번 디카페인',
    nutty_bold_mild_medium: '브라질 세라도 디카페인',
    nutty_bold_mild_dark: '브라질 세라도 디카페인',

    chocolate_handdrip_regular_light: '콜롬비아 우일라',
    chocolate_handdrip_regular_medium: '탄자니아 피베리',
    chocolate_handdrip_regular_dark: '인도네시아 만델링',
    chocolate_handdrip_mild_light: '콜롬비아 수프리모 디카페인',
    chocolate_handdrip_mild_medium: '콜롬비아 수프리모 디카페인',
    chocolate_handdrip_mild_dark: '콜롬비아 수프리모 디카페인',

    chocolate_balanced_regular_light: '콜롬비아 우일라',
    chocolate_balanced_regular_medium: '탄자니아 피베리',
    chocolate_balanced_regular_dark: '페루 카하마르카',
    chocolate_balanced_mild_light: '콜롬비아 수프리모 디카페인',
    chocolate_balanced_mild_medium: '콜롬비아 수프리모 디카페인',
    chocolate_balanced_mild_dark: '콜롬비아 수프리모 디카페인',

    chocolate_bold_regular_light: '탄자니아 피베리',
    chocolate_bold_regular_medium: '인도네시아 만델링',
    chocolate_bold_regular_dark: '수마트라 가요 다크',
    chocolate_bold_mild_light: '콜롬비아 수프리모 디카페인',
    chocolate_bold_mild_medium: '콜롬비아 수프리모 디카페인',
    chocolate_bold_mild_dark: '콜롬비아 수프리모 디카페인',

    caramel_handdrip_regular_light: '과테말라 안티구아',
    caramel_handdrip_regular_medium: '파나마 보케테',
    caramel_handdrip_regular_dark: '엘살바도르 산타아나',
    caramel_handdrip_mild_light: '과테말라 안티구아 디카페인',
    caramel_handdrip_mild_medium: '과테말라 안티구아 디카페인',
    caramel_handdrip_mild_dark: '과테말라 안티구아 디카페인',

    caramel_balanced_regular_light: '과테말라 안티구아',
    caramel_balanced_regular_medium: '과테말라 후에우에테낭고',
    caramel_balanced_regular_dark: '파나마 보케테',
    caramel_balanced_mild_light: '과테말라 안티구아 디카페인',
    caramel_balanced_mild_medium: '과테말라 안티구아 디카페인',
    caramel_balanced_mild_dark: '과테말라 안티구아 디카페인',

    caramel_bold_regular_light: '과테말라 후에우에테낭고',
    caramel_bold_regular_medium: '파나마 보케테',
    caramel_bold_regular_dark: '엘살바도르 산타아나',
    caramel_bold_mild_light: '과테말라 안티구아 디카페인',
    caramel_bold_mild_medium: '과테말라 안티구아 디카페인',
    caramel_bold_mild_dark: '과테말라 안티구아 디카페인'
};

export const BEAN_NOTES = {
    '에티오피아 예가체프': ['베르가못', '백도', '플로럴'],
    '코스타리카 타라주': ['시트러스', '살구', '허니'],
    '케냐 AA': ['블랙커런트', '자몽', '와인산미'],
    '에티오피아 시다마': ['베리', '복숭아', '홍차'],
    '에티오피아 시다마 디카페인': ['복숭아', '베리', '스위트'],
    '코스타리카 타라주 디카페인': ['감귤', '허니', '부드러운 여운'],
    '르완다 키부': ['레몬티', '레드커런트', '브라운슈거'],
    '부룬디 카얀자': ['오렌지블라썸', '라즈베리', '단맛'],
    '인도네시아 플로레스': ['열대과일', '스파이스', '바디감'],
    '브라질 옐로우 버번': ['헤이즐넛', '밀크초콜릿', '고소함'],
    '브라질 세라도': ['땅콩', '아몬드', '구수한 단맛'],
    '브라질 세라도 디카페인': ['아몬드', '구수함', '순한 여운'],
    '브라질 옐로우 버번 디카페인': ['헤이즐넛', '고소함', '부드러운 단맛'],
    '온두라스 코판': ['구운 견과', '토피', '밸런스'],
    '인도네시아 만델링': ['다크초콜릿', '우디', '묵직한 바디'],
    '베트남 달랏 다크': ['로스티 너트', '카카오', '진한 여운'],
    '콜롬비아 우일라': ['밀크초콜릿', '카라멜', '클린컵'],
    '콜롬비아 수프리모 디카페인': ['다크초콜릿', '견과', '부드러움'],
    '탄자니아 피베리': ['다크카카오', '블랙베리', '균형감'],
    '페루 카하마르카': ['초콜릿', '설탕수수', '부드러운 질감'],
    '수마트라 가요 다크': ['스모키 카카오', '허브', '딥 바디'],
    '과테말라 안티구아': ['카라멜', '토피넛', '스파이시'],
    '과테말라 안티구아 디카페인': ['카라멜', '아몬드', '포근한 단맛'],
    '파나마 보케테': ['버터스카치', '자스민', '화사한 단맛'],
    '엘살바도르 산타아나': ['번트카라멜', '구운 아몬드', '단단한 바디'],
    '과테말라 후에우에테낭고': ['메이플', '헤이즐넛', '부드러운 단맛']
};

export function resolveRecommendedBean(currentAnswers) {
    const flavor = currentAnswers.flavor || 'chocolate';
    const style = currentAnswers.style || 'handdrip';
    const caffeine = currentAnswers.caffeine || 'regular';
    const roast = currentAnswers.roast || 'medium';
    const key = `${flavor}_${style}_${caffeine}_${roast}`;
    return BEAN_CATALOG[key] || '콜롬비아 우일라';
}

export function getBeanNotes(beanName) {
    return BEAN_NOTES[beanName] || ['밸런스', '클린컵', '여운'];
}