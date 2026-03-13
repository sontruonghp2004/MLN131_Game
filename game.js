// Helicopter Quiz Runner Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let gameState = 'start'; // 'start', 'playing', 'quiz', 'paused', 'gameOver'
let currentChapter = 1;
let gameTime = 0;
let lastTime = 0;
let chapterStartTime = 0;
let gameStartChapter = 1; // Track which chapter game started from

// Game history for sidebar
let gameHistory = JSON.parse(localStorage.getItem('tankGameHistory') || '[]');

// Game objects
let helicopter;
let enemies = [];
let bullets = [];
let questionMarks = [];
let boss = null;

// Quiz data from file
// Quiz data from presentation script
const quizData = {
    1: [ // Chapter 1: Khái niệm và nguyên tắc bầu cử XHCN (Slide 3)
        {
            question: "Bầu cử là gì theo giáo trình Chủ nghĩa xã hội khoa học?",
            options: [
                "A. Hình thức dân chủ gián tiếp",
                "B. Hình thức dân chủ trực tiếp, phương thức nhân dân thực hiện quyền lực nhà nước",
                "C. Chỉ là thủ tục hành chính chọn lãnh đạo",
                "D. Quyền lực của Đảng lãnh đạo trực tiếp"
            ],
            correct: 1
        },
        {
            question: "Nguyên tắc 'Phổ thông' trong bầu cử XHCN có nghĩa là gì?",
            options: [
                "A. Chỉ công dân có trình độ mới được bầu",
                "B. Mọi công dân từ 18 tuổi đều có quyền bầu cử, không phân biệt dân tộc, giới tính, tôn giáo...",
                "C. Chỉ cử tri ở thành thị mới có quyền",
                "D. Phải có tài sản mới được bầu cử"
            ],
            correct: 1
        },
        {
            question: "Nguyên tắc 'Bình đẳng' thể hiện qua điều nào?",
            options: [
                "A. Mỗi cử tri chỉ được bỏ một phiếu, một người – một phiếu – một giá trị",
                "B. Người giàu được bỏ nhiều phiếu hơn",
                "C. Cử tri thành thị có giá trị phiếu cao hơn",
                "D. Đảng viên được bỏ phiếu đặc biệt"
            ],
            correct: 0
        },
        {
            question: "Nguyên tắc 'Trực tiếp' nghĩa là gì?",
            options: [
                "A. Cử tri bầu qua trung gian",
                "B. Cử tri trực tiếp bầu người đại diện, không ủy quyền",
                "C. Đảng quyết định danh sách trước",
                "D. Bầu cử qua mạng xã hội"
            ],
            correct: 1
        },
        {
            question: "Nguyên tắc 'Bỏ phiếu kín' nhằm mục đích gì?",
            options: [
                "A. Để mọi người biết cử tri bầu ai",
                "B. Bảo đảm bí mật, tự do và trung thực trong lựa chọn",
                "C. Giúp kiểm soát cử tri",
                "D. Chỉ áp dụng cho cán bộ"
            ],
            correct: 1
        }
    ],
    2: [ // Chapter 2: Quyền bầu cử và ứng cử (Slide 4)
        {
            question: "Theo Hiến pháp 2013, công dân từ bao nhiêu tuổi có quyền bầu cử?",
            options: ["A. 16 tuổi", "B. 18 tuổi", "C. 21 tuổi", "D. 25 tuổi"],
            correct: 1
        },
        {
            question: "Công dân từ bao nhiêu tuổi có quyền ứng cử vào Quốc hội và HĐND?",
            options: ["A. 18 tuổi", "B. 21 tuổi", "C. 25 tuổi", "D. 30 tuổi"],
            correct: 1
        },
        {
            question: "Quyền ứng cử có thể bị hạn chế trong trường hợp nào?",
            options: [
                "A. Đang bị khởi tố, tạm giam, chấp hành án tù, mất năng lực hành vi dân sự",
                "B. Không thuộc Đảng",
                "C. Không có bằng đại học",
                "D. Sống ở nông thôn"
            ],
            correct: 0
        },
        {
            question: "Hình thức ứng cử ở Việt Nam gồm những gì?",
            options: [
                "A. Chỉ được giới thiệu bởi tổ chức",
                "B. Tự ứng cử và được giới thiệu bởi cơ quan, tổ chức",
                "C. Chỉ tự ứng cử",
                "D. Không có quyền tự ứng cử"
            ],
            correct: 1
        },
        {
            question: "Quyền bầu cử là quyền hiến định được quy định ở điều nào?",
            options: ["A. Điều 14", "B. Điều 27", "C. Điều 50", "D. Điều 70"],
            correct: 1
        }
    ],
    3: [ // Chapter 3: Quy trình tổ chức bầu cử (Slide 5)
        {
            question: "Công bố ngày bầu cử phải thực hiện trước bao lâu?",
            options: ["A. 30 ngày", "B. Ít nhất 115 ngày", "C. 60 ngày", "D. 200 ngày"],
            correct: 1
        },
        {
            question: "Bước đặc trưng của bầu cử XHCN là gì?",
            options: [
                "A. Hiệp thương giới thiệu ứng viên qua 3 vòng",
                "B. Bầu cử trực tiếp không hiệp thương",
                "C. Đảng chỉ định toàn bộ ứng viên",
                "D. Chỉ có một ứng viên duy nhất"
            ],
            correct: 0
        },
        {
            question: "Danh sách cử tri được niêm yết công khai trước bao lâu?",
            options: ["A. 10 ngày", "B. Ít nhất 40 ngày", "C. 90 ngày", "D. 120 ngày"],
            correct: 1
        },
        {
            question: "Vận động bầu cử là gì?",
            options: [
                "A. Ứng viên gặp gỡ cử tri, trình bày chương trình hành động",
                "B. Đảng chỉ đạo cử tri bầu ai",
                "C. Không cần vận động",
                "D. Chỉ diễn ra trên truyền hình"
            ],
            correct: 0
        },
        {
            question: "Cơ quan tổ chức bầu cử cao nhất là gì?",
            options: [
                "A. Ủy ban bầu cử xã",
                "B. Hội đồng bầu cử Quốc gia",
                "C. Ban bầu cử địa phương",
                "D. Chính phủ"
            ],
            correct: 1
        }
    ]
};

const bossQuizData = {
    1: [ // Advanced - Vai trò của bầu cử (Slide 6)
        {
            question: "Bầu cử là hình thức dân chủ nào trong XHCN?",
            options: [
                "A. Dân chủ gián tiếp",
                "B. Dân chủ trực tiếp căn bản nhất",
                "C. Chỉ là hình thức",
                "D. Dân chủ đại diện"
            ],
            correct: 1
        },
        {
            question: "Bầu cử giúp kiểm soát quyền lực nhà nước như thế nào?",
            options: [
                "A. Không kiểm soát được",
                "B. Nhân dân có thể trao quyền và không tái tín nhiệm người không xứng đáng",
                "C. Chỉ Đảng kiểm soát",
                "D. Không liên quan đến quyền lực"
            ],
            correct: 1
        },
        {
            question: "Bầu cử gắn kết Nhà nước với nhân dân qua cơ chế nào?",
            options: [
                "A. Đại biểu tiếp xúc cử tri, phản ánh ý kiến",
                "B. Không cần tiếp xúc",
                "C. Chỉ qua báo cáo",
                "D. Qua mạng xã hội"
            ],
            correct: 0
        },
        {
            question: "Bầu cử thể hiện bản chất ưu việt của CNXH so với gì?",
            options: [
                "A. So với dân chủ phong kiến",
                "B. So với dân chủ tư sản hình thức",
                "C. Không có sự khác biệt",
                "D. So với dân chủ quân chủ"
            ],
            correct: 1
        },
        {
            question: "Mỗi kỳ bầu cử giúp gì cho bộ máy nhà nước?",
            options: [
                "A. Không thay đổi gì",
                "B. Đưa thêm nhân tài mới, nâng cao chất lượng đại biểu",
                "C. Giảm số lượng đại biểu",
                "D. Tăng chi phí"
            ],
            correct: 1
        }
    ],
    2: [ // Advanced - Thực tiễn & thành tựu (Slide 8)
        {
            question: "Tỷ lệ cử tri tham gia bầu cử Quốc hội năm 2021 là bao nhiêu?",
            options: ["A. Khoảng 70%", "B. Trên 99%", "C. Khoảng 85%", "D. Dưới 60%"],
            correct: 1
        },
        {
            question: "Quốc hội khóa XV có bao nhiêu đại biểu?",
            options: ["A. 400", "B. 500", "C. 600", "D. 700"],
            correct: 1
        },
        {
            question: "Tỷ lệ đại biểu phụ nữ trong Quốc hội khóa XV là bao nhiêu?",
            options: ["A. Hơn 30%", "B. Dưới 20%", "C. Khoảng 25%", "D. Không có số liệu"],
            correct: 0
        },
        {
            question: "Cuộc bầu cử Quốc hội đầu tiên diễn ra năm nào?",
            options: ["A. 1945", "B. 06/01/1946", "C. 1950", "D. 1975"],
            correct: 1
        },
        {
            question: "Tỷ lệ đại biểu dân tộc thiểu số khóa XV đạt bao nhiêu?",
            options: ["A. 10%", "B. 17,8%", "C. 25%", "D. 5%"],
            correct: 1
        }
    ],
    3: [ // Advanced - So sánh & Kết luận (Slide 9 & 10)
        {
            question: "Bản chất của bầu cử XHCN khác với bầu cử tư sản ở điểm nào?",
            options: [
                "A. Nhân dân là chủ thể tối cao, không che giấu thống trị giai cấp",
                "B. Giống nhau hoàn toàn",
                "C. Tư sản tốt hơn",
                "D. XHCN mang tính hình thức"
            ],
            correct: 0
        },
        {
            question: "Bầu cử XHCN bảo đảm quyền tham gia cho đối tượng nào?",
            options: [
                "A. Chỉ người giàu",
                "B. Mọi công dân từ 18 tuổi, không phân biệt",
                "C. Chỉ đảng viên",
                "D. Chỉ cán bộ"
            ],
            correct: 1
        },
        {
            question: "Mục đích của bầu cử XHCN là gì?",
            options: [
                "A. Bảo vệ lợi ích giai cấp tư sản",
                "B. Xây dựng nhà nước phục vụ lợi ích toàn dân",
                "C. Tăng quyền lực cá nhân",
                "D. Giảm dân chủ"
            ],
            correct: 1
        },
        {
            question: "Kết luận quan trọng nhất về bầu cử ở Việt Nam?",
            options: [
                "A. Chỉ là thủ tục",
                "B. Là quyền làm chủ thực sự của nhân dân, thể hiện dân chủ XHCN",
                "C. Không cần thiết",
                "D. Giống bầu cử tư sản"
            ],
            correct: 1
        },
        {
            question: "Vì sao cần 3 vòng hiệp thương trong bầu cử Việt Nam?",
            options: [
                "A. Để sàng lọc ứng viên được nhân dân thực sự tín nhiệm",
                "B. Để Đảng chỉ định",
                "C. Không cần thiết",
                "D. Chỉ mang tính hình thức"
            ],
            correct: 0
        }
    ]
};

// Player stats
let health = 3;
let maxHealth = 3;
let hasShield = false;
let canShoot = false;
let hasSkill = false;
let skillType = 'none'; // 'dash', 'shoot', 'shield'
let lastSkillUse = 0;
let skillCooldown = 3000; // 3 seconds
let questionsAnswered = 0;
let currentQuestionIndex = 0;
let isBossFight = false;
let lastQuestionTime = 0;
let questionCooldown = 3000; // 3 seconds between questions

// New powerup system
let activePowerups = new Set();
let powerupHistory = []; // Track used powerups to avoid duplication
let totalGameTime = 0; // Track total time across all chapters
let chapterTimes = [0, 0, 0]; // Track individual chapter times

// New enemy types and their introductions
let enemyIntroduced = {
    bat: false,
    ghost: false,
    worm: false,
    spider: false,
    demon: false,
    eye: false,
    skull: false,
    tentacle: false,
    shadow: false
};

// Chapter-specific enemy data
const chapterEnemies = {
    1: ['bat', 'ghost', 'worm'], // Chapter 1 enemies
    2: ['bat', 'ghost', 'worm', 'spider', 'demon', 'eye'], // Chapter 2 enemies with all previous enemies for balance
    3: ['skull', 'tentacle', 'shadow'] // Chapter 3 enemies
};

// Enemy info for introductions
const enemyInfo = {
    bat: {
        name: 'Dơi Cổ Điển',
        skills: 'Bay thẳng, tốc độ vừa phải'
    },
    ghost: {
        name: 'Hồn Ma Phiêu Lãng', 
        skills: 'Ẩn hiện không định, khó dự đoán'
    },
    worm: {
        name: 'Sâu Đất Khoan Xuyên',
        skills: 'Khoan từ dưới lên, tấn công bất ngờ'
    },
    spider: {
        name: 'Nhện Độc Tốc Hành',
        skills: 'Di chuyển rất nhanh, khó né tránh'
    },
    demon: {
        name: 'Ác Quỷ Teleport',
        skills: 'Dịch chuyển tức thời giữa các lane'
    },
    eye: {
        name: 'Con Mắt Giám Sát',
        skills: 'Bay chậm nhưng bắn laser theo dõi'
    },
    skull: {
        name: 'Đầu Lâu Săn Mồi',
        skills: 'Tự động săn theo helicopter'
    },
    tentacle: {
        name: 'Xúc Tu Khổng Lồ',
        skills: 'Lướt ngang màn hình, phải nhảy qua'
    },
    shadow: {
        name: 'Bóng Tối Hủy Diệt',
        skills: 'Tăng tốc đột ngột và bám theo mục tiêu'
    }
};

// Enhanced powerup system
const allPowerups = [
    {
        id: 'shoot',
        name: 'Súng Máy',
        icon: '🔫',
        description: 'Có thể bắn để tiêu diệt quái vật'
    },
    {
        id: 'heal1',
        name: 'Hồi Máu Nhỏ',
        icon: '❤️',
        description: 'Hồi phục 1 máu'
    },
    {
        id: 'heal3',
        name: 'Hồi Máu Lớn',
        icon: '💖',
        description: 'Hồi phục 3 máu'
    },
    {
        id: 'timeReduce',
        name: 'Giảm Thời Gian',
        icon: '⏱️',
        description: 'Giảm 10 giây'
    },
    {
        id: 'shield',
        name: 'Khiên Bảo Vệ',
        icon: '🛡️',
        description: 'Miễn nhiễm một lần sát thương'
    },
    {
        id: 'speed',
        name: 'Tăng Tốc',
        icon: '💨',
        description: 'Tăng tốc độ di chuyển'
    },
    {
        id: 'slowEnemy',
        name: 'Làm Chậm Quái',
        icon: '🐌',
        description: 'Quái vật di chuyển chậm lại'
    },
    {
        id: 'autoShoot',
        name: 'Bắn Tự Động',
        icon: '🎯',
        description: 'Tự động bắn liên tục'
    },
    {
        id: 'maxHealth',
        name: 'Tăng Giới Hạn Máu',
        icon: '💗',
        description: 'Tăng giới hạn máu tối đa lên 5'
    },
    {
        id: 'invisible',
        name: 'Tàng Hình',
        icon: '👻',
        description: 'Tạm thời vô hình với quái vật'
    },
    {
        id: 'freeze',
        name: 'Đóng Băng',
        icon: '❄️',
        description: 'Dừng tất cả quái vật trong 5 giây'
    },
    {
        id: 'clearAll',
        name: 'Xóa Sổ',
        icon: '💥',
        description: 'Xóa tất cả quái vật trên màn hình'
    },
    {
        id: 'skillDash',
        name: 'Skill: Lướt Nhanh',
        icon: '⚡',
        description: 'Phím Alt: Lướt nhanh qua lane (tránh damage)'
    },
    {
        id: 'skillShoot',
        name: 'Skill: Laser Xuyên',
        icon: '🔥',
        description: 'Phím Alt: Bắn laser xuyên suốt màn hình'
    },
    {
        id: 'skillShield',
        name: 'Skill: Khiên Tức Thời',
        icon: '🛡️',
        description: 'Phím Alt: Tạo khiên bảo vệ 3 giây'
    }
];

// Game classes
class Helicopter {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height - 80;
        this.width = 50;
        this.height = 40;
        this.lane = 1; // 0, 1, 2 (left, center, right)
        this.targetX = this.x;
        this.speed = 8;
        this.rotorFrame = 0;
        this.hoverFrame = 0;
        this.isMoving = false;
    }

    update() {
        // Smooth movement to target lane
        this.isMoving = Math.abs(this.x - this.targetX) > 2;
        if (this.isMoving) {
            this.x += (this.targetX - this.x) * 0.2;
        } else {
            this.x = this.targetX;
        }
        
        // Always animate rotor and hover
        this.rotorFrame += 0.8; // Fast rotor animation
        this.hoverFrame += 0.1; // Slow hover animation
    }

    draw() {
        const hoverOffset = Math.sin(this.hoverFrame) * 2; // Gentle hover effect
        
        // Draw helicopter body
        const bodyGradient = ctx.createLinearGradient(this.x - 25, this.y - 10, this.x + 25, this.y + 10);
        bodyGradient.addColorStop(0, '#4A90E2');
        bodyGradient.addColorStop(0.5, '#357ABD');
        bodyGradient.addColorStop(1, '#2E5984');
        ctx.fillStyle = bodyGradient;
        ctx.fillRect(this.x - 25, this.y - 10 + hoverOffset, 50, 20);
        
        // Draw cockpit
        const cockpitGradient = ctx.createLinearGradient(this.x - 20, this.y - 20, this.x + 20, this.y - 5);
        cockpitGradient.addColorStop(0, '#87CEEB');
        cockpitGradient.addColorStop(0.5, '#6BB6FF');
        cockpitGradient.addColorStop(1, '#4A90E2');
        ctx.fillStyle = cockpitGradient;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y - 15 + hoverOffset, 20, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw cockpit window reflection
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x - 5, this.y - 18 + hoverOffset, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw tail boom
        ctx.fillStyle = '#357ABD';
        ctx.fillRect(this.x + 20, this.y - 3 + hoverOffset, 25, 6);
        
        // Draw tail fin
        ctx.fillStyle = '#2E5984';
        ctx.beginPath();
        ctx.moveTo(this.x + 40, this.y - 8 + hoverOffset);
        ctx.lineTo(this.x + 50, this.y - 12 + hoverOffset);
        ctx.lineTo(this.x + 50, this.y + 2 + hoverOffset);
        ctx.lineTo(this.x + 45, this.y + 3 + hoverOffset);
        ctx.fill();
        
        // Draw main rotor (spinning effect)
        const rotorBlur = Math.sin(this.rotorFrame) * 0.3;
        ctx.strokeStyle = `rgba(200, 200, 200, ${0.7 + rotorBlur})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y - 25 + hoverOffset, 35, 3, this.rotorFrame * 0.1, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw rotor hub
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 25 + hoverOffset, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw tail rotor
        ctx.strokeStyle = 'rgba(200, 200, 200, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(this.x + 47, this.y - 5 + hoverOffset, 2, 8, this.rotorFrame * 0.15, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw landing skids
        ctx.fillStyle = '#666';
        ctx.fillRect(this.x - 20, this.y + 8 + hoverOffset, 40, 3);
        ctx.fillRect(this.x - 15, this.y + 11 + hoverOffset, 8, 2);
        ctx.fillRect(this.x + 7, this.y + 11 + hoverOffset, 8, 2);
        
        // Draw shield if active
        if (hasShield) {
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#00ff00';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(this.x, this.y + hoverOffset, this.width/2 + 15, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
    }

    moveTo(lane) {
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.targetX = lanePositions[lane];
    }

    shoot() {
        if (canShoot) {
            bullets.push(new Bullet(this.x, this.y - 40));
        }
    }
}

class Bat {
    constructor(lane) {
        this.type = 'bat';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -30;
        this.width = 30;
        this.height = 20;
        this.speed = 3 + (currentChapter - 1) * 0.5; // Increase speed by chapter
        this.wingFlap = 0;
    }

    update() {
        // Apply slow effect if active
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        this.y += effectiveSpeed;
        this.wingFlap += 0.3;
    }

    draw() {
        // Shadow removed for cleaner bright theme
        
        // Draw wings with flapping animation and gradient
        const wingOffset = Math.sin(this.wingFlap) * 5;
        const wingRotation = Math.sin(this.wingFlap) * 0.3;
        
        // Wing gradients
        const wingGradient = ctx.createRadialGradient(this.x - 12, this.y + wingOffset, 0, this.x - 12, this.y + wingOffset, 12);
        wingGradient.addColorStop(0, '#3d2820');
        wingGradient.addColorStop(0.5, '#2d1810');
        wingGradient.addColorStop(1, '#1a0f08');
        
        // Left wing
        ctx.save();
        ctx.translate(this.x - 12, this.y + wingOffset);
        ctx.rotate(wingRotation);
        ctx.fillStyle = wingGradient;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0d0504';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        
        // Right wing
        ctx.save();
        ctx.translate(this.x + 12, this.y + wingOffset);
        ctx.rotate(-wingRotation);
        ctx.fillStyle = wingGradient;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0d0504';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        
        // Draw bat body with gradient
        const bodyGradient = ctx.createLinearGradient(this.x - 8, this.y - 5, this.x + 8, this.y + 5);
        bodyGradient.addColorStop(0, '#4d3020');
        bodyGradient.addColorStop(0.5, '#2d1810');
        bodyGradient.addColorStop(1, '#1d1008');
        ctx.fillStyle = bodyGradient;
        ctx.fillRect(this.x - 8, this.y - 5, 16, 10);
        
        // Body outline
        ctx.strokeStyle = '#0d0504';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x - 8, this.y - 5, 16, 10);
        
        // Draw ears
        ctx.fillStyle = '#2d1810';
        ctx.beginPath();
        ctx.moveTo(this.x - 6, this.y - 5);
        ctx.lineTo(this.x - 4, this.y - 9);
        ctx.lineTo(this.x - 2, this.y - 5);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(this.x + 2, this.y - 5);
        ctx.lineTo(this.x + 4, this.y - 9);
        ctx.lineTo(this.x + 6, this.y - 5);
        ctx.fill();
        
        // Eyes with glow effect
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 5;
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye pupils
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 3, this.y - 2, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 3, this.y - 2, 1, 0, Math.PI * 2);
        ctx.fill();
        
        // Small fangs
        ctx.fillStyle = '#fff';
        ctx.fillRect(this.x - 2, this.y + 2, 1, 3);
        ctx.fillRect(this.x + 1, this.y + 2, 1, 3);
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Ghost {
    constructor(lane) {
        this.type = 'ghost';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -30;
        this.width = 35;
        this.height = 25;
        this.speed = 2.5 + (currentChapter - 1) * 0.5;
        this.phase = 0;
        this.isVisible = true;
        this.visibilityTimer = 0;
        this.float = 0;
    }

    update() {
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        this.y += effectiveSpeed;
        this.phase += 0.15;
        this.float += 0.08;
        
        // Visibility mechanic - appears and disappears
        this.visibilityTimer++;
        if (this.visibilityTimer > 120) { // 2 seconds at 60fps
            this.isVisible = !this.isVisible;
            this.visibilityTimer = 0;
        }
    }

    draw() {
        if (!this.isVisible) return; // Don't draw when invisible
        
        const floatOffset = Math.sin(this.float) * 3;
        const phaseAlpha = 0.7 + Math.sin(this.phase) * 0.3;
        
        // Ghost body with transparency
        ctx.globalAlpha = phaseAlpha;
        ctx.fillStyle = '#e6e6fa';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + floatOffset, this.width/2, this.height/2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ghost tail (wavy bottom)
        ctx.fillStyle = '#d8bfd8';
        for (let i = 0; i < 5; i++) {
            const waveX = this.x - this.width/2 + (i * this.width/4);
            const waveY = this.y + this.height/2 + floatOffset + Math.sin(this.phase + i) * 3;
            ctx.beginPath();
            ctx.arc(waveX, waveY, 4, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Glowing eyes
        ctx.shadowColor = '#ff0080';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#ff0080';
        ctx.beginPath();
        ctx.arc(this.x - 8, this.y - 5 + floatOffset, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 8, this.y - 5 + floatOffset, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Worm {
    constructor(lane) {
        this.type = 'worm';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = canvas.height + 50; // Start from bottom
        this.width = 25;
        this.height = 40;
        this.speed = 2 + (currentChapter - 1) * 0.3;
        this.drillFrame = 0;
        this.isEmerging = true;
        this.emergeDist = 0;
        this.maxEmerge = 80;
    }

    update() {
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        
        if (this.isEmerging && this.emergeDist < this.maxEmerge) {
            // Emerging from underground
            this.y -= effectiveSpeed;
            this.emergeDist += effectiveSpeed;
        } else {
            // Moving up normally
            this.isEmerging = false;
            this.y -= effectiveSpeed * 0.7; // Slower after emerging
        }
        
        this.drillFrame += 0.4;
    }

    draw() {
        const drillRotation = this.drillFrame;
        
        // Worm body segments
        const segments = 6;
        for (let i = 0; i < segments; i++) {
            const segmentY = this.y + i * 6;
            const segmentSize = this.width/2 - i * 2;
            const segmentColor = `hsl(${30 + i * 10}, 70%, ${40 + i * 5}%)`;
            
            ctx.fillStyle = segmentColor;
            ctx.beginPath();
            ctx.arc(this.x, segmentY, Math.max(segmentSize, 3), 0, Math.PI * 2);
            ctx.fill();
            
            // Segment rings
            ctx.strokeStyle = '#654321';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        
        // Drill head with rotation
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(drillRotation);
        
        // Drill tip
        ctx.fillStyle = '#8b4513';
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-8, 0);
        ctx.lineTo(8, 0);
        ctx.fill();
        
        // Drill spirals
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            const angle = (drillRotation * 2 + i * Math.PI * 2/3);
            ctx.beginPath();
            ctx.arc(0, -5, 6, angle, angle + Math.PI/2);
            ctx.stroke();
        }
        
        ctx.restore();
        
        // Warning indicator when emerging
        if (this.isEmerging) {
            ctx.fillStyle = 'rgba(255, 165, 0, 0.7)';
            ctx.fillRect(this.x - 15, canvas.height - 30, 30, 20);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('⚠', this.x, canvas.height - 15);
        }
    }

    isOffScreen() {
        return this.y < -50;
    }
}

class Spider {
    constructor(lane) {
        this.type = 'spider';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -30;
        this.width = 28;
        this.height = 22;
        this.speed = 3.2 + (currentChapter - 1) * 0.5; // Reduced speed for better balance
        this.legAnimation = 0;
        this.zigzag = 0;
    }

    update() {
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        this.y += effectiveSpeed;
        this.legAnimation += 0.4;
        this.zigzag += 0.2;
        
        // Zigzag movement
        this.x += Math.sin(this.zigzag) * 2;
    }

    draw() {
        const legOffset = Math.sin(this.legAnimation) * 2;
        
        // Spider body
        ctx.fillStyle = '#8b0000';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.width/2, this.height/2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Spider legs (8 legs)
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI / 2) + legOffset * 0.1;
            const legLength = 15;
            
            // Left side legs
            ctx.beginPath();
            ctx.moveTo(this.x - this.width/4, this.y);
            ctx.lineTo(this.x - this.width/4 - Math.cos(angle) * legLength, 
                      this.y + Math.sin(angle) * legLength);
            ctx.stroke();
            
            // Right side legs
            ctx.beginPath();
            ctx.moveTo(this.x + this.width/4, this.y);
            ctx.lineTo(this.x + this.width/4 + Math.cos(angle) * legLength, 
                      this.y + Math.sin(angle) * legLength);
            ctx.stroke();
        }
        
        // Eyes
        ctx.fillStyle = '#ff0000';
        for (let i = 0; i < 4; i++) {
            const eyeX = this.x - 6 + (i % 2) * 12;
            const eyeY = this.y - 5 + Math.floor(i / 2) * 6;
            ctx.beginPath();
            ctx.arc(eyeX, eyeY, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Demon {
    constructor(lane) {
        this.type = 'demon';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -30;
        this.width = 32;
        this.height = 28;
        this.speed = 2.5 + (currentChapter - 1) * 0.4; // Reduced speed for better balance
        this.teleportTimer = 0;
        this.flame = 0;
        this.isVisible = true;
        this.teleportCooldown = 180; // 3 seconds
    }

    update() {
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        this.y += effectiveSpeed;
        this.flame += 0.3;
        this.teleportTimer++;
        
        // Teleport mechanic
        if (this.teleportTimer >= this.teleportCooldown) {
            this.teleport();
            this.teleportTimer = 0;
        }
    }

    teleport() {
        // Disappear briefly
        this.isVisible = false;
        setTimeout(() => {
            // Teleport to random lane
            const newLane = Math.floor(Math.random() * 3);
            const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
            this.x = lanePositions[newLane];
            this.lane = newLane;
            this.isVisible = true;
        }, 300);
    }

    draw() {
        if (!this.isVisible) {
            // Draw teleport effect
            ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 20, 0, Math.PI * 2);
            ctx.fill();
            return;
        }
        
        const flameHeight = 3 + Math.sin(this.flame) * 2;
        
        // Demon body
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
        
        // Horns
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.moveTo(this.x - 8, this.y - this.height/2);
        ctx.lineTo(this.x - 12, this.y - this.height/2 - 8);
        ctx.lineTo(this.x - 4, this.y - this.height/2 - 6);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + 8, this.y - this.height/2);
        ctx.lineTo(this.x + 12, this.y - this.height/2 - 8);
        ctx.lineTo(this.x + 4, this.y - this.height/2 - 6);
        ctx.fill();
        
        // Flaming eyes
        ctx.shadowColor = '#ff4500';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#ff4500';
        ctx.beginPath();
        ctx.arc(this.x - 6, this.y - 5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 5, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Flame aura
        ctx.fillStyle = `rgba(255, 69, 0, 0.4)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width/2 + flameHeight, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Eye {
    constructor(lane) {
        this.type = 'eye';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -30;
        this.width = 35;
        this.height = 35;
        this.speed = 1.5 + (currentChapter - 1) * 0.3; // Slow movement
        this.blink = 0;
        this.lastLaser = 0;
        this.laserCooldown = 3000; // 3 seconds
        this.pupilFollow = 0;
        this.lasers = [];
    }

    update() {
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        this.y += effectiveSpeed;
        this.blink += 0.1;
        this.pupilFollow += 0.05;
        
        // Shoot laser periodically
        if (Date.now() - this.lastLaser > this.laserCooldown && this.y > 50) {
            this.shootLaser();
            this.lastLaser = Date.now();
        }
        
        // Update lasers
        this.lasers.forEach((laser, index) => {
            laser.y += 6; // Laser speed
            if (laser.y > canvas.height + 50) {
                this.lasers.splice(index, 1);
            }
        });
    }

    shootLaser() {
        // Aim towards helicopter
        if (helicopter) {
            this.lasers.push({
                x: this.x,
                y: this.y + 15,
                targetX: helicopter.x,
                width: 4,
                height: 15
            });
        }
    }

    draw() {
        const blinkValue = Math.sin(this.blink) * 0.3 + 0.7;
        
        // Eye base (sclera)
        ctx.fillStyle = '#f0f0f0';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye outline
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Iris
        ctx.fillStyle = '#ff4500';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width/3, 0, Math.PI * 2);
        ctx.fill();
        
        // Pupil (follows helicopter)
        let pupilX = this.x;
        let pupilY = this.y;
        if (helicopter) {
            const dx = helicopter.x - this.x;
            const dy = helicopter.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance > 0) {
                pupilX += (dx / distance) * 3;
                pupilY += (dy / distance) * 3;
            }
        }
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(pupilX, pupilY, this.width/6, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(pupilX - 2, pupilY - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyelids (blinking effect)
        if (blinkValue < 0.9) {
            ctx.fillStyle = '#ffaaaa';
            ctx.beginPath();
            ctx.ellipse(this.x, this.y - this.height/4, this.width/2, this.height/4 * (1 - blinkValue), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(this.x, this.y + this.height/4, this.width/2, this.height/4 * (1 - blinkValue), 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw lasers
        this.lasers.forEach(laser => {
            ctx.fillStyle = '#ff0000';
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 10;
            ctx.fillRect(laser.x - laser.width/2, laser.y - laser.height/2, laser.width, laser.height);
            ctx.shadowBlur = 0;
        });
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Skull {
    constructor(lane) {
        this.type = 'skull';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -30;
        this.width = 30;
        this.height = 25;
        this.speed = 2.5 + (currentChapter - 1) * 0.5;
        this.targetX = this.x;
        this.glow = 0;
    }

    update() {
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        this.y += effectiveSpeed;
        this.glow += 0.1;
        
        // Home in on helicopter
        if (helicopter) {
            const dx = helicopter.x - this.x;
            this.x += dx * 0.02; // Slowly move toward helicopter
        }
    }

    draw() {
        const glowIntensity = 0.5 + Math.sin(this.glow) * 0.5;
        
        // Skull body
        ctx.fillStyle = '#f5f5dc';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.width/2, this.height/2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye sockets
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 6, this.y - 3, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 3, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Glowing eyes
        ctx.shadowColor = '#00ff00';
        ctx.shadowBlur = 10;
        ctx.fillStyle = `rgba(0, 255, 0, ${glowIntensity})`;
        ctx.beginPath();
        ctx.arc(this.x - 6, this.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Nasal cavity
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - 2, this.y + 4);
        ctx.lineTo(this.x + 2, this.y + 4);
        ctx.fill();
        
        // Jaw
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y + 8, 8, 0, Math.PI);
        ctx.stroke();
        
        // Teeth
        ctx.fillStyle = '#fff';
        for (let i = -2; i <= 2; i++) {
            ctx.fillRect(this.x + i * 3 - 1, this.y + 8, 2, 4);
        }
        
        ctx.shadowBlur = 0;
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Tentacle {
    constructor(lane) {
        this.type = 'tentacle';
        this.lane = lane;
        this.x = -50; // Start from left
        this.y = 200 + Math.random() * 200; // Random height
        this.width = 80;
        this.height = 30;
        this.speed = 4 + (currentChapter - 1) * 0.5;
        this.wave = 0;
        this.segments = [];
        
        // Create tentacle segments
        for (let i = 0; i < 8; i++) {
            this.segments.push({
                x: this.x - i * 10,
                y: this.y,
                size: 15 - i * 1.5
            });
        }
    }

    update() {
        const effectiveSpeed = activePowerups.has('slowEnemy') ? this.speed * 0.5 : this.speed;
        this.x += effectiveSpeed;
        this.wave += 0.15;
        
        // Update segments with wave motion
        for (let i = 0; i < this.segments.length; i++) {
            this.segments[i].x = this.x - i * 10;
            this.segments[i].y = this.y + Math.sin(this.wave + i * 0.3) * 15;
        }
    }

    draw() {
        // Draw tentacle segments
        ctx.fillStyle = '#800080';
        for (let i = this.segments.length - 1; i >= 0; i--) {
            const segment = this.segments[i];
            ctx.beginPath();
            ctx.arc(segment.x, segment.y, segment.size, 0, Math.PI * 2);
            ctx.fill();
            
            // Suckers
            if (i % 2 === 0) {
                ctx.fillStyle = '#ff69b4';
                ctx.beginPath();
                ctx.arc(segment.x, segment.y, segment.size * 0.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#800080';
            }
        }
        
        // Warning indicator when approaching
        if (this.x < 50 && this.x > -100) {
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.fillRect(0, this.y - 15, 50, 30);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('!', 25, this.y + 5);
        }
    }

    isOffScreen() {
        return this.x > canvas.width + 100;
    }
}

class Shadow {
    constructor(lane) {
        this.type = 'shadow';
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -30;
        this.width = 35;
        this.height = 30;
        this.speed = 2 + (currentChapter - 1) * 0.5;
        this.normalSpeed = this.speed;
        this.dashSpeed = this.speed * 3;
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;
        this.shadowPhase = 0;
        this.targetX = this.x;
    }

    update() {
        const baseSpeed = activePowerups.has('slowEnemy') ? this.normalSpeed * 0.5 : this.normalSpeed;
        
        // Dash behavior
        this.dashCooldown--;
        if (this.dashCooldown <= 0 && !this.isDashing && this.y > 100) {
            this.isDashing = true;
            this.dashTimer = 30; // 0.5 seconds at 60fps
            this.dashCooldown = 180; // 3 seconds cooldown
            
            // Target helicopter position
            if (helicopter) {
                this.targetX = helicopter.x;
            }
        }
        
        if (this.isDashing) {
            // Dash towards target
            const effectiveSpeed = activePowerups.has('slowEnemy') ? this.dashSpeed * 0.5 : this.dashSpeed;
            this.y += effectiveSpeed;
            
            // Move towards target X
            const dx = this.targetX - this.x;
            this.x += dx * 0.1;
            
            this.dashTimer--;
            if (this.dashTimer <= 0) {
                this.isDashing = false;
            }
        } else {
            // Normal movement
            this.y += baseSpeed;
        }
        
        this.shadowPhase += 0.15;
    }

    draw() {
        const phaseAlpha = this.isDashing ? 
            0.9 + Math.sin(this.shadowPhase * 4) * 0.1 : 
            0.6 + Math.sin(this.shadowPhase) * 0.2;
        
        // Shadow body with transparency
        ctx.globalAlpha = phaseAlpha;
        
        if (this.isDashing) {
            // Dash effect - elongated shadow
            ctx.fillStyle = '#4a0080';
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.width/2, this.height * 1.5, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Dash particles
            for (let i = 0; i < 5; i++) {
                const particleX = this.x + (Math.random() - 0.5) * 20;
                const particleY = this.y + (Math.random() - 0.5) * 20;
                ctx.fillStyle = '#8a00ff';
                ctx.beginPath();
                ctx.arc(particleX, particleY, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            // Normal shadow form
            ctx.fillStyle = '#2a0040';
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.width/2, this.height/2, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Shadow wisps
        for (let i = 0; i < 3; i++) {
            const wispX = this.x + Math.sin(this.shadowPhase + i) * 15;
            const wispY = this.y + Math.cos(this.shadowPhase + i) * 10;
            const wispSize = 3 + Math.sin(this.shadowPhase * 2 + i) * 2;
            
            ctx.fillStyle = '#6a0099';
            ctx.beginPath();
            ctx.arc(wispX, wispY, wispSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Glowing eyes
        ctx.shadowColor = '#ff00ff';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ff00ff';
        ctx.beginPath();
        ctx.arc(this.x - 6, this.y - 5, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 5, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
        
        // Dash warning
        if (this.dashCooldown > 150 && this.dashCooldown < 180) {
            ctx.fillStyle = 'rgba(255, 0, 255, 0.5)';
            ctx.fillRect(this.x - 20, this.y - 30, 40, 15);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('DASH!', this.x, this.y - 20);
        }
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class QuestionMark {
    constructor(lane) {
        this.lane = lane;
        const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        this.x = lanePositions[lane];
        this.y = -40;
        this.width = 40;
        this.height = 40;
        this.speed = 2.5;
        this.pulse = 0;
    }

    update() {
        this.y += this.speed;
        this.pulse += 0.2;
    }

    draw() {
        const pulseSize = 12 + Math.sin(this.pulse) * 6;
        
        // Draw outer glow
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 20;
        ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, pulseSize + 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw question mark background
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x, this.y, pulseSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw inner highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFEF94';
        ctx.beginPath();
        ctx.arc(this.x - pulseSize/4, this.y - pulseSize/4, pulseSize/3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw question mark
        ctx.fillStyle = '#000';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', this.x, this.y);
        
        // Reset shadow
        ctx.shadowBlur = 0;
    }

    isOffScreen() {
        return this.y > canvas.height + 50;
    }
}

class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 8;
        this.speed = 8;
    }

    update() {
        this.y -= this.speed;
    }

    draw() {
        // Draw bullet trail
        ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
        ctx.fillRect(this.x - this.width/2, this.y, this.width, 15);
        
        // Draw bullet core with gradient
        const bulletGradient = ctx.createLinearGradient(this.x - this.width/2, this.y - this.height/2, this.x + this.width/2, this.y + this.height/2);
        bulletGradient.addColorStop(0, '#ffff88');
        bulletGradient.addColorStop(0.5, '#ffff00');
        bulletGradient.addColorStop(1, '#ffaa00');
        
        ctx.fillStyle = bulletGradient;
        ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
        
        // Add outer glow
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x - this.width/4, this.y - this.height/4, this.width/2, this.height/2);
        
        // Add core highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x - 1, this.y - this.height/2, 1, this.height);
    }

    isOffScreen() {
        return this.y < -10;
    }
}

class Boss {
    constructor(chapter) {
        this.chapter = chapter;
        this.x = canvas.width / 2;
        this.y = 120;
        this.width = canvas.width * 0.8; // Chiếm hầu hết 3 lanes
        this.height = 120;
        this.health = 5;
        this.maxHealth = 5;
        this.lastAttack = 0;
        this.attackCooldown = 4000; // 4 seconds
        this.pulse = 0;
        this.breathe = 0;
        this.eyeGlow = 0;
        
        const names = ["Quái Vật Toàn Cầu Hóa", "Ác Ma Liên Minh", "Yêu Tinh Phân Hóa"];
        this.name = names[chapter - 1];
    }

    update() {
        this.pulse += 0.1;
        this.breathe += 0.05;
        this.eyeGlow += 0.15;
        
        // Boss attacks
        if (Date.now() - this.lastAttack > this.attackCooldown) {
            this.attack();
            this.lastAttack = Date.now();
        }
    }

    attack() {
        switch(this.chapter) {
            case 1: // Summon chapter 1 enemies
                const lane1 = Math.floor(Math.random() * 3);
                const chap1Enemies = ['bat', 'ghost'];
                for (let i = 0; i < 3; i++) {
                    setTimeout(() => {
                        const enemyType = chap1Enemies[Math.floor(Math.random() * chap1Enemies.length)];
                        enemies.push(createEnemy(enemyType, lane1));
                    }, i * 200);
                }
                break;
                
            case 2: // Summon chapter 2 enemies with mixed types
                const lane2 = Math.floor(Math.random() * 3);
                const chap2Enemies = ['spider', 'demon'];
                for (let i = 0; i < 2; i++) {
                    setTimeout(() => {
                        const enemyType = chap2Enemies[Math.floor(Math.random() * chap2Enemies.length)];
                        enemies.push(createEnemy(enemyType, lane2));
                        enemies.push(createEnemy(enemyType, (lane2 + 1) % 3));
                    }, i * 300);
                }
                break;
                
            case 3: // Summon chapter 3 enemies across all lanes
                const chap3Enemies = ['skull', 'tentacle'];
                for (let lane = 0; lane < 3; lane++) {
                    setTimeout(() => {
                        const enemyType = chap3Enemies[Math.floor(Math.random() * chap3Enemies.length)];
                        enemies.push(createEnemy(enemyType, lane));
                    }, lane * 150);
                }
                break;
        }
    }

    draw() {
        const pulseSize = 15 + Math.sin(this.pulse) * 8;
        const breatheOffset = Math.sin(this.breathe) * 3;
        const eyeGlowIntensity = 0.5 + Math.sin(this.eyeGlow) * 0.5;
        
        // Draw boss body (scary monster) with breathing animation
        const bodyY = this.y + breatheOffset;
        ctx.fillStyle = '#4a0e4e';
        ctx.fillRect(this.x - this.width/2, bodyY - this.height/2, this.width, this.height);
        
        // Draw spikes across the top
        ctx.fillStyle = '#2d082f';
        const numSpikes = Math.floor(this.width / 40);
        for (let i = 0; i < numSpikes; i++) {
            const spikeX = this.x - this.width/2 + (i * this.width/numSpikes) + 20;
            const spikeHeight = 15 + Math.sin(this.pulse + i) * 5;
            ctx.beginPath();
            ctx.moveTo(spikeX - 10, bodyY - this.height/2);
            ctx.lineTo(spikeX, bodyY - this.height/2 - spikeHeight);
            ctx.lineTo(spikeX + 10, bodyY - this.height/2);
            ctx.fill();
        }
        
        // Draw evil eyes with glow effect
        const eyeSize = 12 + Math.sin(this.breathe) * 2;
        ctx.shadowColor = `rgba(255, 0, 0, ${eyeGlowIntensity})`;
        ctx.shadowBlur = 15;
        
        ctx.fillStyle = `rgba(255, 0, 0, ${eyeGlowIntensity})`;
        ctx.beginPath();
        ctx.arc(this.x - 40, bodyY - 20, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 40, bodyY - 20, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw pupils
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 40, bodyY - 20, eyeSize/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 40, bodyY - 20, eyeSize/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw animated mouth
        const mouthWidth = 50 + Math.sin(this.breathe) * 10;
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.x, bodyY + 20, mouthWidth/2, 0, Math.PI);
        ctx.stroke();
        
        // Draw multiple fangs
        ctx.fillStyle = '#fff';
        for (let i = -2; i <= 2; i++) {
            if (i === 0) continue;
            const fangX = this.x + i * 15;
            const fangSize = Math.abs(i) === 2 ? 15 : 20;
            ctx.beginPath();
            ctx.moveTo(fangX - 3, bodyY + 20);
            ctx.lineTo(fangX, bodyY + 20 + fangSize);
            ctx.lineTo(fangX + 3, bodyY + 20);
            ctx.fill();
        }
        
        // Pulsing aura with multiple layers
        for (let i = 0; i < 3; i++) {
            ctx.strokeStyle = `rgba(255, 0, 0, ${0.2 - i * 0.05})`;
            ctx.lineWidth = 3 - i;
            ctx.beginPath();
            ctx.arc(this.x, bodyY, this.width/2 + pulseSize + i * 10, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // Draw boss health outline
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - this.width/2, bodyY - this.height/2, this.width, this.height);
    }

    takeDamage() {
        this.health--;
        return this.health <= 0;
    }
}

// Enemy introduction system
function introduceNewEnemy(enemyType) {
    if (enemyIntroduced[enemyType]) return;
    
    enemyIntroduced[enemyType] = true;
    const info = enemyInfo[enemyType];
    
    showPause(`🆕 Quái Mới Xuất Hiện!`, 
        `${info.name}\n\nKỹ năng: ${info.skills}`, 
        () => {
            gameState = 'playing';
        });
}

// Enhanced powerup system with no duplicates
function giveSmartRandomBuff() {
    // Get available powerups for current chapter (exclude used ones)
    const chapterPowerups = allPowerups.filter(p => 
        !powerupHistory.includes(p.id) || 
        (p.id === 'heal1' && health < maxHealth) || 
        (p.id === 'heal3' && health < maxHealth)
    );
    
    if (chapterPowerups.length === 0) {
        // If all used, reset for this chapter but keep some restrictions
        powerupHistory = [];
        return giveSmartRandomBuff();
    }
    
    const powerup = chapterPowerups[Math.floor(Math.random() * chapterPowerups.length)];
    powerupHistory.push(powerup.id);
    
    // Apply powerup effect
    applyPowerup(powerup);
}

function applyPowerup(powerup) {
    activePowerups.add(powerup.id);
    
    switch(powerup.id) {
        case 'shoot':
            canShoot = true;
            showMessage(`${powerup.icon} ${powerup.name}!`, '#00ff00');
            break;
        case 'heal1':
            if (health < maxHealth) {
                health++;
                showMessage(`${powerup.icon} ${powerup.name}!`, '#ff69b4');
            } else {
                showMessage('❤️ Máu đã đầy!', '#ffff00');
            }
            break;
        case 'heal3':
            health = maxHealth;
            showMessage(`${powerup.icon} ${powerup.name}!`, '#ff1493');
            break;
        case 'timeReduce':
            gameTime = Math.max(0, gameTime - 10);
            showMessage(`${powerup.icon} ${powerup.name}!`, '#00bfff');
            break;
        case 'shield':
            hasShield = true;
            showMessage(`${powerup.icon} ${powerup.name}!`, '#ffd700');
            break;
        case 'speed':
            helicopter.speed = 12;
            showMessage(`${powerup.icon} ${powerup.name}!`, '#00ff88');
            setTimeout(() => {
                helicopter.speed = 8;
                activePowerups.delete('speed');
            }, 8000);
            break;
        case 'slowEnemy':
            showMessage(`${powerup.icon} ${powerup.name}!`, '#9966ff');
            setTimeout(() => {
                activePowerups.delete('slowEnemy');
            }, 10000);
            break;
        case 'autoShoot':
            showMessage(`${powerup.icon} ${powerup.name}!`, '#ff6600');
            const autoShootInterval = setInterval(() => {
                if (activePowerups.has('autoShoot') && canShoot) {
                    helicopter.shoot();
                }
            }, 500);
            setTimeout(() => {
                activePowerups.delete('autoShoot');
                clearInterval(autoShootInterval);
            }, 12000);
            break;
        case 'maxHealth':
            maxHealth = 5;
            health = Math.min(health + 2, maxHealth); // Tăng 2 máu khi nhận powerup
            showMessage(`${powerup.icon} ${powerup.name}!`, '#ff1493');
            break;
        case 'invisible':
            showMessage(`${powerup.icon} ${powerup.name}!`, '#aa88ff');
            setTimeout(() => {
                activePowerups.delete('invisible');
            }, 6000);
            break;
        case 'freeze':
            showMessage(`${powerup.icon} ${powerup.name}!`, '#00ffff');
            setTimeout(() => {
                activePowerups.delete('freeze');
            }, 5000);
            break;
        case 'clearAll':
            // Clear all enemies immediately
            enemies = [];
            showMessage(`${powerup.icon} ${powerup.name}!`, '#ff4500');
            break;
        case 'skillDash':
            hasSkill = true;
            skillType = 'dash';
            showMessage(`${powerup.icon} ${powerup.name}!`, '#ffff00');
            break;
        case 'skillShoot':
            hasSkill = true;
            skillType = 'shoot';
            showMessage(`${powerup.icon} ${powerup.name}!`, '#ff6600');
            break;
        case 'skillShield':
            hasSkill = true;
            skillType = 'shield';
            showMessage(`${powerup.icon} ${powerup.name}!`, '#00aaff');
            break;
    }
    updateUI();
}

// Skill system
function useSkill() {
    if (!hasSkill || Date.now() - lastSkillUse < skillCooldown) return;
    
    lastSkillUse = Date.now();
    
    switch(skillType) {
        case 'dash':
            // Dash to next lane with invincibility
            activePowerups.add('skillDashing');
            helicopter.lane = (helicopter.lane + 1) % 3;
            const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
            helicopter.targetX = lanePositions[helicopter.lane];
            showMessage('⚡ Dash!', '#ffff00');
            setTimeout(() => {
                activePowerups.delete('skillDashing');
            }, 500);
            break;
            
        case 'shoot':
            // Laser beam across screen
            createLaserBeam();
            showMessage('🔥 Laser!', '#ff6600');
            break;
            
        case 'shield':
            // Temporary shield
            hasShield = true;
            showMessage('🛡️ Shield!', '#00aaff');
            setTimeout(() => {
                hasShield = false;
            }, 3000);
            break;
    }
    updateUI();
}

function createLaserBeam() {
    // Create laser that destroys all enemies in helicopter's lane
    const helicopterLane = helicopter.lane;
    const lanePositions = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
    const laneX = lanePositions[helicopterLane];
    
    // Visual laser effect
    const laser = {
        x: laneX,
        y: 0,
        width: 10,
        height: canvas.height,
        duration: 500,
        startTime: Date.now()
    };
    
    // Store laser for rendering
    if (!window.activeLasers) window.activeLasers = [];
    window.activeLasers.push(laser);
    
    // Remove enemies in this lane
    enemies = enemies.filter(enemy => {
        const enemyLanePos = [canvas.width * 0.25, canvas.width * 0.5, canvas.width * 0.75];
        const enemyLane = enemyLanePos.findIndex(pos => Math.abs(enemy.x - pos) < 50);
        return enemyLane !== helicopterLane;
    });
    
    // Remove laser after duration
    setTimeout(() => {
        const index = window.activeLasers.indexOf(laser);
        if (index > -1) window.activeLasers.splice(index, 1);
    }, laser.duration);
}

// Enhanced enemy spawning with chapter-specific enemies
function createEnemy(type, lane) {
    // Introduce new enemy type if not seen before
    introduceNewEnemy(type);
    
    switch(type) {
        case 'bat':
            return new Bat(lane);
        case 'ghost':
            return new Ghost(lane);
        case 'worm':
            return new Worm(lane);
        case 'spider':
            return new Spider(lane);
        case 'demon':
            return new Demon(lane);
        case 'eye':
            return new Eye(lane);
        case 'skull':
            return new Skull(lane);
        case 'tentacle':
            return new Tentacle(lane);
        case 'shadow':
            return new Shadow(lane);
        default:
            return new Bat(lane);
    }
}

// Game initialization
function initGame() {
    helicopter = new Helicopter();
    enemies = [];
    bullets = [];
    questionMarks = [];
    boss = null;
    health = 3;
    maxHealth = 3;
    hasShield = false;
    canShoot = false;
    questionsAnswered = 0;
    currentQuestionIndex = 0;
    isBossFight = false;
    gameTime = 0;
    totalGameTime = 0;
    chapterStartTime = Date.now();
    activePowerups.clear();
    powerupHistory = [];
    
    // Reset enemy introductions for new game
    for (let enemy in enemyIntroduced) {
        enemyIntroduced[enemy] = false;
    }
    
    // Initialize chapter theme
    updateChapterTheme();
    
    initBackgroundParticles();
    updateUI();
    updateHistoryDisplay();
}

function updateUI() {
    // Update timer (always show minutes:seconds)
    const totalSeconds = Math.floor(gameTime);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    document.getElementById('timer').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    // Update chapter
    document.getElementById('chapter').textContent = currentChapter;
    
    // Update hearts
    let heartsDisplay = '';
    for (let i = 0; i < health; i++) {
        heartsDisplay += '❤️';
    }
    for (let i = health; i < maxHealth; i++) {
        heartsDisplay += '🖤';
    }
    document.getElementById('hearts').innerHTML = heartsDisplay;
    
    // Update buffs
    const hasAnyBuff = hasShield || canShoot;
    document.getElementById('shield').style.display = hasShield ? 'block' : 'none';
    document.getElementById('shootBuff').style.display = canShoot ? 'block' : 'none';
    document.getElementById('noBuffs').style.display = hasAnyBuff ? 'none' : 'block';
    
    // Update boss UI
    if (isBossFight && boss) {
        document.getElementById('bossSection').style.display = 'block';
        document.getElementById('bossName').textContent = boss.name;
        const healthPercent = (boss.health / boss.maxHealth) * 100;
        document.getElementById('bossHealthBar').style.width = healthPercent + '%';
        document.getElementById('bossHealthText').textContent = `${boss.health}/${boss.maxHealth} HP`;
    } else {
        document.getElementById('bossSection').style.display = 'none';
    }
}

// Pause system
function showPause(title, message, callback) {
    gameState = 'paused';
    document.getElementById('pauseTitle').textContent = title;
    document.getElementById('pauseMessage').textContent = message;
    document.getElementById('pauseModal').style.display = 'block';
    window.pauseCallback = callback;
}

function continuGame() {
    document.getElementById('pauseModal').style.display = 'none';
    if (window.pauseCallback) {
        window.pauseCallback();
        window.pauseCallback = null;
    } else {
        gameState = 'playing';
    }
}

// Quiz system
function showQuiz() {
    if (questionsAnswered >= 5 && !isBossFight) {
        // Start boss fight
        startBossFight();
        return;
    }
    
    // Check cooldown for regular questions (not during boss fight)
    if (!isBossFight && Date.now() - lastQuestionTime < questionCooldown) {
        return;
    }
    
    gameState = 'quiz';
    
    // Use boss questions during boss fight, regular questions otherwise
    const questionData = isBossFight ? bossQuizData[currentChapter] : quizData[currentChapter];
    const question = questionData[currentQuestionIndex];
    
    document.getElementById('quizQuestion').textContent = question.question;
    
    const optionsContainer = document.getElementById('quizOptions');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.textContent = option;
        button.onclick = () => answerQuestion(index);
        optionsContainer.appendChild(button);
    });
    
    document.getElementById('quizFeedback').textContent = '';
    document.getElementById('quizModal').style.display = 'block';
    lastQuestionTime = Date.now();
}

function answerQuestion(selectedIndex) {
    const questionData = isBossFight ? bossQuizData[currentChapter] : quizData[currentChapter];
    const question = questionData[currentQuestionIndex];
    const feedback = document.getElementById('quizFeedback');
    
    if (selectedIndex === question.correct) {
        feedback.style.color = '#00ff00';
        if (isBossFight) {
            feedback.textContent = 'Chính xác! Boss nhận sát thương!';
        } else {
            feedback.textContent = 'Chính xác! Bạn nhận được buff ngẫu nhiên!';
        }
        
        setTimeout(() => {
            if (isBossFight && boss) {
                // Damage boss during boss fight
                if (boss.takeDamage()) {
                    // Boss defeated - immediate cleanup
                    boss = null;
                    isBossFight = false;
                    enemies = []; // Clear all enemies
                    bullets = []; // Clear all bullets  
                    questionMarks = []; // Clear all question marks
                    gameState = 'paused'; // Prevent any further actions
                    closeQuiz();
                    completeChapter();
                    return; // Exit early to prevent further processing
                }
                updateUI();
                closeQuiz();
                currentQuestionIndex++;
                questionsAnswered++;
            } else {
                giveRandomBuff();
                closeQuiz();
                currentQuestionIndex++;
                questionsAnswered++;
                
                // Only trigger boss fight if we're not already in one and haven't completed chapter
                if (questionsAnswered >= 5 && !isBossFight && gameState === 'playing') {
                    setTimeout(() => startBossFight(), 1000);
                }
            }
        }, 1500);
    } else {
        feedback.style.color = '#ff0000';
        feedback.textContent = 'Sai rồi! +5 giây penalty. Hãy thử lại!';
        gameTime += 5; // Add 5 seconds penalty
        updateUI();
    }
}

function giveRandomBuff() {
    giveSmartRandomBuff(); // Use the new enhanced powerup system
}

function showMessage(text, color) {
    // Create temporary message display
    const messageDiv = document.createElement('div');
    messageDiv.style.position = 'absolute';
    messageDiv.style.top = '50%';
    messageDiv.style.left = '50%';
    messageDiv.style.transform = 'translate(-50%, -50%)';
    messageDiv.style.color = color;
    messageDiv.style.fontSize = '24px';
    messageDiv.style.fontWeight = 'bold';
    messageDiv.style.textShadow = '2px 2px 4px rgba(0,0,0,0.7)';
    messageDiv.style.zIndex = '1000';
    messageDiv.textContent = text;
    
    document.getElementById('gameContainer').appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 2000);
}

function closeQuiz() {
    document.getElementById('quizModal').style.display = 'none';
    gameState = 'playing';
}

function startBossFight() {
    isBossFight = true;
    boss = new Boss(currentChapter);
    enemies = []; // Clear existing enemies
    questionMarks = []; // Clear question marks
    currentQuestionIndex = 0; // Reset for boss questions
    questionsAnswered = 0;
    lastQuestionSpawn = 0; // Reset question spawn timer để spawn ngay lập tức
    lastBatSpawn = Date.now(); // Reset bat spawn timer
    updateUI();
    
    showPause('👹 Boss Xuất Hiện!', `${boss.name} đã xuất hiện! Thu thập dấu ? để trả lời câu hỏi boss và gây sát thương!`, () => {
        gameState = 'playing';
        // Spawn một câu hỏi ngay lập tức khi boss fight bắt đầu
        setTimeout(() => {
            if (isBossFight && questionsAnswered < 5) {
                const lane = Math.floor(Math.random() * 3);
                questionMarks.push(new QuestionMark(lane));
                lastQuestionSpawn = Date.now();
            }
        }, 1000); // Spawn sau 1 giây
    });
}

// Collision detection
function checkCollisions() {
    const helicopterRect = {
        x: helicopter.x - helicopter.width/2,
        y: helicopter.y - helicopter.height/2,
        width: helicopter.width,
        height: helicopter.height
    };
    
    // Check helicopter vs enemies (skip if invisible or dashing)
    enemies.forEach((enemy, enemyIndex) => {
        // Skip collision if invisible powerup is active
        if (activePowerups.has('invisible')) return;
        
        // Skip collision if skill dashing is active
        if (activePowerups.has('skillDashing')) return;
        
        // Skip collision for ghost enemies when they're invisible
        if (enemy.type === 'ghost' && !enemy.isVisible) return;
        
        // Skip collision for demon enemies when they're teleporting
        if (enemy.type === 'demon' && !enemy.isVisible) return;
        
        // Check collision with Eye enemy lasers
        if (enemy.type === 'eye' && enemy.lasers) {
            enemy.lasers.forEach((laser, laserIndex) => {
                const distance = Math.sqrt(
                    Math.pow(helicopter.x - laser.x, 2) + 
                    Math.pow(helicopter.y - laser.y, 2)
                );
                
                if (distance < 20) { // Collision detected with laser
                    if (hasShield) {
                        hasShield = false;
                        showMessage('🛡️ Khiên bị phá hủy!', '#ffaa00');
                    } else {
                        health--;
                        showMessage('💥 Bị laser bắn!', '#ff0000');
                    }
                    // Remove the laser after hit
                    enemy.lasers.splice(laserIndex, 1);
                    return;
                }
            });
        }
        
        const enemyRect = {
            x: enemy.x - enemy.width/2,
            y: enemy.y - enemy.height/2,
            width: enemy.width,
            height: enemy.height
        };
        
        if (isColliding(helicopterRect, enemyRect)) {
            enemies.splice(enemyIndex, 1);
            takeDamage();
        }
    });
    
    // Check helicopter vs question marks
    questionMarks.forEach((qm, qmIndex) => {
        const qmRect = {
            x: qm.x - qm.width/2,
            y: qm.y - qm.height/2,
            width: qm.width,
            height: qm.height
        };
        
        if (isColliding(helicopterRect, qmRect)) {
            questionMarks.splice(qmIndex, 1);
            showQuiz();
        }
    });
    
    // Check bullets vs enemies
    bullets.forEach((bullet, bulletIndex) => {
        enemies.forEach((enemy, enemyIndex) => {
            const bulletRect = {
                x: bullet.x - bullet.width/2,
                y: bullet.y - bullet.height/2,
                width: bullet.width,
                height: bullet.height
            };
            
            const enemyRect = {
                x: enemy.x - enemy.width/2,
                y: enemy.y - enemy.height/2,
                width: enemy.width,
                height: enemy.height
            };
            
            if (isColliding(bulletRect, enemyRect)) {
                bullets.splice(bulletIndex, 1);
                enemies.splice(enemyIndex, 1);
            }
        });
    });
    
    // Check bullets vs boss (bullets just pass through, no damage)
    if (boss) {
        bullets.forEach((bullet, bulletIndex) => {
            const bulletRect = {
                x: bullet.x - bullet.width/2,
                y: bullet.y - bullet.height/2,
                width: bullet.width,
                height: bullet.height
            };
            
            const bossRect = {
                x: boss.x - boss.width/2,
                y: boss.y - boss.height/2,
                width: boss.width,
                height: boss.height
            };
            
            if (isColliding(bulletRect, bossRect)) {
                bullets.splice(bulletIndex, 1);
                // Bullets hit boss but don't damage - only quiz answers damage boss
            }
        });
    }
}

function isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function takeDamage() {
    if (hasShield) {
        hasShield = false;
        showMessage('Khiên đã bảo vệ bạn!', '#ffd700');
    } else {
        health--;
        showMessage('Mất 1 máu!', '#ff0000');
        
        if (health <= 0) {
            // Save failure to history
            saveGameHistory(currentChapter, false, Math.floor(gameTime));
            
            // Game over with restart option
            showPause('💀 Game Over!', 
                `Bạn đã chết tại chương ${currentChapter}!\nBạn có muốn chơi lại từ chương này không?`, 
                () => {
                    // Restart from current chapter
                    restartFromChapter(currentChapter);
                });
            return;
        }
    }
    updateUI();
}

// Game history functions
function saveGameHistory(chapter, success, time) {
    const entry = {
        chapter: chapter,
        success: success,
        time: time,
        timestamp: new Date().toLocaleString()
    };
    
    gameHistory.push(entry);
    
    // Keep only last 20 entries
    if (gameHistory.length > 20) {
        gameHistory = gameHistory.slice(-20);
    }
    
    localStorage.setItem('tankGameHistory', JSON.stringify(gameHistory));
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historyContainer = document.getElementById('historyList');
    if (!historyContainer) return;
    
    historyContainer.innerHTML = '';
    
    gameHistory.slice(-10).reverse().forEach(entry => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const icon = entry.success ? '🎉' : '💀';
        const minutes = Math.floor(entry.time / 60);
        const seconds = entry.time % 60;
        const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Special display for total completion time (chapter 0)
        const displayText = entry.chapter === 0 ? 
            `🏆 HOÀN THÀNH TOÀN BỘ - ${timeStr}` : 
            `Chương ${entry.chapter} - ${timeStr}`;
        
        historyItem.innerHTML = `
            <span class="history-icon">${icon}</span>
            <span class="history-text">${displayText}</span>
        `;
        
        historyContainer.appendChild(historyItem);
    });
}

function restartFromChapter(chapter) {
    currentChapter = chapter;
    gameStartChapter = chapter;
    questionsAnswered = 0;
    currentQuestionIndex = 0;
    chapterStartTime = Date.now();
    gameTime = 0;
    health = 3;
    maxHealth = 3;
    hasShield = false;
    canShoot = false;
    activePowerups.clear();
    powerupHistory = [];
    isBossFight = false;
    boss = null;
    enemies = [];
    bullets = [];
    questionMarks = [];
    lastBatSpawn = 0;
    lastQuestionSpawn = 0;
    
    updateUI();
    gameState = 'playing';
}

function completeChapter() {
    const chapterTime = Math.floor(gameTime);
    chapterTimes[currentChapter - 1] = chapterTime;
    totalGameTime += chapterTime;
    
    // Save success to history
    saveGameHistory(currentChapter, true, chapterTime);
    
    if (currentChapter < 3) {
        // Show chapter completion pause with updated visuals per chapter
        const chapterThemes = [
            { bg: 'linear-gradient(135deg, #ff9a9e, #fecfef)', color: '#8b0000' },
            { bg: 'linear-gradient(135deg, #a8edea, #fed6e3)', color: '#0f4c75' },
            { bg: 'linear-gradient(135deg, #ffecd2, #fcb69f)', color: '#5d4037' }
        ];
        
        showPause('🎉 Chương Hoàn Thành!', 
            `Chương ${currentChapter} hoàn thành!\nThời gian: ${Math.floor(chapterTime/60)}:${(chapterTime%60).toString().padStart(2, '0')}\nChuẩn bị chương tiếp theo...`, 
            () => {
                // Reset everything for new chapter
                currentChapter++;
                questionsAnswered = 0;
                currentQuestionIndex = 0;
                chapterStartTime = Date.now();
                gameTime = 0; // Reset chapter timer
                health = 3; // Reset health
                maxHealth = 3; // Reset max health
                hasShield = false; // Reset buffs
                canShoot = false;
                activePowerups.clear(); // Clear all powerups
                powerupHistory = []; // Reset powerup history for new chapter
                isBossFight = false;
                boss = null;
                enemies = [];
                bullets = [];
                questionMarks = [];
                lastBatSpawn = 0;
                lastQuestionSpawn = 0;
                
                // Change background theme for new chapter
                updateChapterTheme();
                
                updateUI();
                gameState = 'playing';
            });
    } else {
        // Game completed - show victory trophy with total time
        showVictoryScreen(totalGameTime);
    }
}

// Add chapter theme system
function updateChapterTheme() {
    const themes = {
        1: {
            bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            particleColor: '#ffffff'
        },
        2: {
            bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
            particleColor: '#ffff00'
        },
        3: {
            bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            particleColor: '#ff6b6b'
        }
    };
    
    const theme = themes[currentChapter];
    if (theme) {
        canvas.style.background = theme.bg;
        // Update particle system color if exists
        if (window.backgroundParticles) {
            window.backgroundParticles.forEach(p => p.color = theme.particleColor);
        }
    }
}

function showVictoryScreen(totalTime) {
    gameState = 'gameOver';
    
    // Save total completion time to history as a milestone
    saveGameHistory(0, true, totalTime); // Use chapter 0 to represent total completion
    
    // Create victory modal
    const victoryModal = document.createElement('div');
    victoryModal.id = 'victoryModal';
    victoryModal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;
    
    const victoryContent = document.createElement('div');
    victoryContent.style.cssText = `
        background: linear-gradient(135deg, #ffd700, #ffed4e);
        border-radius: 20px;
        padding: 40px;
        text-align: center;
        box-shadow: 0 0 50px rgba(255, 215, 0, 0.8);
        animation: victoryPulse 2s infinite;
    `;
    
    victoryContent.innerHTML = `
        <div style="font-size: 80px; margin-bottom: 20px;">🏆</div>
        <h1 style="color: #8b4513; font-size: 36px; margin: 20px 0;">CHÚC MỪNG!</h1>
        <p style="color: #654321; font-size: 24px; margin: 10px 0;">Bạn đã hoàn thành tất cả 3 chương!</p>
        <p style="color: #654321; font-size: 18px; margin: 10px 0;">Tổng thời gian: ${Math.floor(totalTime/60)}:${(totalTime%60).toString().padStart(2, '0')}</p>
        <button onclick="location.reload()" style="
            background: linear-gradient(135deg, #ff6b6b, #ee5a52);
            color: white;
            border: none;
            padding: 15px 30px;
            font-size: 18px;
            border-radius: 10px;
            cursor: pointer;
            margin-top: 20px;
            box-shadow: 0 4px 15px rgba(238, 90, 82, 0.4);
        ">Chơi lại từ đầu</button>
    `;
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes victoryPulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
    `;
    document.head.appendChild(style);
    
    victoryModal.appendChild(victoryContent);
    document.body.appendChild(victoryModal);
}

// Spawn enemies and question marks
let lastBatSpawn = 0;
let lastQuestionSpawn = 0;

function spawnObjects() {
    if (gameState !== 'playing') return;
    
    const now = Date.now();
    
    // Enhanced enemy spawning with chapter-specific enemies
    let enemySpawnInterval;
    if (isBossFight) {
        enemySpawnInterval = 1500;
    } else {
        switch(currentChapter) {
            case 1: enemySpawnInterval = 2200; break;
            case 2: enemySpawnInterval = 2800; break; // Slower spawn rate for chapter 2
            case 3: enemySpawnInterval = 1800; break; // Faster for chapter 3
            default: enemySpawnInterval = 2200;
        }
    }
    if (now - lastBatSpawn > enemySpawnInterval) {
        const chapterEnemyTypes = chapterEnemies[currentChapter] || ['bat'];
        const enemyType = chapterEnemyTypes[Math.floor(Math.random() * chapterEnemyTypes.length)];
        const lane = Math.floor(Math.random() * 3);
        
        const newEnemy = createEnemy(enemyType, lane);
        enemies.push(newEnemy);
        lastBatSpawn = now;
    }
    
    // Enhanced question spawning with magnet effect
    const questionSpawnInterval = isBossFight ? 2800 : 4500; // Regular intervals
    const maxQuestions = 5;
    
    // Always spawn questions if we haven't reached the limit
    if (questionsAnswered < maxQuestions && now - lastQuestionSpawn > questionSpawnInterval) {
        const lane = Math.floor(Math.random() * 3);
        questionMarks.push(new QuestionMark(lane));
        lastQuestionSpawn = now;
    }
}

// Game loop
function gameLoop(currentTime) {
    if (lastTime === 0) lastTime = currentTime;
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    
    // Timer always runs (even during quiz)
    if (gameState === 'playing' || gameState === 'quiz') {
        gameTime += deltaTime;
    }
    
    if (gameState === 'playing') {
        // Update objects
        helicopter.update();
        
        enemies.forEach(enemy => enemy.update());
        bullets.forEach(bullet => bullet.update());
        questionMarks.forEach(qm => qm.update());
        
        if (boss) {
            boss.update();
        }
        
        // Remove off-screen objects
        enemies = enemies.filter(enemy => !enemy.isOffScreen());
        bullets = bullets.filter(bullet => !bullet.isOffScreen());
        questionMarks = questionMarks.filter(qm => !qm.isOffScreen());
        
        // Spawn new objects
        spawnObjects();
        
        // Check collisions
        checkCollisions();
    }
    
    // Always update UI and draw
    updateUI();
    draw();
    
    if (gameState !== 'gameOver') {
        requestAnimationFrame(gameLoop);
    }
}

// Background particles for atmosphere
let backgroundParticles = [];

function initBackgroundParticles() {
    backgroundParticles = [];
    for (let i = 0; i < 50; i++) {
        backgroundParticles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 1,
            speed: Math.random() * 0.5 + 0.2,
            opacity: Math.random() * 0.3 + 0.1
        });
    }
}

function updateBackgroundParticles() {
    backgroundParticles.forEach(particle => {
        particle.y += particle.speed;
        if (particle.y > canvas.height) {
            particle.y = -10;
            particle.x = Math.random() * canvas.width;
        }
    });
}

function drawBackgroundParticles() {
    backgroundParticles.forEach(particle => {
        ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity * 0.7})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background particles
    updateBackgroundParticles();
    drawBackgroundParticles();
    
    // Draw lane dividers with better visibility
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.setLineDash([15, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.375, 0);
    ctx.lineTo(canvas.width * 0.375, canvas.height);
    ctx.moveTo(canvas.width * 0.625, 0);
    ctx.lineTo(canvas.width * 0.625, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Add glow effect to lane dividers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 6;
    ctx.setLineDash([15, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.375, 0);
    ctx.lineTo(canvas.width * 0.375, canvas.height);
    ctx.moveTo(canvas.width * 0.625, 0);
    ctx.lineTo(canvas.width * 0.625, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw game objects
    helicopter.draw();
    
    enemies.forEach(enemy => enemy.draw());
    bullets.forEach(bullet => bullet.draw());
    questionMarks.forEach(qm => qm.draw());
    
    if (boss) {
        boss.draw();
    }
    
    // Draw game over screen
    if (gameState === 'gameOver') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        if (health <= 0) {
            ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2 - 50);
        } else {
            ctx.fillText('CHÚC MỪNG!', canvas.width/2, canvas.height/2 - 50);
        }
        
        ctx.font = '20px Arial';
        const totalTime = Math.floor(gameTime);
        ctx.fillText(`Thời gian: ${Math.floor(totalTime/60)}:${(totalTime%60).toString().padStart(2, '0')}`, canvas.width/2, canvas.height/2);
        
        ctx.font = '16px Arial';
        ctx.fillText('Nhấn F5 để chơi lại', canvas.width/2, canvas.height/2 + 40);
    }
}

// Event handlers
document.addEventListener('keydown', (e) => {
    if (gameState !== 'playing') return;
    
    switch(e.code) {
        case 'ArrowLeft':
        case 'KeyA':
            if (helicopter.lane > 0) {
                helicopter.moveTo(helicopter.lane - 1);
            }
            break;
        case 'ArrowRight':
        case 'KeyD':
            if (helicopter.lane < 2) {
                helicopter.moveTo(helicopter.lane + 1);
            }
            break;
        case 'ControlLeft':
        case 'ControlRight':
            e.preventDefault();
            helicopter.shoot();
            break;
    }
});

// Start game
document.getElementById('startButton').addEventListener('click', () => {
    document.getElementById('startScreen').style.display = 'none';
    gameState = 'playing';
    initGame();
    requestAnimationFrame(gameLoop);
});

// Initialize
initGame();