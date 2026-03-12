/**
 * MBTI 16型人格测试 - 主应用逻辑
 * 
 * 功能：
 * - 页面路由与切换
 * - 答题流程管理
 * - 触摸滑动支持
 * - 计分与结果计算
 * - Loading 动画
 * - 结果渲染
 * - 分享卡片生成
 * - 付费流程
 */

// =============================================
// 全局状态
// =============================================
const state = {
    currentPage: 'home',
    testMode: null,        // 'simple' | 'deep'
    questions: [],
    currentIndex: 0,
    scorer: null,
    isPaid: false,
    isAnimating: false,
    swipeHintShown: false,
    touchStartX: 0,
    touchStartY: 0,
    touchStartTime: 0,
    _paymentSource: null   // 'result' | null - 标记从哪里进入付费页
};


// =============================================
// 页面路由
// =============================================
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(`page-${pageId}`);
    if (target) {
        target.classList.add('active');
        state.currentPage = pageId;
        window.scrollTo(0, 0);
    }
}

function goHome() {
    showPage('home');
    state.testMode = null;
    state.currentIndex = 0;
    state.questions = [];
    if (state.scorer) state.scorer.reset();
}


// =============================================
// 测试启动
// =============================================
function startTest(mode) {
    if (mode === 'deep' && !state.isPaid) {
        showPage('payment');
        return;
    }

    state.testMode = mode;
    state.questions = mode === 'simple' ? simpleQuestions : deepQuestions;
    state.currentIndex = 0;
    state.scorer = new MBTIScorer();

    // 更新UI
    document.getElementById('quiz-total').textContent = state.questions.length;
    document.getElementById('quiz-type-badge').textContent = mode === 'simple' ? '快速版' : '深度版';

    // 初始化进度圆点
    initQuizDots();

    // 显示答题页
    showPage('quiz');

    // 渲染第一题
    renderQuestion(0);

    // 显示滑动提示
    if (!state.swipeHintShown) {
        showSwipeHint();
        state.swipeHintShown = true;
    }
}


// =============================================
// 进度圆点
// =============================================
function initQuizDots() {
    const dotsContainer = document.getElementById('quiz-dots');
    dotsContainer.innerHTML = '';
    
    // 对于深度版70题，分组显示
    const totalDots = state.questions.length;
    const maxVisibleDots = 28; // 最多显示28个点
    
    if (totalDots <= maxVisibleDots) {
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('div');
            dot.className = 'quiz-dot';
            if (i === 0) dot.classList.add('current');
            dot.dataset.index = i;
            dotsContainer.appendChild(dot);
        }
    } else {
        // 深度版：显示维度分组的点
        const dimensions = ['EI', 'SN', 'TF', 'JP'];
        dimensions.forEach((dim, di) => {
            const dimQuestions = state.questions.filter(q => q.dimension === dim);
            // 每个维度用一个汇总点表示
            for (let i = 0; i < Math.min(dimQuestions.length, 7); i++) {
                const dot = document.createElement('div');
                dot.className = 'quiz-dot';
                dot.dataset.dimGroup = di;
                dot.dataset.subIndex = i;
                dotsContainer.appendChild(dot);
            }
        });
    }
    
    updateQuizDots();
}

function updateQuizDots() {
    const dots = document.querySelectorAll('.quiz-dot');
    const totalDots = state.questions.length;
    const maxVisibleDots = 28;
    
    if (totalDots <= maxVisibleDots) {
        dots.forEach((dot, i) => {
            dot.classList.remove('current', 'answered');
            if (i === state.currentIndex) {
                dot.classList.add('current');
            } else if (state.scorer.answers[state.questions[i].id]) {
                dot.classList.add('answered');
            }
        });
    } else {
        // 深度版：按比例更新
        const dimensions = ['EI', 'SN', 'TF', 'JP'];
        let dotIndex = 0;
        dimensions.forEach((dim, di) => {
            const dimQuestions = state.questions.filter(q => q.dimension === dim);
            const answeredCount = dimQuestions.filter(q => state.scorer.answers[q.id]).length;
            const currentDim = state.questions[state.currentIndex].dimension;
            const dotsForDim = Math.min(dimQuestions.length, 7);
            
            for (let i = 0; i < dotsForDim; i++) {
                if (dotIndex < dots.length) {
                    dots[dotIndex].classList.remove('current', 'answered');
                    // 按比例标记已答
                    const threshold = Math.floor((answeredCount / dimQuestions.length) * dotsForDim);
                    if (i < threshold) {
                        dots[dotIndex].classList.add('answered');
                    }
                    // 标记当前维度
                    if (currentDim === dim && i === Math.floor((state.questions.indexOf(state.questions[state.currentIndex]) / dimQuestions.length) * dotsForDim)) {
                        // 简化：当前维度的第一个未答点标记为current
                    }
                    dotIndex++;
                }
            }
        });
        
        // 简单方案：标记当前进度
        const progressRatio = state.currentIndex / totalDots;
        const currentDotIndex = Math.min(Math.floor(progressRatio * dots.length), dots.length - 1);
        if (dots[currentDotIndex]) {
            dots[currentDotIndex].classList.add('current');
        }
    }
}


// =============================================
// 题目渲染
// =============================================
function renderQuestion(index, direction = 'none') {
    if (state.isAnimating) return;
    
    const question = state.questions[index];
    if (!question) return;

    const quizBody = document.querySelector('.quiz-body');
    
    // 动画处理
    if (direction !== 'none') {
        state.isAnimating = true;
        const outClass = direction === 'next' ? 'slide-out-left' : 'slide-out-right';
        const inClass = direction === 'next' ? 'slide-in-right' : 'slide-in-left';
        
        quizBody.classList.add(outClass);
        
        setTimeout(() => {
            quizBody.classList.remove(outClass);
            updateQuestionContent(question, index);
            quizBody.classList.add(inClass);
            
            setTimeout(() => {
                quizBody.classList.remove(inClass);
                state.isAnimating = false;
            }, 300);
        }, 250);
    } else {
        updateQuestionContent(question, index);
    }
}

function updateQuestionContent(question, index) {
    // 更新维度标签
    const dimLabel = dimensionLabels[question.dimension];
    document.getElementById('quiz-dimension').textContent = dimLabel ? dimLabel.name : '';

    // 更新题目
    document.getElementById('quiz-question').textContent = question.question;

    // 重新设置动画
    const dimension = document.getElementById('quiz-dimension');
    const questionEl = document.getElementById('quiz-question');
    const optionsEl = document.getElementById('quiz-options');
    
    dimension.style.animation = 'none';
    questionEl.style.animation = 'none';
    optionsEl.style.animation = 'none';
    
    // 强制重排
    void dimension.offsetHeight;
    
    dimension.style.animation = '';
    questionEl.style.animation = '';
    optionsEl.style.animation = '';

    // 更新选项（随机打乱A/B顺序）
    const selectedAnswer = state.scorer.answers[question.id];
    
    // 为每道题生成一个固定的随机顺序（基于题目id，确保同一题目每次打开顺序一致）
    if (!state.optionOrder) state.optionOrder = {};
    if (state.optionOrder[question.id] === undefined) {
        state.optionOrder[question.id] = Math.random() < 0.5;
    }
    const swapped = state.optionOrder[question.id];
    
    const firstChoice = swapped ? 'B' : 'A';
    const secondChoice = swapped ? 'A' : 'B';
    const firstText = swapped ? question.optionB : question.optionA;
    const secondText = swapped ? question.optionA : question.optionB;
    
    document.getElementById('quiz-options').innerHTML = `
        <button class="option-btn ${selectedAnswer === firstChoice ? 'selected' : ''}" 
                onclick="selectOption('${firstChoice}')" 
                data-choice="${firstChoice}">
            <div class="option-content">
                <span class="option-label">A</span>
                <span class="option-text">${firstText}</span>
            </div>
        </button>
        <button class="option-btn ${selectedAnswer === secondChoice ? 'selected' : ''}" 
                onclick="selectOption('${secondChoice}')" 
                data-choice="${secondChoice}">
            <div class="option-content">
                <span class="option-label">B</span>
                <span class="option-text">${secondText}</span>
            </div>
        </button>
    `;

    // 更新进度
    document.getElementById('quiz-current').textContent = index + 1;
    const progress = ((index + 1) / state.questions.length) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;

    // 更新导航按钮
    updateNavButtons(index);
    
    // 更新圆点
    updateQuizDots();
}


// =============================================
// 选项选择
// =============================================
function selectOption(choice) {
    if (state.isAnimating) return;

    const question = state.questions[state.currentIndex];
    
    // 记录答案
    state.scorer.recordAnswer(question, choice);

    // UI 反馈
    const options = document.querySelectorAll('.option-btn');
    options.forEach(btn => {
        btn.classList.remove('selected', 'selecting');
        if (btn.dataset.choice === choice) {
            btn.classList.add('selecting', 'selected');
        }
    });

    // 更新导航
    updateNavButtons(state.currentIndex);
    updateQuizDots();

    // 触觉反馈（移动端）
    if (navigator.vibrate) {
        navigator.vibrate(10);
    }

    // 自动跳转下一题（延迟600ms，给用户看到选中效果）
    if (state.currentIndex < state.questions.length - 1) {
        setTimeout(() => {
            nextQuestion();
        }, 600);
    } else {
        // 最后一题，更新提交按钮
        updateNavButtons(state.currentIndex);
    }
}


// =============================================
// 导航控制
// =============================================
function updateNavButtons(index) {
    const prevBtn = document.getElementById('btn-prev');
    const nextBtn = document.getElementById('btn-next');
    const question = state.questions[index];
    const hasAnswer = state.scorer.answers[question.id];
    const isLast = index === state.questions.length - 1;
    const allAnswered = state.scorer.isComplete(state.questions.length);

    // 上一题按钮 — 始终可点击，第一题时隐藏文字但保持占位
    prevBtn.disabled = false;
    if (index === 0) {
        prevBtn.classList.add('invisible');
    } else {
        prevBtn.classList.remove('invisible');
    }

    // 下一题/提交按钮 — 始终可点击
    nextBtn.disabled = false;
    if (isLast && allAnswered) {
        nextBtn.textContent = '查看结果 ✦';
        nextBtn.classList.add('ready', 'submit-btn');
        nextBtn.onclick = submitTest;
    } else if (isLast) {
        nextBtn.textContent = '查看结果 ✦';
        nextBtn.classList.toggle('ready', !!hasAnswer);
        nextBtn.classList.toggle('submit-btn', !!hasAnswer);
        nextBtn.onclick = function() {
            if (!hasAnswer) {
                showToast('请先选择一个选项');
                return;
            }
            // 检查是否所有题目都已回答
            const unanswered = state.questions.findIndex(q => !state.scorer.answers[q.id]);
            if (unanswered !== -1) {
                state.currentIndex = unanswered;
                renderQuestion(unanswered, 'next');
                showToast(`还有题目未完成，已跳转到第 ${unanswered + 1} 题`);
            } else {
                submitTest();
            }
        };
    } else {
        nextBtn.textContent = '下一题 →';
        nextBtn.classList.toggle('ready', !!hasAnswer);
        nextBtn.classList.remove('submit-btn');
        nextBtn.onclick = function() {
            if (!hasAnswer) {
                showToast('请先选择一个选项');
                return;
            }
            nextQuestion();
        };
    }
}

function prevQuestion() {
    if (state.currentIndex > 0 && !state.isAnimating) {
        state.currentIndex--;
        renderQuestion(state.currentIndex, 'prev');
    }
}

function nextQuestion() {
    if (state.currentIndex < state.questions.length - 1 && !state.isAnimating) {
        state.currentIndex++;
        renderQuestion(state.currentIndex, 'next');
    }
}


// =============================================
// 触摸滑动支持
// =============================================
function initTouchSupport() {
    const quizPage = document.getElementById('page-quiz');
    if (!quizPage) return;

    quizPage.addEventListener('touchstart', handleTouchStart, { passive: true });
    quizPage.addEventListener('touchend', handleTouchEnd, { passive: true });
}

function handleTouchStart(e) {
    state.touchStartX = e.changedTouches[0].clientX;
    state.touchStartY = e.changedTouches[0].clientY;
    state.touchStartTime = Date.now();
}

function handleTouchEnd(e) {
    if (state.currentPage !== 'quiz') return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchEndX - state.touchStartX;
    const deltaY = touchEndY - state.touchStartY;
    const deltaTime = Date.now() - state.touchStartTime;

    // 判断是否为有效滑动
    const minDistance = 60;
    const maxTime = 500;
    const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY) * 1.5;

    if (Math.abs(deltaX) > minDistance && deltaTime < maxTime && isHorizontal) {
        if (deltaX < 0) {
            // 左滑 -> 下一题（需已答）
            const question = state.questions[state.currentIndex];
            if (state.scorer.answers[question.id] && state.currentIndex < state.questions.length - 1) {
                nextQuestion();
            } else if (!state.scorer.answers[question.id]) {
                showToast('请先选择一个选项');
            }
        } else {
            // 右滑 -> 上一题
            if (state.currentIndex > 0) {
                prevQuestion();
            }
        }
    }
}


// =============================================
// 滑动提示
// =============================================
function showSwipeHint() {
    // 创建提示元素
    let hint = document.querySelector('.swipe-hint');
    if (!hint) {
        hint = document.createElement('div');
        hint.className = 'swipe-hint';
        hint.textContent = '← 左右滑动切换题目 →';
        document.getElementById('page-quiz').appendChild(hint);
    }

    setTimeout(() => {
        hint.classList.add('show');
        setTimeout(() => {
            hint.classList.remove('show');
        }, 2500);
    }, 1500);
}


// =============================================
// Toast 消息
// =============================================
function showToast(message) {
    let toast = document.querySelector('.toast-message');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(10,10,10,0.85);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 9999;
            opacity: 0;
            transition: opacity 0.3s ease;
            pointer-events: none;
            text-align: center;
            max-width: 280px;
        `;
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = '1';

    setTimeout(() => {
        toast.style.opacity = '0';
    }, 2500);
}


// =============================================
// 退出确认
// =============================================
function confirmQuit() {
    document.getElementById('confirm-modal').style.display = 'flex';
}

function closeConfirm() {
    document.getElementById('confirm-modal').style.display = 'none';
}

function quitTest() {
    closeConfirm();
    goHome();
}


// =============================================
// 付费流程 - PaymentService 支付服务架构
// =============================================

/**
 * PaymentService - 统一支付服务接口
 * 
 * 预留接口说明：
 * - createOrder()    : 创建订单，返回 orderId
 * - processPayment() : 发起支付（微信/支付宝）
 * - queryOrder()     : 查询订单状态
 * - refundOrder()    : 退款接口
 * - verifyReceipt()  : 验证支付凭证（服务端回调）
 * 
 * 当前实现为模拟支付，正式上线替换 _simulatePayment 为真实 API 调用即可
 */
class PaymentService {
    constructor() {
        this.currentOrder = null;
        this.paymentMethod = 'wechat';
        this.countdownTimer = null;
        this.countdownEndTime = null;

        // 商品配置
        this.products = {
            deep_test: {
                id: 'mbti_deep_test_v1',
                name: 'MBTI深度人格测试',
                price: 9.9,
                originalPrice: 29.9,
                currency: 'CNY',
                description: '70道专业题目，完整性格报告，终身可查'
            }
        };

        // 支付渠道配置
        this.channels = {
            wechat: {
                name: '微信支付',
                enabled: true,
                // TODO: 替换为真实微信支付配置
                config: {
                    appId: '',
                    mchId: '',
                    apiKey: '',
                    notifyUrl: ''
                }
            },
            alipay: {
                name: '支付宝',
                enabled: true,
                // TODO: 替换为真实支付宝配置
                config: {
                    appId: '',
                    privateKey: '',
                    publicKey: '',
                    notifyUrl: ''
                }
            },
            apple: {
                name: 'Apple Pay',
                enabled: true,
                // TODO: 替换为真实Apple Pay配置
                config: {
                    merchantId: '',
                    merchantName: 'MBTI Personality Test'
                }
            }
        };
    }

    /**
     * 生成订单号
     * 格式：MBTI + 时间戳 + 4位随机
     */
    generateOrderId() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `MBTI${timestamp}${random}`;
    }

    /**
     * 创建订单
     * @param {string} productId - 商品ID
     * @returns {Object} 订单对象
     */
    createOrder(productId = 'deep_test') {
        const product = this.products[productId];
        if (!product) throw new Error(`Product ${productId} not found`);

        const order = {
            orderId: this.generateOrderId(),
            productId: product.id,
            productName: product.name,
            amount: product.price,
            originalAmount: product.originalPrice,
            currency: product.currency,
            status: 'pending',           // pending | paying | paid | failed | refunded
            paymentMethod: this.paymentMethod,
            createdAt: new Date().toISOString(),
            paidAt: null,
            transactionId: null,         // 第三方支付流水号
            userId: this._getUserId(),
            clientInfo: {
                userAgent: navigator.userAgent,
                platform: navigator.platform,
                language: navigator.language,
                screenSize: `${screen.width}x${screen.height}`
            }
        };

        this.currentOrder = order;
        this._saveOrder(order);

        console.log('[PaymentService] Order created:', order.orderId);
        return order;
    }

    /**
     * 发起支付
     * @param {Object} order - 订单对象
     * @returns {Promise} 支付结果
     */
    async initiatePayment(order) {
        if (!order) throw new Error('No order provided');
        
        order.status = 'paying';
        order.paymentMethod = this.paymentMethod;
        this._saveOrder(order);

        console.log(`[PaymentService] Initiating ${this.paymentMethod} payment for order ${order.orderId}`);

        try {
            // 根据支付渠道调用对应的支付方法
            let result;
            switch (this.paymentMethod) {
                case 'wechat':
                    result = await this._processWechatPay(order);
                    break;
                case 'alipay':
                    result = await this._processAlipay(order);
                    break;
                default:
                    result = await this._simulatePayment(order);
            }

            if (result.success) {
                order.status = 'paid';
                order.paidAt = new Date().toISOString();
                order.transactionId = result.transactionId;
                this._saveOrder(order);
                this._savePaidStatus(true, order);
                console.log('[PaymentService] Payment successful:', order.orderId);
            } else {
                order.status = 'failed';
                order.failReason = result.error;
                this._saveOrder(order);
                console.log('[PaymentService] Payment failed:', result.error);
            }

            return result;
        } catch (error) {
            order.status = 'failed';
            order.failReason = error.message;
            this._saveOrder(order);
            console.error('[PaymentService] Payment error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * 查询订单状态
     * @param {string} orderId - 订单号
     * @returns {Object|null} 订单信息
     */
    queryOrder(orderId) {
        // TODO: 替换为真实的服务端查询
        const orders = this._getAllOrders();
        return orders.find(o => o.orderId === orderId) || null;
    }

    /**
     * 退款接口（预留）
     * @param {string} orderId - 订单号
     * @param {string} reason - 退款原因
     * @returns {Promise}
     */
    async refundOrder(orderId, reason = '') {
        const order = this.queryOrder(orderId);
        if (!order) return { success: false, error: 'Order not found' };
        if (order.status !== 'paid') return { success: false, error: 'Order not paid' };

        // TODO: 调用真实退款接口
        console.log(`[PaymentService] Refund requested for order ${orderId}: ${reason}`);
        
        // 模拟退款
        order.status = 'refunded';
        order.refundAt = new Date().toISOString();
        order.refundReason = reason;
        this._saveOrder(order);
        this._savePaidStatus(false, null);

        return { success: true, orderId };
    }

    /**
     * 验证支付凭证（预留 - 通常由服务端处理）
     * @param {Object} receipt - 支付凭证
     * @returns {Promise}
     */
    async verifyReceipt(receipt) {
        // TODO: 发送凭证到服务端验证
        console.log('[PaymentService] Verify receipt:', receipt);
        return { verified: true };
    }

    /**
     * 检查是否已付费
     * @returns {boolean}
     */
    isPaid() {
        try {
            const data = localStorage.getItem('mbti_payment_status');
            if (!data) return false;
            const parsed = JSON.parse(data);
            return parsed.paid === true;
        } catch {
            return false;
        }
    }

    /**
     * 获取已付费的订单信息
     * @returns {Object|null}
     */
    getPaidOrder() {
        try {
            const data = localStorage.getItem('mbti_payment_status');
            if (!data) return null;
            const parsed = JSON.parse(data);
            return parsed.paid ? parsed.order : null;
        } catch {
            return null;
        }
    }

    // ---- 支付渠道实现 ----

    /**
     * 微信支付 - 弹出二维码收款码
     * 用户扫码付款后手动确认
     */
    async _processWechatPay(order) {
        return this._showQRCodePayment(order, 'wechat');
    }

    /**
     * 支付宝支付 - 弹出二维码收款码
     * 用户扫码付款后手动确认
     */
    async _processAlipay(order) {
        return this._showQRCodePayment(order, 'alipay');
    }




    /**
     * 展示二维码收款码弹窗
     * @param {Object} order - 订单
     * @param {string} method - 支付方式 'wechat' | 'alipay'
     * @returns {Promise} 用户确认后 resolve
     */
    _showQRCodePayment(order, method) {
        return new Promise((resolve) => {
            // 保存 resolve 回调，等用户点击"我已完成支付"时调用
            this._qrPaymentResolve = resolve;
            this._qrCurrentOrder = order;

            const modal = document.getElementById('qr-payment-modal');
            const img = document.getElementById('qr-code-img');
            const title = document.getElementById('qr-payment-title');
            const price = document.getElementById('qr-payment-price');
            const scanTip = document.getElementById('qr-scan-tip');
            const stepOpen = document.getElementById('qr-step-open');
            const iconEl = document.getElementById('qr-payment-icon');

            // 二维码图片路径配置（优先尝试 .jpg，自动回退到无扩展名）
            const qrImages = {
                wechat: 'assets/wechat-qr.jpg',
                alipay: 'assets/alipay-qr.jpg'
            };
            // 兼容无扩展名：加载失败时自动尝试去掉扩展名
            const _testQr = new Image();
            _testQr.onerror = function() {
                qrImages.wechat = 'assets/wechat-qr';
                qrImages.alipay = 'assets/alipay-qr';
                const curImg = document.getElementById('qr-code-img');
                if (curImg && !curImg.naturalWidth) {
                    curImg.src = qrImages[method] || qrImages.wechat;
                }
            };
            _testQr.src = qrImages[method] || qrImages.wechat;

            // 配置弹窗内容
            if (method === 'wechat') {
                title.textContent = '微信支付';
                scanTip.textContent = '请使用微信「扫一扫」扫描上方二维码';
                stepOpen.textContent = '打开微信扫码付款';
                iconEl.className = 'qr-payment-icon wechat-icon';
                iconEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M8 10C8.55 10 9 9.55 9 9C9 8.45 8.55 8 8 8C7.45 8 7 8.45 7 9C7 9.55 7.45 10 8 10Z" fill="white"/><path d="M12 10C12.55 10 13 9.55 13 9C13 8.45 12.55 8 12 8C11.45 8 11 8.45 11 9C11 9.55 11.45 10 12 10Z" fill="white"/><path d="M6 13C6 15.21 8.24 17 11 17C11.34 17 11.67 16.97 12 16.93L14.5 18.5V16.5C15.96 15.63 17 14.4 17 13C17 10.79 14.76 9 12 9" stroke="white" stroke-width="1.2"/></svg>';
            } else {
                title.textContent = '支付宝支付';
                scanTip.textContent = '请使用支付宝「扫一扫」扫描上方二维码';
                stepOpen.textContent = '打开支付宝扫码付款';
                iconEl.className = 'qr-payment-icon alipay-icon';
                iconEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M7 12H17M12 7V17" stroke="white" stroke-width="2.5" stroke-linecap="round"/></svg>';
            }

            price.textContent = order.amount;
            img.src = qrImages[method] || qrImages.wechat;

            // 显示弹窗
            modal.style.display = 'flex';

            console.log(`[PaymentService] QR code shown for ${method}, order: ${order.orderId}`);
        });
    }

    /**
     * 模拟支付（开发/测试用）
     */
    async _simulatePayment(order) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const txId = 'TX' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
                resolve({
                    success: true,
                    transactionId: txId,
                    paymentMethod: this.paymentMethod,
                    amount: order.amount
                });
            }, 2000);
        });
    }

    // ---- 存储方法 ----

    _getUserId() {
        let userId = localStorage.getItem('mbti_user_id');
        if (!userId) {
            userId = 'U' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
            localStorage.setItem('mbti_user_id', userId);
        }
        return userId;
    }

    _saveOrder(order) {
        try {
            const orders = this._getAllOrders();
            const existingIdx = orders.findIndex(o => o.orderId === order.orderId);
            if (existingIdx >= 0) {
                orders[existingIdx] = order;
            } else {
                orders.push(order);
            }
            // 只保留最近20个订单
            const trimmed = orders.slice(-20);
            localStorage.setItem('mbti_orders', JSON.stringify(trimmed));
        } catch (e) {
            console.warn('[PaymentService] Failed to save order:', e);
        }
    }

    _getAllOrders() {
        try {
            const data = localStorage.getItem('mbti_orders');
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    _savePaidStatus(paid, order) {
        try {
            localStorage.setItem('mbti_payment_status', JSON.stringify({
                paid: paid,
                order: order ? {
                    orderId: order.orderId,
                    paidAt: order.paidAt,
                    transactionId: order.transactionId
                } : null,
                updatedAt: new Date().toISOString()
            }));
        } catch (e) {
            console.warn('[PaymentService] Failed to save payment status:', e);
        }
    }

    // ---- 倒计时 ----

    startCountdown() {
        // 检查是否有保存的倒计时终止时间
        const saved = localStorage.getItem('mbti_countdown_end');
        if (saved) {
            this.countdownEndTime = parseInt(saved);
            // 如果过期了，重新生成
            if (this.countdownEndTime <= Date.now()) {
                this.countdownEndTime = Date.now() + 3 * 60 * 60 * 1000; // 3小时
                localStorage.setItem('mbti_countdown_end', this.countdownEndTime.toString());
            }
        } else {
            this.countdownEndTime = Date.now() + 3 * 60 * 60 * 1000;
            localStorage.setItem('mbti_countdown_end', this.countdownEndTime.toString());
        }

        this._tickCountdown();
        if (this.countdownTimer) clearInterval(this.countdownTimer);
        this.countdownTimer = setInterval(() => this._tickCountdown(), 1000);
    }

    stopCountdown() {
        if (this.countdownTimer) {
            clearInterval(this.countdownTimer);
            this.countdownTimer = null;
        }
    }

    _tickCountdown() {
        const now = Date.now();
        let remaining = Math.max(0, this.countdownEndTime - now);

        if (remaining === 0) {
            // 重置倒计时
            this.countdownEndTime = Date.now() + 3 * 60 * 60 * 1000;
            localStorage.setItem('mbti_countdown_end', this.countdownEndTime.toString());
            remaining = this.countdownEndTime - now;
        }

        const hours = Math.floor(remaining / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);

        const hEl = document.getElementById('cd-hours');
        const mEl = document.getElementById('cd-minutes');
        const sEl = document.getElementById('cd-seconds');

        if (hEl) hEl.textContent = String(hours).padStart(2, '0');
        if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
        if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
    }

    // ---- 在线人数模拟 ----

    updateLiveCount() {
        const el = document.getElementById('payment-live-count');
        if (!el) return;
        
        const base = 1200 + Math.floor(Math.random() * 800);
        el.textContent = `${base.toLocaleString()} 人正在测试`;

        // 每30秒更新一次
        setInterval(() => {
            const count = 1200 + Math.floor(Math.random() * 800);
            if (el) el.textContent = `${count.toLocaleString()} 人正在测试`;
        }, 30000);
    }
}

// 全局支付服务实例
const paymentService = new PaymentService();

// ---- 付费页面交互 ----

function showPayment() {
    showPage('payment');
    paymentService.startCountdown();
    paymentService.updateLiveCount();
}

function showPaymentFromResult() {
    // 从结果页跳转到付费页，记录来源
    state._paymentSource = 'result';
    showPayment();
}

async function processPayment() {
    const btn = document.getElementById('payment-btn');
    if (!btn) return;

    const method = paymentService.paymentMethod;

    // 微信和支付宝走二维码收款码流程
    if (method === 'wechat' || method === 'alipay' || method === 'apple') {
        // 创建订单
        const order = paymentService.createOrder('deep_test');
        order.status = 'paying';
        order.paymentMethod = method === 'apple' ? 'wechat' : method;
        paymentService._saveOrder(order);
        paymentService.currentOrder = order;

        // 弹出二维码（apple暂走微信）
        paymentService._showQRCodePayment(order, method === 'apple' ? 'wechat' : method);
        return;
    }

    // 其他支付方式走原有流程
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');

    if (btnText) btnText.style.display = 'none';
    if (btnLoading) btnLoading.style.display = 'inline-flex';
    btn.disabled = true;

    try {
        const order = paymentService.createOrder('deep_test');
        const result = await paymentService.initiatePayment(order);

        if (result.success) {
            state.isPaid = true;
            paymentService.stopCountdown();
            showPaymentSuccess(order);
        } else {
            showToast('支付失败，请重试');
        }
    } catch (error) {
        console.error('[Payment] Error:', error);
        showToast('支付异常，请重试');
    } finally {
        if (btnText) btnText.style.display = 'inline';
        if (btnLoading) btnLoading.style.display = 'none';
        if (btn) btn.disabled = false;
    }
}

// ---- 二维码支付弹窗交互 ----

function closeQRPayment() {
    const modal = document.getElementById('qr-payment-modal');
    if (modal) modal.style.display = 'none';

    // 如果有未完成的支付 promise，以取消处理
    if (paymentService._qrPaymentResolve) {
        paymentService._qrPaymentResolve({ success: false, error: '用户取消支付' });
        paymentService._qrPaymentResolve = null;
    }

    // 更新订单状态
    if (paymentService._qrCurrentOrder) {
        paymentService._qrCurrentOrder.status = 'failed';
        paymentService._qrCurrentOrder.failReason = '用户取消';
        paymentService._saveOrder(paymentService._qrCurrentOrder);
        paymentService._qrCurrentOrder = null;
    }
}

// =============================================
// 口令码验证系统
// =============================================

/**
 * 生成每日有效口令列表
 * 规则：基于日期生成，每天自动更新
 * - 主口令：日期哈希变体（自动生成，无需手动维护）
 * - 永久口令：手动配置的永不过期口令（用于特殊情况）
 * - 一次性口令：手动发放的单次使用口令
 */
const PasscodeManager = {
    // ★★★ 在这里配置你的永久口令 ★★★
    permanentCodes: [
        'MBTI2026',
        'VANINE666',
        'DEEP_TEST'
    ],

    // ★★★ 一次性口令（验证后自动失效，需要手动补充新的）★★★
    // 用户付款后你发给他一个，他用完就失效了
    oneTimeCodes: [
        'VIP001', 'VIP002', 'VIP003', 'VIP004', 'VIP005',
        'VIP006', 'VIP007', 'VIP008', 'VIP009', 'VIP010',
        'MBTI001', 'MBTI002', 'MBTI003', 'MBTI004', 'MBTI005'
    ],

    /**
     * 生成基于日期的每日口令（自动轮换）
     * 每天会有 2 个不同的每日口令
     */
    _generateDailyCodes() {
        const today = new Date();
        const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
        
        // 简单哈希函数
        const hash = (str) => {
            let h = 0;
            for (let i = 0; i < str.length; i++) {
                h = ((h << 5) - h) + str.charCodeAt(i);
                h = h & h; // 转为32位整数
            }
            return Math.abs(h);
        };

        const h1 = hash('mbti_daily_' + dateStr);
        const h2 = hash('vanine_pass_' + dateStr);

        // 生成易读的每日口令
        const code1 = 'D' + String(h1).substring(0, 6);
        const code2 = 'M' + String(h2).substring(0, 6);

        return [code1, code2];
    },

    /**
     * 获取已使用的一次性口令列表
     */
    _getUsedCodes() {
        try {
            return JSON.parse(localStorage.getItem('mbti_used_passcodes') || '[]');
        } catch {
            return [];
        }
    },

    /**
     * 标记一次性口令为已使用
     */
    _markCodeUsed(code) {
        const used = this._getUsedCodes();
        if (!used.includes(code.toUpperCase())) {
            used.push(code.toUpperCase());
            localStorage.setItem('mbti_used_passcodes', JSON.stringify(used));
        }
    },

    /**
     * 验证口令是否有效
     * @param {string} inputCode - 用户输入的口令
     * @returns {{ valid: boolean, type: string, message: string }}
     */
    verify(inputCode) {
        if (!inputCode || !inputCode.trim()) {
            return { valid: false, type: 'empty', message: '请输入口令' };
        }

        const code = inputCode.trim().toUpperCase();

        // 1. 检查永久口令
        if (this.permanentCodes.map(c => c.toUpperCase()).includes(code)) {
            return { valid: true, type: 'permanent', message: '口令验证通过' };
        }

        // 2. 检查每日口令
        const dailyCodes = this._generateDailyCodes();
        if (dailyCodes.includes(code)) {
            return { valid: true, type: 'daily', message: '口令验证通过' };
        }

        // 3. 检查一次性口令
        const usedCodes = this._getUsedCodes();
        if (this.oneTimeCodes.map(c => c.toUpperCase()).includes(code)) {
            if (usedCodes.includes(code)) {
                return { valid: false, type: 'used', message: '该口令已被使用' };
            }
            // 标记为已使用
            this._markCodeUsed(code);
            return { valid: true, type: 'one_time', message: '口令验证通过' };
        }

        return { valid: false, type: 'invalid', message: '口令错误，请检查后重试' };
    },

    /**
     * 获取当天的每日口令（站长查看用）
     * 在控制台执行 PasscodeManager.getTodayCodes() 查看
     */
    getTodayCodes() {
        const daily = this._generateDailyCodes();
        console.log('========= 今日口令 =========');
        console.log('每日口令1:', daily[0]);
        console.log('每日口令2:', daily[1]);
        console.log('永久口令:', this.permanentCodes.join(', '));
        console.log('一次性口令(剩余):', this.oneTimeCodes.filter(c => !this._getUsedCodes().includes(c.toUpperCase())).join(', '));
        console.log('============================');
        return { daily, permanent: this.permanentCodes };
    }
};

// 暴露给控制台使用
window.PasscodeManager = PasscodeManager;

/**
 * 显示口令输入弹窗（替代直接确认支付）
 */
function showPasscodeInput() {
    const order = paymentService._qrCurrentOrder;
    if (!order) {
        showToast('订单异常，请重新支付');
        return;
    }

    // 关闭二维码弹窗
    const qrModal = document.getElementById('qr-payment-modal');
    if (qrModal) qrModal.style.display = 'none';

    // 显示口令弹窗
    const modal = document.getElementById('passcode-modal');
    if (modal) {
        modal.style.display = 'flex';
        // 清空之前的输入和错误
        const input = document.getElementById('passcode-input');
        const error = document.getElementById('passcode-error');
        if (input) { input.value = ''; input.focus(); }
        if (error) error.style.display = 'none';
    }
}

/**
 * 关闭口令弹窗
 */
function closePasscodeModal() {
    const modal = document.getElementById('passcode-modal');
    if (modal) modal.style.display = 'none';
}

/**
 * 验证口令并解锁
 */
function verifyPasscode() {
    const input = document.getElementById('passcode-input');
    const errorEl = document.getElementById('passcode-error');
    const errorText = document.getElementById('passcode-error-text');
    const submitBtn = document.getElementById('passcode-submit-btn');

    if (!input) return;

    const code = input.value.trim();
    const result = PasscodeManager.verify(code);

    if (!result.valid) {
        // 显示错误信息
        if (errorEl) {
            errorText.textContent = result.message;
            errorEl.style.display = 'flex';
            // 输入框抖动动画
            input.classList.add('shake');
            setTimeout(() => input.classList.remove('shake'), 500);
        }
        return;
    }

    // 验证通过 → 执行原来的支付确认逻辑
    closePasscodeModal();

    const order = paymentService._qrCurrentOrder;
    if (!order) {
        showToast('订单异常，请重新操作');
        return;
    }

    // 标记订单为已支付
    const txId = 'QR' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
    order.status = 'paid';
    order.paidAt = new Date().toISOString();
    order.transactionId = txId;
    order.passcodeType = result.type; // 记录口令类型
    paymentService._saveOrder(order);
    paymentService._savePaidStatus(true, order);

    // 更新全局状态
    state.isPaid = true;
    paymentService.stopCountdown();

    // resolve 支付 promise
    if (paymentService._qrPaymentResolve) {
        paymentService._qrPaymentResolve({
            success: true,
            transactionId: txId,
            paymentMethod: order.paymentMethod,
            amount: order.amount
        });
        paymentService._qrPaymentResolve = null;
    }
    paymentService._qrCurrentOrder = null;

    // 显示支付成功弹窗
    showPaymentSuccess(order);

    console.log(`[PaymentService] Payment verified via passcode (${result.type}), order: ${order.orderId}`);
}

// 旧函数保留为直通（以防其他地方调用）
function confirmQRPayment() {
    showPasscodeInput();
}

function showPaymentSuccess(order) {
    // 创建成功弹窗
    let modal = document.getElementById('payment-success-modal');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'payment-success-modal';
    modal.className = 'payment-success-modal';
    modal.innerHTML = `
        <div class="payment-success-backdrop"></div>
        <div class="payment-success-box">
            <div class="success-check">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M8 16L14 22L24 10" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </div>
            <h3 class="success-title">支付成功！</h3>
            <p class="success-desc">深度人格测试已解锁</p>
            <p class="success-order">订单号：${order.orderId}</p>
            <button class="success-btn" onclick="onPaymentSuccessConfirm()">
                ${state._paymentSource === 'result' ? '查看完整报告' : '开始深度测试'} →
            </button>
        </div>
    `;

    document.body.appendChild(modal);
}

function onPaymentSuccessConfirm() {
    // 移除成功弹窗
    const modal = document.getElementById('payment-success-modal');
    if (modal) modal.remove();

    if (state._paymentSource === 'result') {
        // 从结果页来的，直接解锁深度内容
        unlockDeepContent();
        showPage('result');
    } else {
        // 正常流程，开始深度测试
        startTest('deep');
    }

    state._paymentSource = null;
}

function unlockDeepContent() {
    const deepContent = document.getElementById('deep-content');
    const unlockPrompt = document.getElementById('unlock-prompt');

    if (deepContent) deepContent.style.display = 'block';
    if (unlockPrompt) unlockPrompt.style.display = 'none';

    // 获取当前结果的人格数据并渲染深度内容
    if (state.scorer) {
        const result = state.scorer.getDetailedResult();
        const type = result.type;
        const personality = window.personalityData ? window.personalityData[type] : null;
        if (personality) {
            renderDeepContent(personality);
            // 重新初始化滚动动画
            setTimeout(() => initResultAnimations(), 300);
        }
    }
}

// 支付方式选择
document.addEventListener('click', function(e) {
    const methodItem = e.target.closest('.method-item');
    if (methodItem) {
        document.querySelectorAll('.method-item').forEach(m => m.classList.remove('active'));
        methodItem.classList.add('active');
        paymentService.paymentMethod = methodItem.dataset.method || 'wechat';
    }
});


// =============================================
// 提交测试 & Loading
// =============================================
function submitTest() {
    // 检查所有题目是否已答
    if (!state.scorer.isComplete(state.questions.length)) {
        const unanswered = state.questions.findIndex(q => !state.scorer.answers[q.id]);
        if (unanswered !== -1) {
            state.currentIndex = unanswered;
            renderQuestion(unanswered, 'next');
            showToast(`请先完成第 ${unanswered + 1} 题`);
            return;
        }
    }

    // 显示 Loading 页
    showPage('loading');
    initLoadingParticles();
    startLoadingAnimation();
}

// 初始化 Loading 粒子系统
function initLoadingParticles() {
    const container = document.getElementById('loading-particles');
    if (!container) return;
    container.innerHTML = '';

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${3 + Math.random() * 4}s`;
        particle.style.animationDelay = `${Math.random() * 3}s`;
        particle.style.width = `${2 + Math.random() * 3}px`;
        particle.style.height = particle.style.width;
        container.appendChild(particle);
    }
}

function startLoadingAnimation() {
    const percentEl = document.getElementById('loading-percent');
    const titleEl = document.getElementById('loading-title');
    const subtitleEl = document.getElementById('loading-subtitle');
    const datastreamEl = document.getElementById('loading-datastream');

    const steps = [
        { id: 'step-1', percent: 25, delay: 0, title: '正在收集答题数据', subtitle: '解析你的 ' + state.questions.length + ' 道题目答案...' },
        { id: 'step-2', percent: 55, delay: 1500, title: '分析四维度倾向', subtitle: '计算 E/I、S/N、T/F、J/P 维度得分...' },
        { id: 'step-3', percent: 82, delay: 3200, title: '匹配人格类型', subtitle: '在 16 种人格类型中寻找最佳匹配...' },
        { id: 'step-4', percent: 100, delay: 4800, title: '生成个性化报告', subtitle: '正在为你定制专属人格解析报告...' }
    ];

    let currentPercent = 0;

    // 重置所有步骤
    steps.forEach(s => {
        const el = document.getElementById(s.id);
        if (el) {
            el.classList.remove('active', 'done');
        }
    });

    // 重置维度指示器
    document.querySelectorAll('.dim-indicator').forEach(el => el.classList.remove('visible'));
    document.querySelectorAll('.dim-ind-fill').forEach(el => el.style.width = '0%');

    // 显示数据流
    if (datastreamEl) {
        setTimeout(() => datastreamEl.classList.add('visible'), 500);
    }

    steps.forEach((step, i) => {
        setTimeout(() => {
            // 标记之前的步骤为完成
            if (i > 0) {
                const prevEl = document.getElementById(steps[i - 1].id);
                if (prevEl) {
                    prevEl.classList.remove('active');
                    prevEl.classList.add('done');
                }
            }
            
            // 当前步骤激活
            const currentEl = document.getElementById(step.id);
            if (currentEl) {
                currentEl.classList.add('active');
            }

            // 更新标题和副标题
            if (titleEl) titleEl.textContent = step.title;
            if (subtitleEl) subtitleEl.textContent = step.subtitle;

            // 动画百分比
            animatePercent(currentPercent, step.percent, 1000, percentEl);
            currentPercent = step.percent;

            // 步骤2: 显示维度指示器并动画填充
            if (i === 1) {
                const result = state.scorer.getDetailedResult();
                const pcts = result.percentages;
                
                setTimeout(() => {
                    const dims = [
                        { id: 'dim-ind-ei', fillId: 'dim-ind-ei-fill', pct: Math.max(pcts.EI.left, pcts.EI.right) },
                        { id: 'dim-ind-sn', fillId: 'dim-ind-sn-fill', pct: Math.max(pcts.SN.left, pcts.SN.right) },
                        { id: 'dim-ind-tf', fillId: 'dim-ind-tf-fill', pct: Math.max(pcts.TF.left, pcts.TF.right) },
                        { id: 'dim-ind-jp', fillId: 'dim-ind-jp-fill', pct: Math.max(pcts.JP.left, pcts.JP.right) }
                    ];

                    dims.forEach((d, di) => {
                        setTimeout(() => {
                            const indEl = document.getElementById(d.id);
                            const fillEl = document.getElementById(d.fillId);
                            if (indEl) indEl.classList.add('visible');
                            if (fillEl) {
                                setTimeout(() => {
                                    fillEl.style.width = d.pct + '%';
                                }, 200);
                            }
                        }, di * 300);
                    });
                }, 400);
            }

            // 最后一步完成后显示结果
            if (i === steps.length - 1) {
                setTimeout(() => {
                    if (currentEl) {
                        currentEl.classList.remove('active');
                        currentEl.classList.add('done');
                    }
                    if (datastreamEl) datastreamEl.classList.remove('visible');
                    showResult();
                }, 1500);
            }
        }, step.delay);
    });
}

function animatePercent(from, to, duration, element) {
    if (!element) return;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(from + (to - from) * eased);
        
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}


// =============================================
// 结果展示 - 增强版
// =============================================
function showResult() {
    const result = state.scorer.getDetailedResult();
    const type = result.type;
    const percentages = result.percentages;

    // 获取人格数据
    const personality = window.personalityData ? window.personalityData[type] : null;

    // 更新人格类型大字（逐字显示）
    const typeLetters = document.querySelectorAll('.result-type-letter');
    type.split('').forEach((letter, i) => {
        if (typeLetters[i]) {
            typeLetters[i].textContent = letter;
            // 重置动画
            typeLetters[i].style.animation = 'none';
            void typeLetters[i].offsetHeight;
            typeLetters[i].style.animation = '';
        }
    });

    // 更新基本信息
    document.getElementById('result-name').textContent = personality ? personality.name : type;
    document.getElementById('result-rarity').innerHTML = personality 
        ? `<span class="rarity-icon">◆</span> 全球人口占比 ${personality.rarity}` 
        : '';
    document.getElementById('result-motto').textContent = personality ? `"${personality.motto}"` : '';
    document.getElementById('result-description').textContent = personality ? personality.description : '您的人格类型分析结果已生成。';

    // 生成纸屑效果
    createConfetti();

    // 设置初始宽度为0（给动画用）
    ['ei', 'sn', 'tf', 'jp'].forEach(dim => {
        document.getElementById(`dim-${dim}-left`).style.width = '0%';
        document.getElementById(`dim-${dim}-right`).style.width = '0%';
    });

    // 延迟更新四维度柱状图（带动画）
    setTimeout(() => {
        updateDimensionBarAnimated('ei', percentages.EI, 'E', 'I', 'e', 'i');
        setTimeout(() => updateDimensionBarAnimated('sn', percentages.SN, 'S', 'N', 's', 'n'), 150);
        setTimeout(() => updateDimensionBarAnimated('tf', percentages.TF, 'T', 'F', 't', 'f'), 300);
        setTimeout(() => updateDimensionBarAnimated('jp', percentages.JP, 'J', 'P', 'j', 'p'), 450);
    }, 800);

    // 关键特质（带描述解析）
    const traitsGrid = document.getElementById('traits-grid');
    const traitDescriptions = {
        '战略思维': '善于制定长期规划，从宏观视角把控全局',
        '独立自主': '不依赖他人，有强大的自我驱动力',
        '果断决绝': '做决定时干脆利落，绝不拖泥带水',
        '追求卓越': '对自己和工作有着极高的标准要求',
        '逻辑严密': '思考问题环环相扣，论证无懈可击',
        '远见卓识': '能预见趋势和未来，提前布局',
        '逻辑分析': '善于用理性和数据来拆解复杂问题',
        '好奇心强': '对未知充满探索欲，永远在追问"为什么"',
        '创新思维': '不走寻常路，总能找到独特的解决方案',
        '客观理性': '不受情绪左右，追求事实和真相',
        '灵活变通': '善于随机应变，不会被固定思路束缚',
        '追求真理': '对知识有着近乎偏执的渴望和求索',
        '天生领袖': '自带领导光环，能自然地凝聚和带动团队',
        '果断高效': '行动迅速、决策果断，绝不浪费时间',
        '战略远见': '站在更高维度思考，布局未来蓝图',
        '雷厉风行': '说做就做，执行力超强',
        '自信强势': '坚信自己的判断，有魄力推动变革',
        '目标驱动': '一切行动以目标为导向，专注且高效',
        '思维敏捷': '反应速度快，能迅速捕捉问题关键',
        '口才出众': '表达清晰有力，善于说服和影响他人',
        '创新大胆': '敢于挑战常规，提出颠覆性的想法',
        '好奇探索': '对世界充满好奇，享受发现新事物的过程',
        '灵活应变': '面对变化游刃有余，善于快速调整策略',
        '挑战权威': '不盲从权威，敢于质疑和独立思考',
        '深刻洞察': '能透过表象看到本质，理解力超群',
        '理想主义': '心怀美好愿景，致力于让世界更好',
        '同理心强': '能深刻感知他人的情感和需求',
        '追求意义': '渴望有价值的人生，不愿虚度光阴',
        '独立坚定': '内心有强大的信念和原则，不轻易动摇',
        '神秘内敛': '不轻易展露内心，有着丰富的精神世界',
        '情感丰富': '对世界有着深厚的感受力和共鸣',
        '创造力强': '拥有天马行空的想象力和艺术表达力',
        '真诚善良': '待人真心实意，内心温暖柔软',
        '追求和谐': '渴望和平美好的关系与环境',
        '内心坚定': '外表柔和，但核心价值观不可动摇',
        '魅力领袖': '以人格魅力感染他人，自然成为核心',
        '热情真诚': '待人接物发自内心的热忱和真实',
        '善于激励': '能激发他人的潜力和积极性',
        '责任感强': '对承诺和使命有着极强的担当意识',
        '洞察人心': '善于理解他人深层的动机和情感',
        '追求成长': '永远在进步的路上，带动身边人一起成长',
        '热情洋溢': '充满正能量，走到哪里都是阳光',
        '创意无限': '脑中永远有新点子，创造力爆棚',
        '善于社交': '与人交往自然流畅，能快速建立信任',
        '乐观积极': '永远看到事物光明的一面，充满希望',
        '追求自由': '不愿被束缚，渴望自由自在的生活方式',
        '感染力强': '情绪和热情能传递给身边每一个人',
        '务实可靠': '脚踏实地，说到做到，值得信赖',
        '条理分明': '做事有条不紊，一切井井有条',
        '忠诚正直': '坚守原则和承诺，为人正直可靠',
        '坚毅果断': '面对困难不退缩，做决定果断坚定',
        '注重细节': '对每个细节都精益求精，一丝不苟',
        '温暖体贴': '用心关怀身边的人，给人温暖和安全感',
        '忠诚可靠': '一旦信任就全力以赴，始终如一',
        '细心周到': '考虑问题面面俱到，不遗漏任何细节',
        '谦逊低调': '不张扬不炫耀，默默奉献和付出',
        '善解人意': '总能站在他人角度思考，体贴入微',
        '组织能力强': '善于统筹规划，让一切有序运转',
        '务实高效': '注重实际效果，追求最优效率',
        '纪律严明': '重视规则和秩序，以身作则',
        '直率坦诚': '有话直说，不拐弯抹角',
        '热心助人': '乐于帮助他人，慷慨无私',
        '重视和谐': '努力营造和谐的人际氛围',
        '贴心周到': '细致入微地照顾每个人的感受',
        '冷静沉着': '面对压力和危机依然镇定从容',
        '动手能力强': '善于实操和动手解决实际问题',
        '善于分析': '能快速理清问题脉络，找到关键',
        '独立灵活': '自主性强，能灵活应对各种情况',
        '适应力强': '能快速适应新环境和变化',
        '行动导向': '比起空谈，更相信用行动说话',
        '艺术感强': '对美有着独特而敏锐的感知力',
        '温柔体贴': '待人温和细腻，给人如沐春风之感',
        '活在当下': '享受每一个此刻，不被过去和未来困扰',
        '自由灵魂': '追求内心的自由和真实的自我表达',
        '审美独特': '有着与众不同的品味和艺术直觉',
        '善良敏感': '心地善良，对他人和环境有着细腻的感知',
        '行动力强': '想到就做，执行力令人钦佩',
        '魅力四射': '个人魅力十足，天然吸引他人关注',
        '机智灵活': '反应迅速，善于随机应变',
        '冒险精神': '勇于尝试和冒险，不惧怕未知',
        '现实主义': '脚踏实地，注重实际可行性',
        '社交达人': '在社交场合如鱼得水，自然成为焦点',
        '慷慨大方': '乐于分享，大方而不计较'
    };
    if (personality && personality.traits) {
        traitsGrid.innerHTML = personality.traits.map((t, i) => {
            const desc = traitDescriptions[t] || '';
            return `<div class="trait-card" style="transition-delay: ${i * 0.08}s">
                <div class="trait-card-name">${t}</div>
                ${desc ? `<div class="trait-card-desc">${desc}</div>` : ''}
            </div>`;
        }).join('');
    } else {
        const traitMap = {
            'E': { name: '外向', desc: '从社交互动中获取能量' },
            'I': { name: '内向', desc: '从独处和内省中获取能量' },
            'S': { name: '实感', desc: '关注具体事实和细节' },
            'N': { name: '直觉', desc: '关注可能性和深层含义' },
            'T': { name: '理性', desc: '依据逻辑和客观标准做决策' },
            'F': { name: '感性', desc: '依据价值观和情感做决策' },
            'J': { name: '计划', desc: '喜欢有序、有计划的生活方式' },
            'P': { name: '灵活', desc: '喜欢灵活、随性的生活方式' }
        };
        traitsGrid.innerHTML = type.split('').map((letter, i) => {
            const trait = traitMap[letter] || { name: letter, desc: '' };
            return `<div class="trait-card" style="transition-delay: ${i * 0.08}s">
                <div class="trait-card-name">${trait.name}</div>
                ${trait.desc ? `<div class="trait-card-desc">${trait.desc}</div>` : ''}
            </div>`;
        }).join('');
    }

    // 更新人格速览
    updateTypeSnapshot(type);

    // 深度内容
    const deepContent = document.getElementById('deep-content');
    const unlockPrompt = document.getElementById('unlock-prompt');

    if (state.testMode === 'deep' || state.isPaid) {
        deepContent.style.display = 'block';
        unlockPrompt.style.display = 'none';
        if (personality) {
            renderDeepContent(personality);
        }
    } else {
        deepContent.style.display = 'none';
        unlockPrompt.style.display = 'block';
    }

    // 显示结果页
    showPage('result');

    // 启动滚动入场动画观察器
    setTimeout(() => {
        initResultAnimations();
    }, 300);
}

// 纸屑效果
function createConfetti() {
    const container = document.getElementById('result-confetti');
    if (!container) return;
    container.innerHTML = '';
    
    const shapes = ['■', '●', '▲', '◆'];
    
    for (let i = 0; i < 30; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.textContent = shapes[Math.floor(Math.random() * shapes.length)];
        piece.style.left = `${10 + Math.random() * 80}%`;
        piece.style.top = `${Math.random() * 30}%`;
        piece.style.fontSize = `${6 + Math.random() * 10}px`;
        piece.style.color = Math.random() > 0.5 ? '#0a0a0a' : '#ccc';
        piece.style.animationDelay = `${Math.random() * 1.5}s`;
        piece.style.animationDuration = `${2 + Math.random() * 2}s`;
        container.appendChild(piece);
    }
}

// 维度条增强动画
function updateDimensionBarAnimated(dim, data, leftLabel, rightLabel, leftId, rightId) {
    const leftFill = document.getElementById(`dim-${dim}-left`);
    const rightFill = document.getElementById(`dim-${dim}-right`);
    const leftVal = document.getElementById(`dim-${leftId}-val`);
    const rightVal = document.getElementById(`dim-${rightId}-val`);

    // 设置宽度（CSS transition 会处理动画）
    if (leftFill) leftFill.style.width = `${data.left}%`;
    if (rightFill) rightFill.style.width = `${data.right}%`;

    // 数值动画
    animateValue(leftVal, 0, data.left, 1200);
    animateValue(rightVal, 0, data.right, 1200);

    // 标记主导方
    if (data.left > data.right) {
        if (leftVal) leftVal.classList.add('dominant');
        if (rightVal) rightVal.classList.remove('dominant');
    } else {
        if (rightVal) rightVal.classList.add('dominant');
        if (leftVal) leftVal.classList.remove('dominant');
    }
}

function animateValue(element, from, to, duration) {
    if (!element) return;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(from + (to - from) * eased);
        element.textContent = `${current}%`;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// 人格速览更新
function updateTypeSnapshot(type) {
    const energyMap = { 'E': '社交互动', 'I': '内在世界' };
    const perceiveMap = { 'S': '实际感知', 'N': '直觉感知' };
    const decideMap = { 'T': '理性分析', 'F': '价值感受' };
    const lifestyleMap = { 'J': '有序计划', 'P': '灵活探索' };

    const setEl = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setEl('snapshot-energy', energyMap[type[0]] || type[0]);
    setEl('snapshot-perceive', perceiveMap[type[1]] || type[1]);
    setEl('snapshot-decide', decideMap[type[2]] || type[2]);
    setEl('snapshot-lifestyle', lifestyleMap[type[3]] || type[3]);
}

// 旧版维度条更新（保留兼容）
function updateDimensionBar(dim, data, leftLabel, rightLabel, leftId, rightId) {
    updateDimensionBarAnimated(dim, data, leftLabel, rightLabel, leftId, rightId);
}

// 滚动入场动画
function initResultAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                
                // 添加可见类
                el.classList.add('visible');

                // 特殊处理：维度条
                if (el.classList.contains('dim-bar-item')) {
                    const delay = parseInt(el.dataset.delay) || 0;
                    setTimeout(() => el.classList.add('visible'), delay);
                }

                // 特殊处理：特质标签
                if (el.closest('.traits-grid')) {
                    const tags = el.closest('.traits-grid').querySelectorAll('.trait-card');
                    tags.forEach((tag, i) => {
                        setTimeout(() => tag.classList.add('visible'), i * 80);
                    });
                }

                observer.unobserve(el);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    // 观察所有需要动画的元素
    document.querySelectorAll('.result-animate').forEach(el => observer.observe(el));
    document.querySelectorAll('.dim-bar-item').forEach(el => observer.observe(el));
}

function renderDeepContent(personality) {
    // 优势
    const strengthsList = document.getElementById('strengths-list');
    if (personality.strengths && strengthsList) {
        strengthsList.innerHTML = personality.strengths.map(s => `<li>${s}</li>`).join('');
    }

    // 劣势
    const weaknessesList = document.getElementById('weaknesses-list');
    if (personality.weaknesses && weaknessesList) {
        weaknessesList.innerHTML = personality.weaknesses.map(w => `<li>${w}</li>`).join('');
    }

    // 职业建议
    const careerIntro = document.getElementById('career-intro');
    const careerGrid = document.getElementById('career-grid');
    if (personality.careerAdvice) {
        if (careerIntro) careerIntro.textContent = personality.careerAdvice.intro || '';
        if (personality.careerAdvice.jobs && careerGrid) {
            careerGrid.innerHTML = personality.careerAdvice.jobs.map(j => 
                `<div class="career-item">${j}</div>`
            ).join('');
        }
    }

    // 人际关系
    const relationshipDesc = document.getElementById('relationship-desc');
    const compatTypes = document.getElementById('compat-types');
    if (personality.relationship) {
        if (relationshipDesc) relationshipDesc.textContent = personality.relationship.description || '';
        if (personality.relationship.bestMatch && compatTypes) {
            compatTypes.innerHTML = personality.relationship.bestMatch.map(t => 
                `<div class="compat-chip">${t}</div>`
            ).join('');
        }
    }

    // 成长建议
    const growthTips = document.getElementById('growth-tips');
    if (personality.growth && growthTips) {
        growthTips.innerHTML = personality.growth.map((g, i) => 
            `<div class="growth-item" style="transition-delay: ${i * 0.1}s">${g}</div>`
        ).join('');
    }
}


// =============================================
// 分享卡片生成
// =============================================
function generateShareCard() {
    const canvas = document.getElementById('share-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const result = state.scorer.getDetailedResult();
    const type = result.type;
    const percentages = result.percentages;
    const personality = window.personalityData ? window.personalityData[type] : null;

    // 清空画布
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // 顶部装饰线
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, w, 6);

    // Logo
    ctx.font = '900 42px Inter, sans-serif';
    ctx.fillStyle = '#0a0a0a';
    ctx.textAlign = 'left';
    ctx.fillText('MBTI.', 60, 90);

    ctx.font = '400 18px Inter, sans-serif';
    ctx.fillStyle = '#999';
    ctx.textAlign = 'right';
    ctx.fillText('16 Personalities', w - 60, 90);

    // 分隔线
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 120);
    ctx.lineTo(w - 60, 120);
    ctx.stroke();

    // "你的人格类型"
    ctx.font = '600 20px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#999';
    ctx.textAlign = 'center';
    ctx.fillText('你的人格类型', w / 2, 200);

    // 人格类型大字
    ctx.font = '900 120px Inter, sans-serif';
    ctx.fillStyle = '#0a0a0a';
    ctx.fillText(type, w / 2, 340);

    // 人格名称
    ctx.font = '600 36px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#555';
    ctx.fillText(personality ? personality.name : type, w / 2, 400);

    // 座右铭
    if (personality && personality.motto) {
        ctx.font = 'italic 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#999';
        ctx.fillText(`"${personality.motto}"`, w / 2, 460);
    }

    // 四维度条
    const barY = 530;
    const barHeight = 12;
    const barMargin = 60;
    const barWidth = w - barMargin * 2;
    const dims = [
        { left: 'E', right: 'I', data: percentages.EI, label: '外向 / 内向' },
        { left: 'S', right: 'N', data: percentages.SN, label: '感觉 / 直觉' },
        { left: 'T', right: 'F', data: percentages.TF, label: '思维 / 情感' },
        { left: 'J', right: 'P', data: percentages.JP, label: '判断 / 知觉' }
    ];

    dims.forEach((dim, i) => {
        const y = barY + i * 80;

        // 维度标签
        ctx.font = '500 18px "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#555';
        ctx.textAlign = 'left';
        ctx.fillText(`${dim.left} ${dim.label.split('/')[0].trim()}`, barMargin, y);
        ctx.textAlign = 'right';
        ctx.fillText(`${dim.label.split('/')[1].trim()} ${dim.right}`, w - barMargin, y);

        // 背景条
        ctx.fillStyle = '#f0f0f0';
        ctx.beginPath();
        ctx.roundRect(barMargin, y + 10, barWidth, barHeight, 6);
        ctx.fill();

        // 左侧填充
        const leftWidth = (dim.data.left / 100) * barWidth;
        ctx.fillStyle = '#0a0a0a';
        ctx.beginPath();
        ctx.roundRect(barMargin, y + 10, leftWidth, barHeight, 6);
        ctx.fill();

        // 百分比数值
        ctx.font = '700 16px Inter, sans-serif';
        ctx.fillStyle = '#999';
        ctx.textAlign = 'left';
        ctx.fillText(`${dim.data.left}%`, barMargin, y + 45);
        ctx.textAlign = 'right';
        ctx.fillText(`${dim.data.right}%`, w - barMargin, y + 45);
    });

    // 底部分隔线
    ctx.strokeStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.moveTo(60, h - 140);
    ctx.lineTo(w - 60, h - 140);
    ctx.stroke();

    // 底部信息
    ctx.font = '400 18px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#999';
    ctx.textAlign = 'center';
    ctx.fillText('扫码或搜索进行你的 MBTI 测试', w / 2, h - 90);
    ctx.font = '600 16px Inter, sans-serif';
    ctx.fillStyle = '#ccc';
    ctx.fillText('MBTI Personality Test', w / 2, h - 55);

    // 显示分享弹窗
    document.getElementById('share-modal').style.display = 'flex';
}

function closeShareModal() {
    document.getElementById('share-modal').style.display = 'none';
}

function saveShareCard() {
    const canvas = document.getElementById('share-canvas');
    const link = document.createElement('a');
    link.download = `MBTI_${state.scorer.getResult()}_result.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('图片已保存');
}

function shareToWechat() {
    showToast('请长按图片保存后分享到微信');
}


// =============================================
// 首页数字动画
// =============================================
function animateHomeStats() {
    const statNums = document.querySelectorAll('.stat-num[data-count]');
    statNums.forEach(el => {
        const target = parseInt(el.dataset.count);
        const duration = 2000;
        const startTime = performance.now();

        function updateCount(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);

            el.textContent = current.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(updateCount);
            }
        }

        requestAnimationFrame(updateCount);
    });
}


// =============================================
// 首页人格类型详情弹窗
// =============================================
function showTypeDetail(type) {
    const data = window.personalityData && window.personalityData[type];
    if (!data) return;

    const modal = document.getElementById('type-detail-modal');
    const content = document.getElementById('type-detail-content');
    if (!modal || !content) return;

    // 维度解析
    const dims = type.split('').map(letter => {
        const dimMap = {
            'E': { label: '外向', full: '外向 Extraversion', color: '#3B82F6' },
            'I': { label: '内向', full: '内向 Introversion', color: '#6366F1' },
            'S': { label: '实感', full: '实感 Sensing', color: '#F59E0B' },
            'N': { label: '直觉', full: '直觉 iNtuition', color: '#10B981' },
            'T': { label: '理性', full: '理性 Thinking', color: '#EF4444' },
            'F': { label: '感性', full: '感性 Feeling', color: '#EC4899' },
            'J': { label: '计划', full: '计划 Judging', color: '#8B5CF6' },
            'P': { label: '灵活', full: '灵活 Perceiving', color: '#14B8A6' }
        };
        return dimMap[letter] || { label: letter, full: letter, color: '#999' };
    });

    content.innerHTML = `
        <div class="td-header">
            <div class="td-type-badge">${type}</div>
            <h2 class="td-name">${data.name}</h2>
            <p class="td-motto">"${data.motto}"</p>
            <div class="td-rarity">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1L8.8 4.6L13 5.2L10 8.1L10.6 12.3L7 10.4L3.4 12.3L4 8.1L1 5.2L5.2 4.6L7 1Z" fill="currentColor"/></svg>
                全球仅 ${data.rarity} 的人属于此类型
            </div>
        </div>

        <div class="td-dims">
            ${dims.map(d => `<span class="td-dim-tag" style="border-color: ${d.color}; color: ${d.color}">${d.label}</span>`).join('')}
        </div>

        <div class="td-section">
            <h3 class="td-section-title">性格概述</h3>
            <p class="td-text">${data.description}</p>
        </div>

        <div class="td-section">
            <h3 class="td-section-title">关键特质</h3>
            <div class="td-traits">
                ${data.traits.map(t => `<span class="td-trait">${t}</span>`).join('')}
            </div>
        </div>

        <div class="td-section">
            <h3 class="td-section-title">核心优势</h3>
            <ul class="td-list td-list-strength">
                ${data.strengths.slice(0, 3).map(s => `<li>${s}</li>`).join('')}
            </ul>
        </div>

        <div class="td-section">
            <h3 class="td-section-title">最佳伴侣</h3>
            <div class="td-match">
                ${data.relationship.bestMatch.map(m => {
                    const matchData = window.personalityData[m];
                    return `<div class="td-match-item">
                        <span class="td-match-type">${m}</span>
                        <span class="td-match-name">${matchData ? matchData.name : ''}</span>
                    </div>`;
                }).join('')}
            </div>
        </div>

        <div class="td-section">
            <h3 class="td-section-title">适合职业</h3>
            <div class="td-jobs">
                ${data.careerAdvice.jobs.slice(0, 6).map(j => `<span class="td-job">${j}</span>`).join('')}
            </div>
        </div>

        <button class="td-cta-btn" onclick="closeTypeDetail(); startTest('simple');">
            测测你是什么类型 →
        </button>
    `;

    modal.style.display = 'flex';
    // 防止背景滚动
    document.body.style.overflow = 'hidden';
}

function closeTypeDetail() {
    const modal = document.getElementById('type-detail-modal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = '';
}


// =============================================
// 键盘快捷键支持
// =============================================
function initKeyboardSupport() {
    document.addEventListener('keydown', function(e) {
        if (state.currentPage !== 'quiz') return;

        switch(e.key) {
            case 'ArrowLeft':
                prevQuestion();
                break;
            case 'ArrowRight':
                const q = state.questions[state.currentIndex];
                if (state.scorer.answers[q.id]) {
                    nextQuestion();
                }
                break;
            case 'a':
            case 'A':
            case '1':
                selectOption('A');
                break;
            case 'b':
            case 'B':
            case '2':
                selectOption('B');
                break;
            case 'Escape':
                confirmQuit();
                break;
        }
    });
}


// =============================================
// 初始化
// =============================================
document.addEventListener('DOMContentLoaded', function() {
    // 恢复付费状态
    if (paymentService.isPaid()) {
        state.isPaid = true;
        console.log('[Init] Restored paid status');
        const paidOrder = paymentService.getPaidOrder();
        if (paidOrder) {
            console.log('[Init] Paid order:', paidOrder.orderId);
        }
    }

    // 初始化触摸支持
    initTouchSupport();
    
    // 初始化键盘支持
    initKeyboardSupport();
    
    // 首页数字动画
    animateHomeStats();
    
    // 显示首页
    showPage('home');

    console.log('MBTI Test App initialized');
    console.log('Simple questions:', simpleQuestions.length);
    console.log('Deep questions:', deepQuestions.length);
    console.log('Payment status:', state.isPaid ? 'PAID' : 'FREE');
});
