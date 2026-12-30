export function validateCategoryForm(form) {
  const errors = {};
  const name = String(form.name ?? '').trim();
  const description = String(form.description ?? '').trim();

  if (!name) {
    errors.name = 'Category name is required (प्रकार नाव आवश्यक आहे).';
  } else if (name.length < 2) {
    errors.name = 'Category name must be at least 2 characters.';
  } else if (name.length > 100) {
    errors.name = 'Category name cannot exceed 100 characters.';
  }

  if (description.length > 250) {
    errors.description = 'Description cannot exceed 250 characters.';
  }

  return errors;
}
