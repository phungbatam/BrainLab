export type CourseTopic = 'Ethical Hacking' | 'Security' | 'Toán Học' | 'Vật Lý' | 'Hóa Học' | 'Trí nhớ / Logic'
export type CourseLevel = 'Cơ bản' | 'Trung cấp' | 'Nâng cao'
export type LessonType = 'video' | 'article'

export interface CourseLesson {
  id: string
  title: string
  type: LessonType
  duration: string
  summary: string
  content?: string
  docPath?: string
  videoUrl?: string
}

export interface CourseModule {
  id: string
  title: string
  description: string
  lessons: CourseLesson[]
}

export interface Course {
  id: string
  title: string
  topic: CourseTopic
  level: CourseLevel
  duration: string
  description: string
  accent: 'emerald' | 'rose' | 'indigo' | 'amber' | 'sky' | 'violet'
  modules: CourseModule[]
  lessons: CourseLesson[]
}

export const courseTopics: Array<'Tất cả' | CourseTopic> = [
  'Tất cả',
  'Ethical Hacking',
  'Security',
  'Toán Học',
  'Vật Lý',
  'Hóa Học',
  'Trí nhớ / Logic',
]

function lesson(
  id: string,
  title: string,
  type: LessonType,
  duration: string,
  summary: string,
  content: string = '',
  videoUrl?: string,
  docPath?: string,
): CourseLesson {
  return { id, title, type, duration, summary, content, videoUrl, docPath }
}

function articleLesson(
  id: string,
  title: string,
  duration: string,
  summary: string,
  docPath: string,
): CourseLesson {
  return lesson(id, title, 'article', duration, summary, '', undefined, docPath)
}

function course(
  id: string,
  title: string,
  topic: CourseTopic,
  level: CourseLevel,
  duration: string,
  description: string,
  accent: Course['accent'],
  modules: CourseModule[],
): Course {
  return { id, title, topic, level, duration, description, accent, modules, lessons: modules.flatMap((module) => module.lessons) }
}

export const courses: Course[] = [
  course(
    'ethical-hacking-basics',
    'Ethical Hacking: Nhận diện lỗ hổng cơ bản',
    'Ethical Hacking',
    'Cơ bản',
    '2 giờ 30 phút',
    'Tư duy phòng thủ, quy trình rà soát an toàn web/mạng và thực hành có đạo đức.',
    'emerald',
    [
      {
        id: 'eh-1',
        title: 'Chương 1: Nền tảng & phạm vi',
        description: 'Hiểu quy tắc có phép và cách lập phạm vi kiểm tra.',
        lessons: [
          articleLesson('eh-scope', 'Phạm vi và nguyên tắc có phép', '20 phút', 'Ghi rõ mục tiêu, tài sản và quy tắc dừng trước khi kiểm tra.', '/src/content/courses/ethical-hacking-basics/eh-scope.md'),
          lesson('eh-recon-video', 'Quy trình thu thập thông tin phòng thủ', 'video', '35 phút', 'Bản đồ tài sản và phân tích thông tin công khai.', '## Nội dung video\n\nTheo dõi luồng thu thập tài sản: lập bản đồ, xác định công nghệ và ghi nhận sai lệch chính sách.', 'https://www.youtube.com/embed/3Kq1MIfTWCE'),
        ],
      },
      {
        id: 'eh-2',
        title: 'Chương 2: Rà soát thực hành',
        description: 'Áp dụng checklist an toàn theo hướng phòng thủ.',
        lessons: [
          articleLesson('eh-web', 'Rà soát web an toàn', '45 phút', 'Kiểm tra xác thực, quyền, dữ liệu đầu vào và HTTPS.', '/src/content/courses/ethical-hacking-basics/eh-web.md'),
          lesson('eh-risk-video', 'Ước lượng rủi ro an toàn', 'video', '30 phút', 'Liên hệ xác suất khai thác và mức tác động.', '## Công thức định hướng\n\n$$R \\approx P(\\text{khai thác}) \\times I(\\text{tác động})$$'),
        ],
      },
      {
        id: 'eh-3',
        title: 'Chương 3: Báo cáo & cải thiện',
        description: 'Viết bằng chứng minh bạch và khuyến nghị khắc phục.',
        lessons: [
          lesson('eh-report', 'Viết báo cáo lỗ hổng', 'article', '50 phút', 'Cấu trúc báo cáo rõ ràng, có bằng chứng và khuyến nghị.', '## Cấu trúc báo cáo\n\n- Tóm tắt và mức nghiêm trọng\n- Điều kiện tái hiện\n- Bằng chứng đã làm ẩn dữ liệu\n- Tác động\n- Khuyến nghị khắc phục'),
        ],
      },
    ],
  ),
  course(
    'security-foundations',
    'Security: Xác thực, quyền và vận hành',
    'Security',
    'Cơ bản',
    '3 giờ',
    'Nguyên tắc bảo mật, xác thực mạnh, phân quyền tối thiểu và vệ sinh thông tin.',
    'rose',
    [
      {
        id: 'sec-1',
        title: 'Chương 1: Nền tảng bảo mật',
        description: 'Ba thuộc tính cốt lõi và mô hình rủi ro.',
        lessons: [
          lesson('sec-cia', 'Ba thuộc tính bảo mật', 'article', '30 phút', 'Confidentiality, Integrity và Availability.', '## CIA Triad\n\n- **C:** Confidentiality\n- **I:** Integrity\n- **A:** Availability\n\nMọi quyết định bảo mật cần cân bằng ba thuộc tính.'),
          lesson('sec-auth-video', 'Xác thực và quản lý phiên', 'video', '50 phút', 'Mật khẩu, MFA và vòng đời phiên.', '## Xác thực mạnh\n\nSử dụng mật khẩu dài, MFA và thời hạn phiên hợp lý:\n\n$$h=\\text{Argon2}(\\text{mật khẩu},\\text{salt},\\text{cost})$$'),
        ],
      },
      {
        id: 'sec-2',
        title: 'Chương 2: Quyền & vận hành',
        description: 'Quyền tối thiểu và quy trình an toàn hàng ngày.',
        lessons: [
          lesson('sec-privilege', 'Nguyên tắc quyền tối thiểu', 'article', '45 phút', 'Giao đúng vai trò, thu hồi đúng thời điểm.', '## Least privilege\n\nGiao tài khoản chỉ quyền cần thiết và chia vai trò rõ ràng:\n\n```text\nĐọc -> Viết -> Duyệt -> Quản trị\n```'),
          lesson('sec-hygiene-video', 'Vệ sinh an toàn thông tin', 'video', '55 phút', 'Cập nhật, sao lưu và xử lý sự cố.', '## Thói quen hàng ngày\n\nCập nhật hệ thống, sao lưu 3-2-1, không chia sẻ bí mật và báo cáo sự cố sớm.'),
        ],
      },
      {
        id: 'sec-3',
        title: 'Chương 3: Kiểm tra & cải thiện',
        description: 'Đánh giá kiểm soát và cải tiến.',
        lessons: [
          lesson('sec-review', 'Bài kiểm tra an toàn', 'article', '35 phút', 'Tự kiểm tra ba câu hỏi trước khi phát hành.', '## Kiểm tra trước phát hành\n\n- Ai được truy cập?\n- Dữ liệu được bảo vệ thế nào?\n- Hệ thống có bị gián đoạn được không?'),
        ],
      },
    ],
  ),
  course(
    'math-thinking',
    'Toán Học: Dãy số, hàm số và biến đổi',
    'Toán Học',
    'Trung cấp',
    '4 giờ',
    'Nhận diện quy luật, phân tích hàm số và kiểm tra nghịch kết quả.',
    'indigo',
    [
      {
        id: 'math-1',
        title: 'Chương 1: Nền tảng dãy số',
        description: 'Cấp số cộng, nhân và quy luật.',
        lessons: [
          lesson('math-sequence-video', 'Dãy số và quy luật', 'video', '60 phút', 'Nhận diện cấp số cộng và cấp số nhân.', '## Dãy số\n\nCấp số cộng:\n\n$$a_n=a_1+(n-1)d$$\n\nCấp số nhân:\n\n$$a_n=a_1r^{n-1}$$'),
          articleLesson('math-sequence-read', 'Bài đọc: kiểm tra quy luật', '25 phút', 'So sánh hiệu và tỷ số để loại nghiệm giả.', '/src/content/courses/math-thinking/math-sequence-read.md'),
        ],
      },
      {
        id: 'math-2',
        title: 'Chương 2: Hàm số & đồ thị',
        description: 'Hàm tuyến tính, miền xác định và độ dốc.',
        lessons: [
          lesson('math-function', 'Hàm tuyến tính', 'article', '75 phút', 'Cách đọc đồ thị y=ax+b.', '## Hàm tuyến tính\n\n$$y=ax+b$$\n\n- $a$: độ dốc\n- $b$: giao điểm trục $Oy$\n- Khi $a>0$, đồ thị tăng'),
          lesson('math-function-video', 'Tổng quan đồ thị hàm số', 'video', '40 phút', 'Quan sát dạng đồ thị và kiểm tra miền xác định.', 'Luôn xác định miền xác định và miền giá trị trước khi kết luận.'),
        ],
      },
      {
        id: 'math-3',
        title: 'Chương 3: Hình học & kiểm tra',
        description: 'Biến đổi hình và phương pháp kiểm tra nghịch.',
        lessons: [
          lesson('math-geometry', 'Hình học biến đổi', 'article', '65 phút', 'Phép dời và phép vị tự.', "Phép vị tự theo hệ số $k$:\n\n$$A(x,y)\\rightarrow A'(kx,ky)$$\n\nDiện tích sau vị tự tỉ lệ theo $k^2$."),
          lesson('math-verify', 'Kiểm tra nghịch', 'article', '40 phút', 'Thay nghiệm trở lại và ước lượng kết quả.', '## Kiểm tra\n\n$$f(x_0)=0$$\n\nƯớc lượng trước bằng số tròn để phát hiện sai dấu và sai đơn vị.'),
        ],
      },
    ],
  ),
  course(
    'physics-foundations',
    'Vật Lý: Đại lượng, đơn vị và định luật',
    'Vật Lý',
    'Cơ bản',
    '3 giờ 30 phút',
    'Phân tích đại lượng, chuyển đổi đơn vị, động lực học và thứ nguyên.',
    'amber',
    [
      {
        id: 'phys-1',
        title: 'Chương 1: Đại lượng & đơn vị',
        description: 'Viết đúng đại lượng và thứ nguyên.',
        lessons: [
          articleLesson('phys-quantity', 'Đại lượng và đơn vị', '50 phút', 'Kèm đơn vị ngay khi tính toán.', '/src/content/courses/physics-foundations/phys-quantity.md'),
          lesson('phys-quantity-video', 'Phân tích thứ nguyên', 'video', '35 phút', 'Kiểm tra công thức bằng đơn vị.', 'Hai đại lượng chỉ cộng/trừ trực tiếp khi có cùng thứ nguyên.'),
        ],
      },
      {
        id: 'phys-2',
        title: 'Chương 2: Chuyển động & lực',
        description: 'Công thức động lực học và định luật Newton.',
        lessons: [
          lesson('phys-motion', 'Chuyển động thẳng', 'article', '60 phút', 'Ba công thức cơ bản của chuyển động đều.', '## Chuyển động\n\n$$v=v_0+at$$\n\n$$s=v_0t+\\dfrac{1}{2}at^2$$\n\n$$v^2=v_0^2+2a\\Delta x$$'),
          lesson('phys-force-video', 'Định luật Newton', 'video', '55 phút', 'Vẽ sơ đồ lực và tổng hợp vector.', '## Tổng hợp lực\n\n$$\\sum \\vec{F}=m\\vec{a}$$'),
        ],
      },
      {
        id: 'phys-3',
        title: 'Chương 3: Năng lượng & ứng dụng',
        description: 'Kiểm tra công thức bằng chiều và đơn vị.',
        lessons: [
          lesson('phys-energy', 'Năng lượng cơ học', 'article', '45 phút', 'Công thức động năng và thế năng.', '$$E=\\dfrac{1}{2}mv^2+mgh$$\n\nHai số hạng đều có đơn vị $\\text{J}$.'),
        ],
      },
    ],
  ),
  course(
    'chemistry-foundations',
    'Hóa Học: Cấu tạo và phản ứng cơ bản',
    'Hóa Học',
    'Cơ bản',
    '3 giờ 15 phút',
    'Đọc công thức, cân bằng phương trình, mol và ký hiệu phản ứng.',
    'sky',
    [
      {
        id: 'chem-1',
        title: 'Chương 1: Ký hiệu & cấu tạo',
        description: 'Chỉ số, điện tích và công thức phân tử.',
        lessons: [
          articleLesson('chem-notation', 'Ký hiệu nguyên tố và ion', '45 phút', 'Đọc chỉ số dưới và chỉ số trên.', '/src/content/courses/chemistry-foundations/chem-notation.md'),
          lesson('chem-notation-video', 'Cách đọc công thức hóa học', 'video', '30 phút', 'Phân biệt phân tử, ion và trạng thái.', 'Luôn ghi rõ trạng thái $(s)$, $(l)$, $(g)$ hoặc $(aq)$ khi đề yêu cầu.'),
        ],
      },
      {
        id: 'chem-2',
        title: 'Chương 2: Cân bằng & mol',
        description: 'Bảo toàn nguyên tố và tính mol.',
        lessons: [
          lesson('chem-balance', 'Cân bằng phương trình', 'article', '60 phút', 'Điều chỉnh hệ số, giữ nguyên công thức.', '$$2\\text{H}_2+\\text{O}_2\\rightarrow 2\\text{H}_2\\text{O}$$'),
          lesson('chem-mole-video', 'Mol và khối lượng', 'video', '55 phút', 'Quan hệ giữa khối lượng và mol.', '$$n=\\dfrac{m}{M}$$'),
        ],
      },
      {
        id: 'chem-3',
        title: 'Chương 3: Phản ứng & ứng dụng',
        description: 'Viết phương trình ion rút gọn.',
        lessons: [
          lesson('chem-precipitate', 'Phản ứng kết tủa', 'article', '35 phút', 'Viết ion và dấu kết tủa.', '## Phương trình ion\n\n$$\\text{Fe}^{2+}+2\\text{OH}^-\\rightarrow \\text{Fe(OH)}_2\\downarrow$$'),
        ],
      },
    ],
  ),
  course(
    'rubik-mind-logic',
    'Tư duy Logic & Ghi nhớ không gian',
    'Trí nhớ / Logic',
    'Cơ bản',
    '2 giờ',
    'Cụm hóa thông tin, ghi nhớ vị trí 6 mặt và đối chiếu kết quả.',
    'violet',
    [
      {
        id: 'logic-1',
        title: 'Chương 1: Cụm hóa',
        description: 'Chia ô thành cụm và mốc vị trí.',
        lessons: [
          lesson('logic-chunk', 'Cụm hóa thông tin', 'article', '35 phút', 'Nhớ góc, cạnh và tâm thay vì từng ô.', 'Với lưới $N\\times N$, tổng số ô là:\n\n$$6N^2$$'),
          lesson('logic-faces-video', 'Mốc vị trí 6 mặt', 'video', '40 phút', 'Ghi nhớ thứ tự 1 đến 6.', '## Quy ước mặt\n\n1. Trước  2. Trái  3. Phải\n4. Dưới  5. Trên  6. Sau'),
        ],
      },
      {
        id: 'logic-2',
        title: 'Chương 2: Truy xuất',
        description: 'Che đáp án và truy xuất có phản hồi.',
        lessons: [
          lesson('logic-retrieval', 'Tự truy xuất', 'article', '45 phút', 'Che, nêu lại rồi đối chiếu từng ô.', '## Độ chính xác\n\n$$\\text{Chính xác}=\\dfrac{\\text{số ô đúng}}{6N^2}\\times100\\%$$'),
          lesson('logic-practice-video', 'Thực hành theo tiến độ', 'video', '30 phút', 'Chọn độ khó 25%, 50%, 75% hoặc 100%.', 'Ghi lại mặt hay nhầm để chọn lượt luyện kế tiếp.'),
        ],
      },
      {
        id: 'logic-3',
        title: 'Chương 3: Ứng dụng',
        description: 'Kiểm tra tiến bộ và tái luyện.',
        lessons: [
          lesson('logic-review', 'Đánh giá tiến bộ', 'article', '30 phút', 'Xem độ chính xác và sai lặp lại.', 'Không chỉ nhìn điểm tổng; hãy đối chiếu từng ô để tìm điểm yếu.'),
        ],
      },
    ],
  ),
]
