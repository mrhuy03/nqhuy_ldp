export const projectTitle = "kinh nghiệm dự án quy mô dân dụng/ công nghiệp"
export const projectServices = "Điện mặt trời | Pin lưu trữ"
export const sloganQuote = [
  "“Lắp ẩu, thiết bị kém - rẻ trước mắt",
  "Chuẩn kỹ thuật, thiết bị uy tín - tiết kiệm lâu dài”",
]
export const equipmentTitle = "thiết bị cao cấp"
export const equipmentWarranty = "bảo hành 10 năm"

export function mobileImage(file: string) {
  return import.meta.env.BASE_URL + "portfolio-media/mobile/" + file.replace(/\.[^.]+$/, ".webp")
}
