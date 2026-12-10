export type Level = 1 | 2 | 3 | 4 | 5 | 6;
export type LandscapeVariant = "valley" | "river" | "mountain";
export type Chapter = {
  id: string;
  title: string;
  chinese: string;
  description: string;
  lessons: number;
  minutes: number;
  art: LandscapeVariant;
  tag: string;
};
export const levels: Level[] = [1, 2, 3, 4, 5, 6];
export const levelNames: Record<Level, string> = {
  1: "Gieo những hạt mầm đầu tiên",
  2: "Chăm chút nền tảng của bạn",
  3: "Tự tin trong từng câu chuyện",
  4: "Mở rộng thế giới của bạn",
  5: "Đi sâu vào những sắc thái",
  6: "Chạm tới chân trời mới",
};
export const chapters: Record<Level, Chapter[]> = {
  1: [
    {
      id: "hello",
      title: "Thung lũng chào hỏi",
      chinese: "你好，世界",
      description: "Một lời chào nhỏ, khởi đầu một hành trình lớn.",
      lessons: 6,
      minutes: 5,
      art: "valley",
      tag: "BẮT ĐẦU TỪ ĐÂY",
    },
    {
      id: "everyday",
      title: "Bên dòng cuộc sống",
      chinese: "每一天",
      description: "Gọi một tách trà, kể về một ngày của bạn.",
      lessons: 8,
      minutes: 7,
      art: "river",
      tag: "GIAO TIẾP HẰNG NGÀY",
    },
    {
      id: "discovery",
      title: "Đỉnh núi khám phá",
      chinese: "一起出发",
      description: "Kết nối những điều đã học thành câu chuyện.",
      lessons: 10,
      minutes: 8,
      art: "mountain",
      tag: "THÊM MỘT BƯỚC TIẾN",
    },
  ],
  2: [
    {
      id: "friends",
      title: "Khu vườn bạn bè",
      chinese: "我的朋友",
      description: "Nói về sở thích, gia đình và những người bạn.",
      lessons: 8,
      minutes: 7,
      art: "valley",
      tag: "KẾT NỐI",
    },
    {
      id: "market",
      title: "Phiên chợ ven sông",
      chinese: "去买东西",
      description: "Hỏi giá và lựa chọn những món đồ yêu thích.",
      lessons: 9,
      minutes: 8,
      art: "river",
      tag: "ĐỜI SỐNG",
    },
    {
      id: "travel",
      title: "Chuyến đi đầu tiên",
      chinese: "去旅行",
      description: "Tự tin hỏi đường và lên kế hoạch một chuyến đi.",
      lessons: 10,
      minutes: 8,
      art: "mountain",
      tag: "KHÁM PHÁ",
    },
  ],
  3: [
    {
      id: "stories",
      title: "Những câu chuyện nhỏ",
      chinese: "小故事",
      description: "Kể lại trải nghiệm bằng những câu dài hơn.",
      lessons: 10,
      minutes: 10,
      art: "valley",
      tag: "KỂ CHUYỆN",
    },
    {
      id: "city",
      title: "Nhịp sống thành phố",
      chinese: "城市生活",
      description: "Trò chuyện về công việc và sinh hoạt.",
      lessons: 12,
      minutes: 10,
      art: "river",
      tag: "GIAO TIẾP",
    },
    {
      id: "dream",
      title: "Đường tới ước mơ",
      chinese: "我的梦想",
      description: "Diễn đạt dự định và những điều bạn mong muốn.",
      lessons: 10,
      minutes: 10,
      art: "mountain",
      tag: "DIỄN ĐẠT",
    },
  ],
  4: [
    {
      id: "culture",
      title: "Vườn văn hóa",
      chinese: "文化之旅",
      description: "Tìm hiểu phong tục qua những bài đọc mẫu.",
      lessons: 12,
      minutes: 12,
      art: "valley",
      tag: "VĂN HÓA",
    },
    {
      id: "opinion",
      title: "Dòng chảy quan điểm",
      chinese: "我的看法",
      description: "Học cách giải thích và bảo vệ ý kiến.",
      lessons: 12,
      minutes: 12,
      art: "river",
      tag: "LẬP LUẬN",
    },
    {
      id: "horizon",
      title: "Tầm nhìn mới",
      chinese: "新的视野",
      description: "Đọc những câu chuyện có nhiều góc nhìn.",
      lessons: 14,
      minutes: 12,
      art: "mountain",
      tag: "BÀI ĐỌC",
    },
  ],
  5: [
    {
      id: "literature",
      title: "Khu vườn ngôn từ",
      chinese: "文字之美",
      description: "Khám phá sắc thái trong cách dùng từ.",
      lessons: 14,
      minutes: 15,
      art: "valley",
      tag: "TỪ NGỮ",
    },
    {
      id: "society",
      title: "Những dòng suy nghĩ",
      chinese: "社会观察",
      description: "Đọc và thảo luận những vấn đề xã hội.",
      lessons: 14,
      minutes: 15,
      art: "river",
      tag: "THẢO LUẬN",
    },
    {
      id: "expression",
      title: "Đỉnh cao biểu đạt",
      chinese: "自由表达",
      description: "Luyện diễn đạt rõ ràng và tự nhiên hơn.",
      lessons: 16,
      minutes: 15,
      art: "mountain",
      tag: "VIẾT",
    },
  ],
  6: [
    {
      id: "nuance",
      title: "Tinh hoa ngôn ngữ",
      chinese: "语言之美",
      description: "Cảm nhận thành ngữ và ngôn ngữ hình ảnh.",
      lessons: 16,
      minutes: 18,
      art: "valley",
      tag: "SẮC THÁI",
    },
    {
      id: "perspective",
      title: "Dòng sông tri thức",
      chinese: "多元视角",
      description: "Đọc các bài viết dài theo nhiều chủ đề.",
      lessons: 18,
      minutes: 18,
      art: "river",
      tag: "ĐỌC HIỂU",
    },
    {
      id: "beyond",
      title: "Chân trời rộng mở",
      chinese: "学无止境",
      description: "Tiếp tục hành trình học theo cách của bạn.",
      lessons: 18,
      minutes: 20,
      art: "mountain",
      tag: "VƯƠN XA",
    },
  ],
};
export const methods = [
  {
    id: "sound",
    icon: "sound" as const,
    title: "Nghe đúng, nói tự nhiên",
    description:
      "Làm quen pinyin và bốn thanh điệu. Đọc thành tiếng những câu ngắn, rồi luyện nghe lại từng từ với giọng đọc có sẵn trên thiết bị.",
  },
  {
    id: "character",
    icon: "brush" as const,
    title: "Hiểu chữ Hán từ gốc rễ",
    description:
      "Chia chữ thành những phần dễ nhớ. Liên kết hình dáng, âm đọc và ý nghĩa thay vì ghi nhớ một chuỗi nét rời rạc.",
  },
  {
    id: "memory",
    icon: "cards" as const,
    title: "Ôn lại để nhớ lâu hơn",
    description:
      "Dùng thẻ từ để tự kiểm tra trí nhớ. Lật đáp án, đánh giá mức độ ghi nhớ và quay lại những từ bạn chưa chắc chắn.",
  },
];
