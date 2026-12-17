export type BlogTag = 'Trí nhớ' | 'Toán' | 'Lý' | 'Hóa' | 'Tiếng Anh'

export interface BlogPost {
  id: string
  title: string
  excerpt: string
  tag: BlogTag
  readTime: string
  date: string
  sections: { heading: string; content: string }[]
}

export const blogTags: Array<'Tất cả' | BlogTag> = [
  'Tất cả',
  'Trí nhớ',
  'Toán',
  'Lý',
  'Hóa',
  'Tiếng Anh',
]

export const blogPosts: BlogPost[] = [
  {
    id: 'rubik-color-chunks',
    title: 'Chiến thuật ghi nhớ cụm màu và mốc thời gian khi luyện Rubik nhiều mặt',
    excerpt: 'Chia một lưới $N \\times N$ thành từng cụm nhỏ, gắn mốc vị trí và kiểm tra theo chu kỳ thay vì ghi nhớ từng ô rời rạc.',
    tag: 'Trí nhớ',
    readTime: '5 phút',
    date: '17/12/2026',
    sections: [
      {
        heading: 'Tách màu thành cụm có ý nghĩa',
        content: 'Khi quan sát một mặt **3x3** hoặc lớn hơn, đừng đọc từng ô theo thứ tự từ trái sang phải. Với lưới $N \\times N$, mỗi mặt có $N^2$ ô; hãy chia thành các cụm góc, cạnh và tâm. Đặt tên ngắn như `TL`, `TC`, `TR` để não dễ tạo liên kết không gian.',
      },
      {
        heading: 'Dùng mốc thời gian',
        content: 'Quan sát toàn bộ sáu mặt trong 10–15 giây, nghỉ ngắn, sau đó lặp lại lần hai. Ở lần nhìn thứ ba, chỉ tập trung kiểm tra các vị trí dễ nhầm màu và ghi chép nhanh điểm yếu.',
      },
      {
        heading: 'Kiểm tra kết quả minh bạch',
        content: 'Sau khi nộp bài, so sánh từng ô màu đúng/sai thay vì chỉ xem điểm tổng:\n\n$$\\text{Chính xác}=\\dfrac{\\text{Số ô đúng}}{6N^2}\\times 100\\%$$\n\nGhi lại ô sai và mặt hay nhầm để chọn chế độ ẩn **25%**, **50%** hoặc **75%** ở lượt luyện kế tiếp.',
      },
    ],
  },
  {
    id: 'break-down-math',
    title: 'Cách chia nhỏ bài toán tư duy & quy luật thành các bước kiểm tra nhanh',
    excerpt: 'Một quy trình ba bước giúp nhận diện dữ kiện, dự đoán quy luật $x_n$ và kiểm tra lại kết quả trước khi nộp.',
    tag: 'Toán',
    readTime: '4 phút',
    date: '16/12/2026',
    sections: [
      {
        heading: 'Bước 1: Ghi lại dữ kiện',
        content: 'Viết ngắn gọn các giá trị đã cho, số lượng ẩn và yêu cầu cần tìm. Việc tách dữ kiện khỏi câu hỏi giúp tránh nhầm phép toán trung gian.',
      },
      {
        heading: 'Bước 2: Kiểm tra quy luật',
        content: 'Thử ít nhất hai ví dụ hoặc bước liền kề. Với dãy số $x_n$, hãy so sánh hiệu $x_{n+1}-x_n$, tỷ số $\\dfrac{x_{n+1}}{x_n}$ hoặc sự thay đổi lặp lại trước khi kết luận.\n\n```text\nNếu Δx_n = const → quy luật cộng\nNếu x_{n+1}/x_n = const → quy luật nhân\n```',
      },
      {
        heading: 'Bước 3: Thực hiện kiểm tra nghịch',
        content: 'Đưa kết quả trở lại đề bài và kiểm tra mọi điều kiện. Đơn giản hóa bằng công thức:\n\n$$\\text{Ước lượng} \\approx \\text{số tròn} \\times 10^k$$\n\nHãy dùng ước lượng nhanh để phát hiện sai lệch hàng đơn vị.',
      },
    ],
  },
  {
    id: 'physics-unit-mindset',
    title: 'Mẹo phân tích đại lượng, đơn vị và biến đổi nhanh trước khi tính toán',
    excerpt: 'Gắn mỗi đại lượng $x$, vectơ $\\vec{v}$ và đơn vị ngay ở từng bước để phát hiện sai công thức sớm.',
    tag: 'Lý',
    readTime: '6 phút',
    date: '15/12/2026',
    sections: [
      {
        heading: 'Viết đơn vị cạnh đại lượng',
        content: 'Không ghi riêng mỗi con số. Kèm đơn vị ngay từ đầu, ví dụ $\\text{m/s}$, $\\text{N}$ hoặc $\\text{J}$. Khi nhân, chia, hoặc cộng đại lượng, kiểm tra tính tương thích bằng chính đơn vị:\n\n$$F=m a \\qquad [\\text{N}]=[\\text{kg}]\\,[\\text{m/s}^2]$$',
      },
      {
        heading: 'Phân tích chiều của kết quả',
        content: 'Trước khi thay số, hỏi kết quả dự kiến nên tăng hay giảm. Với vận tốc vectơ $\\vec{v}$ và độ dịch chuyển $\\Delta x$, hãy nhớ:\n\n$$\\displaystyle \\vec{v}_{\\text{tb}}=\\dfrac{\\Delta \\vec{x}}{\\Delta t} \\; , \\qquad \\displaystyle v^2=v_0^2+2a\\Delta x$$',
      },
      {
        heading: 'Dừng để đơn giản hóa',
        content: 'Đổi tất cả đại lượng về cùng hệ đơn vị, rút gọn ước số và kiểm tra độ lớn kết quả. Trong hóa học, phương trình ion có thể viết bằng công thức KaTeX:\n\n$$\\text{Fe}^{2+}+2\\text{OH}^-\\rightarrow \\text{Fe(OH)}_2\\downarrow$$\n\nCông thức nước là $\\text{H}_2\\text{O}$, và các biến $x_n$, $\\lambda$, $\\Omega$ có thể được dùng trong các bài phân tích sau.',
      },
    ],
  },
]
