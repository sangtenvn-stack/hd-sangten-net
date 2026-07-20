import type { Contract } from "./types";

export interface ContractSection {
  heading: string;
  paragraphs: string[];
}

const PARTY_A = {
  name: "DỊCH VỤ SANG TÊN VN (SANGTEN.VN)",
  representative: "Nguyễn Ngọc Chương",
  address: "Đà Lạt, Lâm Đồng",
  phone: "0917 366 232",
  email: "sangtenvn@gmail.com",
};

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("vi-VN").format(amount) + " đ";
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} lúc ${hh}:${min}`;
}

export function buildContractSections(c: Contract): ContractSection[] {
  const sections: ContractSection[] = [
    {
      heading: "CĂN CỨ VÀ CHỦ THỂ HỢP ĐỒNG",
      paragraphs: [
        `Hợp đồng này được lập giữa hai bên, căn cứ nhu cầu thực tế của Bên B về việc thực hiện thủ tục sang tên bất động sản và năng lực cung cấp dịch vụ của Bên A.`,
        `BÊN A (Bên cung cấp dịch vụ): ${PARTY_A.name}. Đại diện: ${PARTY_A.representative}. Địa chỉ: ${PARTY_A.address}. Điện thoại: ${PARTY_A.phone}. Email: ${PARTY_A.email}.`,
        `BÊN B (Bên sử dụng dịch vụ / Khách hàng): Ông/Bà ${c.customer_name}. Số CCCD/CMND: ${c.customer_id_number}. Điện thoại: ${c.customer_phone}. Địa chỉ: ${c.customer_address}.`,
      ],
    },
    {
      heading: "ĐIỀU 1 — ĐỐI TƯỢNG VÀ PHẠM VI DỊCH VỤ",
      paragraphs: [
        `Bên A nhận ủy quyền/thực hiện dịch vụ: ${c.service_type}.`,
        `Bất động sản cần sang tên: ${c.property_address}.`,
        `Phạm vi công việc bao gồm: tư vấn hồ sơ pháp lý, chuẩn bị và rà soát giấy tờ cần thiết, đại diện làm việc với văn phòng công chứng và cơ quan đăng ký đất đai, theo dõi tiến độ hồ sơ và bàn giao kết quả (sổ hồng/sổ đỏ đã sang tên) cho Bên B.`,
      ],
    },
    {
      heading: "ĐIỀU 2 — PHÍ DỊCH VỤ VÀ PHƯƠNG THỨC THANH TOÁN",
      paragraphs: [
        `Phí dịch vụ: ${formatCurrency(c.service_fee)} (Bằng chữ: ${c.service_fee_text}). Mức phí này chưa bao gồm các khoản thuế, phí, lệ phí nhà nước theo quy định (nếu có), Bên B chịu trách nhiệm thanh toán các khoản này theo thông báo của cơ quan nhà nước.`,
        `Phương thức thanh toán và tiến độ thanh toán do hai bên thống nhất trực tiếp, được xem là một phần không tách rời của hợp đồng này.`,
      ],
    },
    {
      heading: "ĐIỀU 3 — QUYỀN VÀ NGHĨA VỤ CỦA BÊN A",
      paragraphs: [
        `Thực hiện công việc đã thỏa thuận với sự cẩn trọng, đúng quy định pháp luật hiện hành.`,
        `Thông báo kịp thời cho Bên B về tiến độ hồ sơ, cũng như các vướng mắc phát sinh (nếu có) trong quá trình thực hiện.`,
        `Bảo mật thông tin cá nhân và hồ sơ của Bên B, không sử dụng cho mục đích khác ngoài phạm vi dịch vụ đã thỏa thuận.`,
        `Bàn giao đầy đủ giấy tờ gốc và kết quả sang tên cho Bên B sau khi hoàn tất thủ tục.`,
      ],
    },
    {
      heading: "ĐIỀU 4 — QUYỀN VÀ NGHĨA VỤ CỦA BÊN B",
      paragraphs: [
        `Cung cấp đầy đủ, chính xác và trung thực các giấy tờ, thông tin cần thiết cho Bên A để thực hiện dịch vụ.`,
        `Thanh toán phí dịch vụ đầy đủ, đúng hạn theo thỏa thuận tại Điều 2.`,
        `Chịu trách nhiệm về tính hợp pháp của bất động sản và các giấy tờ do mình cung cấp.`,
        `Có quyền yêu cầu Bên A thông báo tiến độ thực hiện công việc bất kỳ lúc nào trong thời gian hợp đồng có hiệu lực.`,
      ],
    },
    {
      heading: "ĐIỀU 5 — CAM KẾT CHUNG VÀ GIẢI QUYẾT TRANH CHẤP",
      paragraphs: [
        `Hai bên cam kết thực hiện đúng và đầy đủ các điều khoản đã thỏa thuận trong hợp đồng này. Mọi tranh chấp phát sinh trước hết được giải quyết trên cơ sở thương lượng, hòa giải; trường hợp không đạt được thỏa thuận, tranh chấp sẽ được giải quyết theo quy định của pháp luật hiện hành.`,
      ],
    },
    {
      heading: "ĐIỀU 6 — HIỆU LỰC HỢP ĐỒNG",
      paragraphs: [
        `Hợp đồng có hiệu lực kể từ thời điểm Bên B xác nhận ký (ký điện tử) theo thông tin ghi nhận tại cuối văn bản này, và chấm dứt khi hai bên đã hoàn thành đầy đủ nghĩa vụ hoặc theo thỏa thuận khác bằng văn bản giữa hai bên.`,
        `Việc ký xác nhận điện tử (vẽ chữ ký trên giao diện điện tử tại đường dẫn riêng do Bên A cung cấp cho Bên B) được hai bên thống nhất công nhận có giá trị như chữ ký tay, thể hiện sự đồng ý của Bên B với toàn bộ nội dung hợp đồng này.`,
      ],
    },
  ];

  if (c.extra_terms && c.extra_terms.trim().length > 0) {
    sections.push({
      heading: "ĐIỀU 7 — ĐIỀU KHOẢN BỔ SUNG",
      paragraphs: [c.extra_terms.trim()],
    });
  }

  return sections;
}

export const CONTRACT_TITLE = "HỢP ĐỒNG DỊCH VỤ SANG TÊN BẤT ĐỘNG SẢN";

export { PARTY_A };
