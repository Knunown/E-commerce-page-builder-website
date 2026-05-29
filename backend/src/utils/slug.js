import slugify from "slugify";

/**
 * Generate a unique slug for a model.
 * @param {mongoose.Model} model - The model to check for uniqueness.
 * @param {string} text - The text to slugify (usually name).
 * @param {string} currentId - Optional. The ID of the current document to exclude from the check.
 * @returns {Promise<string>} - The unique slug.
 */
export const generateUniqueSlug = async (model, text, currentId = null) => {
  if (!text) return "";

  // Slugify the text
  const baseSlug = slugify(text, { 
    lower: true, 
    strict: true, 
    locale: "vi" // Support Vietnamese characters better
  });
  
  let uniqueSlug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug: uniqueSlug };
    if (currentId) {
      query._id = { $ne: currentId };
    }
    
    const existing = await model.findOne(query);
    if (!existing) {
      break;
    }
    
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  return uniqueSlug;
};
