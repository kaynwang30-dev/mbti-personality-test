/**
 * MBTI 16型人格测试题库
 * 
 * 维度说明：
 * - EI: 外向(E) vs 内向(I)
 * - SN: 感觉(S) vs 直觉(N)
 * - TF: 思维(T) vs 情感(F)
 * - JP: 判断(J) vs 知觉(P)
 * 
 * 计分规则：
 * - 每道题有两个选项 A 和 B
 * - scoreA 表示选 A 时给哪个维度加分
 * - scoreB 表示选 B 时给哪个维度加分
 */

// =============================================
// 简易版题库 - 28题（每个维度7题）
// =============================================
const simpleQuestions = [
    // ---- E/I 维度 (第1-7题) ----
    {
        id: 1,
        dimension: 'EI',
        question: '认识你的人会如何形容你？',
        optionA: '外向开朗，喜欢社交，容易和人打成一片',
        optionB: '安静内敛，更喜欢独处或小圈子交流',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 2,
        dimension: 'EI',
        question: '下列哪种场景更吸引你？',
        optionA: '和朋友一起去热闹的社交场合、派对或聚会',
        optionB: '待在家中和亲密的人做些特别的事，比如看电影、享受美食',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 3,
        dimension: 'EI',
        question: '你倾向拥有怎样的社交圈？',
        optionA: '很多认识的人和亲密的朋友，社交圈广泛',
        optionB: '一些很亲密的朋友和少量认识的人',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 4,
        dimension: 'EI',
        question: '参加社交聚会时，你通常是什么状态？',
        optionA: '越到后面越有活力，往往是最晚离开的那个',
        optionB: '待一会儿就觉得疲惫，想早点回家充电',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 5,
        dimension: 'EI',
        question: '你更倾向从哪里获得力量和能量？',
        optionA: '与朋友交流互动，社交让我充满活力',
        optionB: '独处和自我反思，安静的时光让我恢复能量',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 6,
        dimension: 'EI',
        question: '在约会或新环境中，你通常：',
        optionA: '整体来说很健谈，主动找话题聊天',
        optionB: '比较安静保留，等到觉得舒服了才开始说话',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 7,
        dimension: 'EI',
        question: '你过去遇到新朋友的方式通常是：',
        optionA: '在公开场合，如工作、聚会、活动中主动结识',
        optionB: '通过私人渠道，如亲密朋友介绍或网络社交',
        scoreA: 'E',
        scoreB: 'I'
    },

    // ---- S/N 维度 (第8-14题) ----
    {
        id: 8,
        dimension: 'SN',
        question: '与朋友聊天时，你更喜欢讨论的话题是：',
        optionA: '未来的各种可能性，关于改进和发明事物的想法',
        optionB: '实际的、具体的"此时此地"的事物，比如即将进行的旅行',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 9,
        dimension: 'SN',
        question: '你倾向通过哪种方式获取和处理信息？',
        optionA: '对可能发生之事的想象和直觉预感',
        optionB: '对目前状况的实际观察和具体经验',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 10,
        dimension: 'SN',
        question: '你更相信哪一个？',
        optionA: '自己的直觉和第六感',
        optionB: '直接的观察和现有的经验数据',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 11,
        dimension: 'SN',
        question: '当面对一件事情时，你倾向于：',
        optionA: '先纵观全局，关注整体框架和可能性',
        optionB: '先掌握细节，注重实际情况和具体数据',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 12,
        dimension: 'SN',
        question: '你认为自己是哪种类型的人？',
        optionA: '与其活在现实中，不如活在想象和可能性里',
        optionB: '与其活在想象里，不如踏踏实实活在现实中',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 13,
        dimension: 'SN',
        question: '处于一段关系或项目中时，你倾向认为：',
        optionA: '永远有改进的空间，喜欢寻找更好的方法',
        optionB: '如果没有出问题，就不需要改变',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 14,
        dimension: 'SN',
        question: '如果你是老师，你更愿意教：',
        optionA: '涉及理论和抽象概念的课程',
        optionB: '以事实和实践为主的课程',
        scoreA: 'N',
        scoreB: 'S'
    },

    // ---- T/F 维度 (第15-21题) ----
    {
        id: 15,
        dimension: 'TF',
        question: '哪种特质更像你？',
        optionA: '友善而仁慈，重视和谐的人际关系',
        optionB: '冷静而理智，注重逻辑和公正',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 16,
        dimension: 'TF',
        question: '当和朋友产生分歧时，你通常会：',
        optionA: '尽量避免伤害对方感情，如果会伤害到对方就选择不说',
        optionB: '直言不讳，因为对的就是对的，逻辑最重要',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 17,
        dimension: 'TF',
        question: '你倾向如何做决定？',
        optionA: '首先考虑内心的感受和价值观，然后再看逻辑',
        optionB: '首先依据逻辑分析，然后才考虑情感因素',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 18,
        dimension: 'TF',
        question: '你比较能够察觉到：',
        optionA: '当人们需要情感上的支持和关怀时',
        optionB: '当人们的言行不合逻辑或存在矛盾时',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 19,
        dimension: 'TF',
        question: '当受到情感上的伤害时：',
        optionA: '你通常让自己的情绪深陷其中，很难抽身出来',
        optionB: '虽然觉得受伤，但一旦想通，会很快从阴影中走出来',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 20,
        dimension: 'TF',
        question: '在人际交往中，你更看重：',
        optionA: '情感上的共鸣：表达关爱，对他人的需求敏感',
        optionB: '智慧上的交流：讨论重要的观点，客观地辩论',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 21,
        dimension: 'TF',
        question: '别人更容易认为你是一个：',
        optionA: '重感情的人，温暖体贴',
        optionB: '很理性的人，逻辑清晰',
        scoreA: 'F',
        scoreB: 'T'
    },

    // ---- J/P 维度 (第22-28题) ----
    {
        id: 22,
        dimension: 'JP',
        question: '关于约会或行程安排，你更偏好：',
        optionA: '事先知道详细行程：去哪里、有谁、待多久、如何打扮',
        optionB: '让事情自然发生，不做太多事先计划',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 23,
        dimension: 'JP',
        question: '如果约定好了见面时间：',
        optionA: '如果对方迟到了，你会很不高兴',
        optionB: '一点都不在乎，因为你自己也常常迟到',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 24,
        dimension: 'JP',
        question: '哪个更常见？',
        optionA: '你准时出席而其他人迟到',
        optionB: '其他人都准时而你迟到',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 25,
        dimension: 'JP',
        question: '你选择的生活方式充满着：',
        optionA: '日程表和计划安排，一切井井有条',
        optionB: '自然发生和弹性，随性而为',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 26,
        dimension: 'JP',
        question: '朋友临时邀你出国度假，前一天才通知，你会：',
        optionA: '必须先检查你的时间表和安排',
        optionB: '立刻收拾行装，说走就走！',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 27,
        dimension: 'JP',
        question: '你是哪种类型的人？',
        optionA: '喜欢下定决心做出最终结论，事情有个了结',
        optionB: '保持开放选择，持续收集信息，不急于下结论',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 28,
        dimension: 'JP',
        question: '你是哪种做事风格？',
        optionA: '喜欢在一段时间专注于一件事情直到完成',
        optionB: '享受同时进行好几件事情，多线程操作',
        scoreA: 'J',
        scoreB: 'P'
    }
];


// =============================================
// 深度版题库 - 70题（每个维度约17-18题）
// =============================================
const deepQuestions = [
    // ==== E/I 维度 (第1-18题) ====
    {
        id: 1,
        dimension: 'EI',
        question: '你更倾向从哪里获得内在的力量和能量？',
        optionA: '朋友和家人的陪伴让我充满活力',
        optionB: '个人的内心想法和独处让我恢复能量',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 2,
        dimension: 'EI',
        question: '大多数人会怎么评价你？',
        optionA: '非常坦诚开放，是个外向的人',
        optionB: '重视自我隐私，是个内敛的人',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 3,
        dimension: 'EI',
        question: '在社交场合中，你经常会感到：',
        optionA: '与大多数人都能从容交谈，游刃有余',
        optionB: '与某些人很难打开话匣子和保持对话',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 4,
        dimension: 'EI',
        question: '你能否滔滔不绝地与人聊天？',
        optionA: '几乎跟任何人都可以畅聊起来',
        optionB: '只限于跟我有共同兴趣或熟悉的人',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 5,
        dimension: 'EI',
        question: '你通常的社交方式是：',
        optionA: '与人容易混熟，很快就能打成一片',
        optionB: '比较沉静和矜持，需要时间才能熟悉',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 6,
        dimension: 'EI',
        question: '在一大群人当中，通常是：',
        optionA: '你主动介绍大家互相认识',
        optionB: '别人介绍你给其他人认识',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 7,
        dimension: 'EI',
        question: '你刚认识的朋友能否说出你的兴趣爱好？',
        optionA: '马上就可以，因为我很快会分享',
        optionB: '要等他们真正了解我之后才可以',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 8,
        dimension: 'EI',
        question: '你喜欢花更多空闲时间：',
        optionA: '和别人在一起，参加各种社交活动',
        optionB: '一个人独处，享受自己的空间',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 9,
        dimension: 'EI',
        question: '你认为别人一般需要多久才能真正认识你？',
        optionA: '很短的时间就能了解我的为人',
        optionB: '要花很长时间才能真正认识我',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 10,
        dimension: 'EI',
        question: '电话铃声突然响起或类似突发事件，你习惯：',
        optionA: '最先做出回应，马上接听或处理',
        optionB: '先观察一下情况，不急于回应',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 11,
        dimension: 'EI',
        question: '在聚会中，你通常会选择：',
        optionA: '参与大家的集体谈话，活跃气氛',
        optionB: '和你很熟的人在角落单独聊天',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 12,
        dimension: 'EI',
        question: '你是否容易让人了解？',
        optionA: '是的，我比较开放透明',
        optionB: '不太容易，我比较难以被了解',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 13,
        dimension: 'EI',
        question: '和很多人一起时，你是否经常感到孤独或疏离？',
        optionA: '很少，人群让我感到舒适和快乐',
        optionB: '有时会这样，即使周围都是人我也可能感到孤独',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 14,
        dimension: 'EI',
        question: '业余时间里你更倾向于：',
        optionA: '与一群人积极交往，参加聚会、购物等活动',
        optionB: '独自呆着比较舒服，看书或做自己的事',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 15,
        dimension: 'EI',
        question: '当遇到第一次见面的人对你很热情时：',
        optionA: '很高兴，情绪会被感染，并对其产生好感',
        optionB: '热情回应，但心中有些疑虑和保留',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 16,
        dimension: 'EI',
        question: '你更习惯于站在人群中的什么位置？',
        optionA: '中心位置，喜欢成为注意力焦点',
        optionB: '不显眼的位置，做安静的观察者',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 17,
        dimension: 'EI',
        question: '你喜欢独自享受空闲时光，还是在热闹的环境中放松？',
        optionA: '更喜欢在热闘的环境中和朋友一起放松',
        optionB: '喜欢一个人独自享受，或在安静的环境中放松',
        scoreA: 'E',
        scoreB: 'I'
    },
    {
        id: 18,
        dimension: 'EI',
        question: '当你要做一个重要决定时：',
        optionA: '喜欢和别人讨论，听取各方意见',
        optionB: '更喜欢自己独立思考，想清楚了再行动',
        scoreA: 'E',
        scoreB: 'I'
    },

    // ==== S/N 维度 (第19-35题) ====
    {
        id: 19,
        dimension: 'SN',
        question: '你更倾向于关注：',
        optionA: '未来的可能性和潜在的机会',
        optionB: '当下的现实情况和具体事实',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 20,
        dimension: 'SN',
        question: '如果你是一位老师，你更愿意教：',
        optionA: '涉及理论、概念和抽象思维的课程',
        optionB: '以事实为主、注重实践的课程',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 21,
        dimension: 'SN',
        question: '你通常和哪类人相处得更好？',
        optionA: '富有想象力、喜欢讨论创意和可能性的人',
        optionB: '注重现实、脚踏实地做事的人',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 22,
        dimension: 'SN',
        question: '你希望自己被看作是：',
        optionA: '一个有创意的发明家或思想者',
        optionB: '一个可靠的实干家',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 23,
        dimension: 'SN',
        question: '你喜欢和哪类人打交道？',
        optionA: '常有出人意料想法和新奇观点的人',
        optionB: '按照常理行事、稳重可靠的人',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 24,
        dimension: 'SN',
        question: '你看肥皂剧或电影时会很投入吗？',
        optionA: '不太会，我更关注剧情背后的意义和隐喻',
        optionB: '是的，我会被具体的情节和人物深深吸引',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 25,
        dimension: 'SN',
        question: '你是否热衷于猎奇和掌握新概念？',
        optionA: '是的，新的理论和概念让我兴奋',
        optionB: '不太热衷，我更注重实用和已验证的知识',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 26,
        dimension: 'SN',
        question: '你经常考虑人类与社会的深层问题吗？',
        optionA: '是的，我经常思考大问题和深层意义',
        optionB: '不太会，我更关注身边具体的事情',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 27,
        dimension: 'SN',
        question: '当你考虑一件事情时：',
        optionA: '容易陷入对未来各种可能性的推测',
        optionB: '更多关注眼前的现实目标和可行方案',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 28,
        dimension: 'SN',
        question: '比起对现实细节的把握，你更擅长：',
        optionA: '宏观思考，看到大局和趋势',
        optionB: '对细节的关注和精确把控',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 29,
        dimension: 'SN',
        question: '和朋友闲聊时，你更愿意聊：',
        optionA: '关于理想、梦想和"如果……会怎样"的话题',
        optionB: '关于实际生活、近期计划和具体经历的事情',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 30,
        dimension: 'SN',
        question: '你觉得自己更像：',
        optionA: '一个梦想家——总是在想象各种可能',
        optionB: '一个实践者——更注重把事情做成',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 31,
        dimension: 'SN',
        question: '面对问题时，你更依赖于：',
        optionA: '直觉和灵感，有时候答案会"突然冒出来"',
        optionB: '过去的经验和已知的事实数据',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 32,
        dimension: 'SN',
        question: '你更喜欢阅读或观看：',
        optionA: '科幻、奇幻类作品，充满想象力',
        optionB: '纪实、传记类作品，反映真实世界',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 33,
        dimension: 'SN',
        question: '解决问题时，比起使用新方法，你更：',
        optionA: '喜欢尝试创新的方法，即使有风险',
        optionB: '倾向使用熟悉的方法，更有把握',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 34,
        dimension: 'SN',
        question: '你的思维方式更倾向于：',
        optionA: '跳跃性思维，善于联想和类比',
        optionB: '线性思维，按步骤一步步推进',
        scoreA: 'N',
        scoreB: 'S'
    },
    {
        id: 35,
        dimension: 'SN',
        question: '面对一个新项目，你首先关注的是：',
        optionA: '这个项目的愿景和创新之处',
        optionB: '具体的实施步骤和现实可行性',
        scoreA: 'N',
        scoreB: 'S'
    },

    // ==== T/F 维度 (第36-53题) ====
    {
        id: 36,
        dimension: 'TF',
        question: '当你不同意朋友的想法时：',
        optionA: '你尽可能避免伤害对方的感情，选择委婉表达',
        optionB: '你会直言不讳把事实和逻辑告诉对方',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 37,
        dimension: 'TF',
        question: '你更多时候是：',
        optionA: '让情感引导理智，跟着感觉走',
        optionB: '让理智驾驭情感，用头脑做判断',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 38,
        dimension: 'TF',
        question: '你觉得自己的性格更接近：',
        optionA: '热情而敏感，容易被他人的情绪感染',
        optionB: '逻辑清晰而明确，注重客观分析',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 39,
        dimension: 'TF',
        question: '对于被批评，你通常：',
        optionA: '先考虑自己的感受，会感到受伤',
        optionB: '先考虑批评是否合理和有逻辑',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 40,
        dimension: 'TF',
        question: '你不会因为害怕伤害别人的感情而有失客观：',
        optionA: '不对，我确实会为了保护他人感受而委曲求全',
        optionB: '是的，客观和公正对我来说比感情更重要',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 41,
        dimension: 'TF',
        question: '你容易被强烈的情感影响吗？',
        optionA: '是的，我的情感比较丰富且容易被触动',
        optionB: '不太会，我能保持理性和冷静',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 42,
        dimension: 'TF',
        question: '你生来具有很强的责任感吗？',
        optionA: '我的责任感更多基于对他人的关怀',
        optionB: '我的责任感更多基于对原则和规则的坚守',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 43,
        dimension: 'TF',
        question: '在团队合作中，你更看重：',
        optionA: '团队成员之间的和谐氛围和情感联系',
        optionB: '工作效率和任务的逻辑推进',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 44,
        dimension: 'TF',
        question: '当朋友遇到困难向你倾诉时，你通常：',
        optionA: '先倾听和共情，让对方感受到被理解',
        optionB: '先分析问题，帮对方理清思路找到解决方案',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 45,
        dimension: 'TF',
        question: '你更倾向于做一个：',
        optionA: '随和、包容的人，很少质疑和指责他人',
        optionB: '直言不讳的人，发现错误就会直接指出',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 46,
        dimension: 'TF',
        question: '对于应酬中逢场作戏、圆融社交的人：',
        optionA: '不太理解，觉得真诚最重要',
        optionB: '可以理解，只要目的是有益的',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 47,
        dimension: 'TF',
        question: '你觉得在做决策时，什么更重要？',
        optionA: '考虑决策对相关人员的情感影响',
        optionB: '分析利弊和可能的结果',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 48,
        dimension: 'TF',
        question: '你更能够接受哪种说法？',
        optionA: '"有些事情用心去感受就好了"',
        optionB: '"用数据和事实说话，凭感觉不靠谱"',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 49,
        dimension: 'TF',
        question: '当需要给出负面反馈时，你会：',
        optionA: '非常在意措辞，尽量让对方不那么难受',
        optionB: '直接客观地陈述事实，不掺杂太多情感修饰',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 50,
        dimension: 'TF',
        question: '相对于解决问题的结果，你更注重：',
        optionA: '解决过程中人与人之间的关系和感受',
        optionB: '解决过程的方法和效率',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 51,
        dimension: 'TF',
        question: '你更看重哪种品质？',
        optionA: '善良、温暖和同理心',
        optionB: '公正、理性和客观',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 52,
        dimension: 'TF',
        question: '你在观看电影或阅读故事时：',
        optionA: '容易被角色的情感所打动，感同身受',
        optionB: '更多在分析剧情逻辑和角色动机',
        scoreA: 'F',
        scoreB: 'T'
    },
    {
        id: 53,
        dimension: 'TF',
        question: '你认为在工作中更重要的是：',
        optionA: '营造良好的人际关系和团队氛围',
        optionB: '建立清晰的流程和达成目标',
        scoreA: 'F',
        scoreB: 'T'
    },

    // ==== J/P 维度 (第54-70题) ====
    {
        id: 54,
        dimension: 'JP',
        question: '当你某天想外出时，你会：',
        optionA: '事先计划要做什么、什么时候做',
        optionB: '说走就走，随机应变',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 55,
        dimension: 'JP',
        question: '你认为自己是哪种人？',
        optionA: '比较有条理的人，做事有计划',
        optionB: '比较随兴所至的人，喜欢灵活应对',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 56,
        dimension: 'JP',
        question: '你喜欢怎样的工作方式？',
        optionA: '有部署、有节奏的工作安排',
        optionB: '有灵活性、较为松散的工作方式',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 57,
        dimension: 'JP',
        question: '按日程表办事对你来说：',
        optionA: '正合我意，让我感觉踏实和高效',
        optionB: '束缚了我，让我感觉不自由',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 58,
        dimension: 'JP',
        question: '处理多项事务时，你更喜欢：',
        optionA: '按照计划有序推进，一件一件来',
        optionB: '随兴致来，灵活安排先后顺序',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 59,
        dimension: 'JP',
        question: '你有一个约见，你是习惯：',
        optionA: '事先周密准备，不做准备会不安心',
        optionB: '随机应变，临场发挥往往效果更好',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 60,
        dimension: 'JP',
        question: '你认为遵守既定规则是否重要？',
        optionA: '是的，规则给生活和工作带来秩序',
        optionB: '过于遵守规则容易丧失良机，灵活更重要',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 61,
        dimension: 'JP',
        question: '你有时会心血来潮做一件事情吗？',
        optionA: '极少会这样，我的行为大多是经过考虑的',
        optionB: '是的，经常跟着感觉突然行动',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 62,
        dimension: 'JP',
        question: '你坚信怎样的决定才是好决定？',
        optionA: '深思熟虑、周密计划后做出的决定',
        optionB: '灵活变通、可以随时调整的决定',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 63,
        dimension: 'JP',
        question: '把东西收拾得有条理、整整齐齐：',
        optionA: '是的，这让我感到舒适和满足',
        optionB: '不一定，我习惯自由自在和随意',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 64,
        dimension: 'JP',
        question: '你能够很好地控制自己的欲望和外部诱惑吗？',
        optionA: '是的，我的自律性比较强',
        optionB: '更多时候我会不由自主地跟随兴趣',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 65,
        dimension: 'JP',
        question: '你喜欢立刻行动还是反复斟酌各种选择？',
        optionA: '我喜欢定好方向后果断行动',
        optionB: '我更习惯先充分了解各种选择再决定',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 66,
        dimension: 'JP',
        question: '在旅行时，你更喜欢：',
        optionA: '事先规划好行程，知道每天该做什么',
        optionB: '随兴致行走，享受未知的惊喜',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 67,
        dimension: 'JP',
        question: '面对 deadline 时，你通常：',
        optionA: '提前完成，不喜欢最后一刻赶工',
        optionB: '往往临近截止日期才会爆发出行动力',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 68,
        dimension: 'JP',
        question: '你的决定大多基于：',
        optionA: '事前的计划和系统分析',
        optionB: '当下的感觉和瞬间的判断',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 69,
        dimension: 'JP',
        question: '你偏好怎样的生活节奏？',
        optionA: '科学合理的安排和有毅力的执行',
        optionB: '没什么压力，让一切自然发生，时间弹性大',
        scoreA: 'J',
        scoreB: 'P'
    },
    {
        id: 70,
        dimension: 'JP',
        question: '面对一个复杂问题，你更倾向：',
        optionA: '快速做出决定，然后按计划执行到底',
        optionB: '保持选择的开放性，随时根据新信息调整',
        scoreA: 'J',
        scoreB: 'P'
    }
];


// =============================================
// 计分引擎
// =============================================
class MBTIScorer {
    constructor() {
        this.reset();
    }

    reset() {
        this.scores = {
            E: 0, I: 0,
            S: 0, N: 0,
            T: 0, F: 0,
            J: 0, P: 0
        };
        this.answers = {};
    }

    /**
     * 记录一道题的答案
     * @param {Object} question - 题目对象
     * @param {string} choice - 'A' 或 'B'
     */
    recordAnswer(question, choice) {
        // 先撤销之前的答案（如果有的话）
        if (this.answers[question.id]) {
            const prevChoice = this.answers[question.id];
            const prevScore = prevChoice === 'A' ? question.scoreA : question.scoreB;
            this.scores[prevScore]--;
        }

        // 记录新答案
        this.answers[question.id] = choice;
        const newScore = choice === 'A' ? question.scoreA : question.scoreB;
        this.scores[newScore]++;
    }

    /**
     * 获取当前的维度百分比
     * @returns {Object} 各维度的百分比
     */
    getDimensionPercentages() {
        const getPercent = (a, b) => {
            const total = this.scores[a] + this.scores[b];
            if (total === 0) return { left: 50, right: 50 };
            return {
                left: Math.round((this.scores[a] / total) * 100),
                right: Math.round((this.scores[b] / total) * 100)
            };
        };

        return {
            EI: getPercent('E', 'I'),
            SN: getPercent('S', 'N'),
            TF: getPercent('T', 'F'),
            JP: getPercent('J', 'P')
        };
    }

    /**
     * 获取最终的MBTI类型
     * @returns {string} 如 'INTJ', 'ENFP' 等
     */
    getResult() {
        const type = [
            this.scores.E >= this.scores.I ? 'E' : 'I',
            this.scores.S >= this.scores.N ? 'S' : 'N',
            this.scores.T >= this.scores.F ? 'T' : 'F',
            this.scores.J >= this.scores.P ? 'J' : 'P'
        ].join('');

        // 若完全相等，MBTI 惯例偏向 I, N, F, P
        const finalType = [
            this.scores.E > this.scores.I ? 'E' : 'I',
            this.scores.N > this.scores.S ? 'N' : (this.scores.S > this.scores.N ? 'S' : 'N'),
            this.scores.F > this.scores.T ? 'F' : (this.scores.T > this.scores.F ? 'T' : 'F'),
            this.scores.P > this.scores.J ? 'P' : (this.scores.J > this.scores.P ? 'J' : 'P')
        ].join('');

        return finalType;
    }

    /**
     * 获取详细的得分结果
     * @returns {Object} 完整的结果数据
     */
    getDetailedResult() {
        const percentages = this.getDimensionPercentages();
        const type = this.getResult();
        
        return {
            type: type,
            scores: { ...this.scores },
            percentages: percentages,
            answeredCount: Object.keys(this.answers).length
        };
    }

    /**
     * 检查是否所有题目都已作答
     * @param {number} totalQuestions - 总题数
     * @returns {boolean}
     */
    isComplete(totalQuestions) {
        return Object.keys(this.answers).length >= totalQuestions;
    }
}


// =============================================
// 维度标签映射
// =============================================
const dimensionLabels = {
    'EI': { name: 'E / I 维度', desc: '能量来源：外向 vs 内向' },
    'SN': { name: 'S / N 维度', desc: '信息获取：感觉 vs 直觉' },
    'TF': { name: 'T / F 维度', desc: '决策方式：思维 vs 情感' },
    'JP': { name: 'J / P 维度', desc: '生活态度：判断 vs 知觉' }
};

// 导出
if (typeof window !== 'undefined') {
    window.simpleQuestions = simpleQuestions;
    window.deepQuestions = deepQuestions;
    window.MBTIScorer = MBTIScorer;
    window.dimensionLabels = dimensionLabels;
}
