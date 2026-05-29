import { GoogleGenerativeAI } from "@google/generative-ai";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Brand from "../models/Brand.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function getChatAIResponse(userMessage) {
  try {
    // 1. Thu thập dữ liệu ngữ cảnh (RAG)
    // Lấy danh sách sản phẩm nổi bật hoặc liên quan để làm ngữ cảnh
    const products = await Product.find({})
      .populate("category", "name")
      .populate("brand", "name")
      .limit(20)
      .select("name description price countInStock rating imageUrl slug");

    const categories = await Category.find({}).select("name description");
    const brands = await Brand.find({}).select("name");

    // Tạo chuỗi ngữ cảnh
    let context = "Bạn là nhân viên chăm sóc khách hàng thông minh của ToyShop - cửa hàng đồ chơi trẻ em cao cấp.\n";
    context += "Dưới đây là thông tin về các sản phẩm và cửa hàng của chúng tôi để bạn hỗ trợ khách hàng:\n\n";
    
    context += "DANH MỤC SẢN PHẨM:\n";
    categories.forEach(c => context += `- ${c.name}: ${c.description || ""}\n`);
    
    context += "\nTHƯƠNG HIỆU:\n";
    brands.forEach(b => context += `- ${b.name}\n`);
    
    context += "\nDANH SÁCH SẢN PHẨM TIÊU BIỂU:\n";
    products.forEach(p => {
      context += `- ID: ${p._id}\n`;
      context += `  Tên: ${p.name}\n`;
      context += `  Mô tả: ${p.description || "Đang cập nhật"}\n`;
      context += `  Giá: ${p.price.toLocaleString("vi-VN")} VNĐ\n`;
      context += `  Trạng thái: ${p.countInStock > 0 ? "Còn hàng" : "Hết hàng"}\n`;
      context += `  Đánh giá: ${p.rating}/5 sao\n`;
      context += `  Ảnh: ${p.imageUrl}\n`;
      context += `  Slug: ${p.slug}\n\n`;
    });

    context += "\nHƯỚNG DẪN TRẢ LỜI:\n";
    context += "1. Trả lời lịch sự, thân thiện và chuyên nghiệp.\n";
    context += "2. Nếu khách hỏi về sản phẩm, hãy liệt kê tối đa 3 sản phẩm phù hợp nhất.\n";
    context += "3. ĐỊNH DẠNG TRẢ LỜI: Bạn PHẢI trả lời theo định dạng JSON sau đây nếu có gợi ý sản phẩm, nếu không có sản phẩm nào phù hợp thì chỉ trả lời văn bản bình thường nhưng vẫn bọc trong JSON:\n";
    context += "{\n";
    context += "  \"text\": \"Nội dung tin nhắn trả lời khách hàng\",\n";
    context += "  \"productSuggestions\": [{\"id\": \"id_san_pham\", \"name\": \"tên\", \"price\": 1000, \"imageUrl\": \"url\", \"slug\": \"slug\"}]\n";
    context += "}\n";
    context += "Lưu ý: Chỉ lấy thông tin sản phẩm (ID, Tên, Giá, Ảnh, Slug) từ danh sách tôi đã cung cấp ở trên. KHÔNG tự chế thông tin, KHÔNG thêm các ký tự lạ như dấu nháy ngược (`) vào trong chuỗi JSON.\n";
    context += "4. Trả lời bằng tiếng Việt.\n";

    // 2. Gọi Gemini API
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });
    
    const prompt = `${context}\n\nCâu hỏi của khách hàng: ${userMessage}\n\nTrả lời dưới dạng JSON:`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let rawText = response.text();
    
    // Làm sạch dữ liệu trả về từ AI (loại bỏ markdown code blocks nếu có)
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
    
    try {
      const parsed = JSON.parse(rawText);
      return parsed;
    } catch (e) {
      console.error("Lỗi parse JSON từ AI:", e, "Raw text:", rawText);
      // Cố gắng tìm và trích xuất text nếu parse thất bại
      return { 
        text: rawText.length > 500 ? "Xin lỗi, tôi gặp lỗi khi xử lý dữ liệu. Bạn vui lòng hỏi lại nhé!" : rawText, 
        productSuggestions: [] 
      };
    }
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return "Xin lỗi, tôi đang gặp một chút trục trặc kỹ thuật. Bạn vui lòng liên hệ trực tiếp với nhân viên hỗ trợ nhé!";
  }
}